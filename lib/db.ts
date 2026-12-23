import { Pool } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

export type PhotoRow = {
  id: string;
  user_id: string;
  storage_key: string;
  content_hash: string | null;
  caption: string | null;
  created_at: string;
};
