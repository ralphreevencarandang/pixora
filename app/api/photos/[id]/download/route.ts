import { auth } from "@/lib/auth/server";
import { pool, type PhotoRow } from "@/lib/db";
import { getStorageBytes } from "@/lib/storage";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function padNumber(value: number) {
  return String(value).padStart(2, "0");
}

function buildDownloadFilename(createdAt: string) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "pixora-strip.png";
  return `pixora-strip-${date.getUTCFullYear()}${padNumber(date.getUTCMonth() + 1)}${padNumber(
    date.getUTCDate(),
  )}-${padNumber(date.getUTCHours())}${padNumber(date.getUTCMinutes())}${padNumber(
    date.getUTCSeconds(),
  )}.png`;
}

function getContentType(storageKey: string) {
  const extension = storageKey.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "webp") return "image/webp";
  return "image/png";
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return Response.json({ error: "Photo not found." }, { status: 404 });
  }

  const result = await pool.query<PhotoRow>(
    "SELECT id, user_id, storage_key, content_hash, caption, created_at FROM photos WHERE id = $1 AND user_id = $2",
    [id, session.user.id],
  );
  const row = result.rows[0];
  if (!row) {
    return Response.json({ error: "Photo not found." }, { status: 404 });
  }

  const bytes = await getStorageBytes(row.storage_key);
  const filename = buildDownloadFilename(row.created_at);

  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": getContentType(row.storage_key),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
