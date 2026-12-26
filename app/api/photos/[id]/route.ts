import { auth } from "@/lib/auth/server";
import { pool, type PhotoRow } from "@/lib/db";
import { deleteFromStorage } from "@/lib/storage";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(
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

  const owned = await pool.query<Pick<PhotoRow, "storage_key">>(
    "SELECT storage_key FROM photos WHERE id = $1 AND user_id = $2",
    [id, session.user.id],
  );
  const row = owned.rows[0];
  if (!row) {
    return Response.json({ error: "Photo not found." }, { status: 404 });
  }

  try {
    await deleteFromStorage(row.storage_key);
  } catch (error) {
    console.error("Could not remove the deleted photo file from storage.", error);
    return Response.json(
      { error: "Could not delete the photo right now." },
      { status: 500 },
    );
  }

  const deleted = await pool.query(
    "DELETE FROM photos WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, session.user.id],
  );
  if (!deleted.rows[0]) {
    return Response.json({ error: "Photo not found." }, { status: 404 });
  }

  return Response.json({ deleted: true }, { status: 200 });
}
