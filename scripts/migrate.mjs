import { readFile } from "node:fs/promises";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED (or DATABASE_URL).");
  process.exit(1);
}

const sql = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
const client = new Client({ connectionString });

try {
  await client.connect();
  await client.query(sql);
  console.log("Applied db/schema.sql");
} finally {
  await client.end();
}
