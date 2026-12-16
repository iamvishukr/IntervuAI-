import { Pool } from "pg";

/** One pool per server instance, kept across hot reloads in development. */
const globalForDb = globalThis as unknown as { intervuPool?: Pool };

export function db(): Pool {
  if (!globalForDb.intervuPool) {
    globalForDb.intervuPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  }
  return globalForDb.intervuPool;
}
