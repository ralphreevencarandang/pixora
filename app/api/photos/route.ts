import { createHash, randomUUID } from "node:crypto";
import { scheduleServerAnalytics } from "@/lib/analytics-server";
import { auth } from "@/lib/auth/server";
import { pool, type PhotoRow } from "@/lib/db";
import { deleteFromStorage, getStorageSignedUrl, uploadToStorage } from "@/lib/storage";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const PHOTO_SELECT =
  "id, user_id, storage_key, content_hash, caption, created_at";

async function serializePhoto(row: PhotoRow) {
  return {
    id: row.id,
    caption: row.caption,
    createdAt: row.created_at,
    url: await getStorageSignedUrl(row.storage_key),
  };
}

export async function GET() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await pool.query<PhotoRow>(
    `SELECT ${PHOTO_SELECT} FROM photos WHERE user_id = $1 ORDER BY created_at DESC`,
    [session.user.id],
  );

  const photos = await Promise.all(result.rows.map(serializePhoto));
  return Response.json({ photos });
}

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const caption = String(formData.get("caption") ?? "").trim() || null;

  if (!(file instanceof File)) {
    return Response.json({ error: "A photo file is required." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return Response.json({ error: "Only image files are allowed." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return Response.json({ error: "Image must be between 1 byte and 5 MB." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentHash = createHash("sha256").update(bytes).digest("hex");

  const existing = await pool.query<PhotoRow>(
    `SELECT ${PHOTO_SELECT} FROM photos WHERE user_id = $1 AND content_hash = $2`,
    [session.user.id, contentHash],
  );
  if (existing.rows[0]) {
    const photo = await serializePhoto(existing.rows[0]);
    scheduleServerAnalytics(request, "photo_saved_to_gallery", { already_saved: true });
    return Response.json({ photo, alreadySaved: true }, { status: 200 });
  }

  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
  const storageKey = `photos/${session.user.id}/${randomUUID()}.${extension}`;

  await uploadToStorage(storageKey, bytes, file.type);

  try {
    const result = await pool.query<PhotoRow>(
      `INSERT INTO photos (user_id, storage_key, content_hash, caption)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, content_hash) DO NOTHING
       RETURNING ${PHOTO_SELECT}`,
      [session.user.id, storageKey, contentHash, caption],
    );
    const row = result.rows[0];
    if (row) {
      const photo = await serializePhoto(row);
      scheduleServerAnalytics(request, "photo_saved_to_gallery", { already_saved: false });
      return Response.json({ photo, alreadySaved: false }, { status: 201 });
    }

    await deleteFromStorage(storageKey).catch((error) => {
      console.error("Could not remove a duplicate uploaded strip.", error);
    });
    const duplicate = await pool.query<PhotoRow>(
      `SELECT ${PHOTO_SELECT} FROM photos WHERE user_id = $1 AND content_hash = $2`,
      [session.user.id, contentHash],
    );
    if (!duplicate.rows[0]) {
      throw new Error("A duplicate save conflicted but no matching photo was found.");
    }
    const duplicatePhoto = await serializePhoto(duplicate.rows[0]);
    scheduleServerAnalytics(request, "photo_saved_to_gallery", { already_saved: true });
    return Response.json({ photo: duplicatePhoto, alreadySaved: true }, { status: 200 });
  } catch (error) {
    await deleteFromStorage(storageKey).catch(() => undefined);
    throw error;
  }
}
