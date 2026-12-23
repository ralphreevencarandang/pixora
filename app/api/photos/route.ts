import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth/server";
import { pool, type PhotoRow } from "@/lib/db";
import { getStorageSignedUrl, uploadToStorage } from "@/lib/storage";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await pool.query<PhotoRow>(
    "SELECT id, user_id, storage_key, caption, created_at FROM photos WHERE user_id = $1 ORDER BY created_at DESC",
    [session.user.id],
  );

  const photos = await Promise.all(
    result.rows.map(async (row) => ({
      id: row.id,
      caption: row.caption,
      createdAt: row.created_at,
      url: await getStorageSignedUrl(row.storage_key),
    })),
  );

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

  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
  const storageKey = `photos/${session.user.id}/${randomUUID()}.${extension}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  await uploadToStorage(storageKey, bytes, file.type);

  const result = await pool.query<PhotoRow>(
    "INSERT INTO photos (user_id, storage_key, caption) VALUES ($1, $2, $3) RETURNING id, user_id, storage_key, caption, created_at",
    [session.user.id, storageKey, caption],
  );
  const row = result.rows[0];

  return Response.json(
    {
      photo: {
        id: row.id,
        caption: row.caption,
        createdAt: row.created_at,
        url: await getStorageSignedUrl(row.storage_key),
      },
    },
    { status: 201 },
  );
}
