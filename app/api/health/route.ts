import { pool } from "@/lib/db";

export async function GET() {
  const result = await pool.query<{ ok: number }>("SELECT 1 AS ok");
  return Response.json({ database: result.rows[0]?.ok === 1 ? "ok" : "failed" });
}
