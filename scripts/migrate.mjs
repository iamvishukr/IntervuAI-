// Creates any missing tables. Runs before every build and is safe to repeat.
import { readFile } from "node:fs/promises";
import pg from "pg";
import { strictSsl } from "./connection.mjs";

const connectionString = strictSsl(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);

if (!connectionString) {
  console.warn("[migrate] DATABASE_URL is not set, so accounts will be switched off.");
} else {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query("begin");
    // Two builds can start together; the second waits for the first.
    await client.query("select pg_advisory_xact_lock(727001)");
    await client.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
    await client.query("commit");
    console.log("[migrate] Database is up to date.");
  } finally {
    await client.end();
  }
}
