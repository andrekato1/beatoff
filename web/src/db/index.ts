import "server-only";
import { createDb, type DB } from "./client";

const globalForDb = globalThis as unknown as { __beatoffDb?: Promise<DB> };

/**
 * The shared database handle. In development it is an embedded PGlite database
 * stored in .data/ (no account needed); with DATABASE_URL set it is Neon Postgres.
 * Cached on globalThis so hot reloads don't open a second PGlite instance.
 */
export function getDb(): Promise<DB> {
  if (!globalForDb.__beatoffDb) globalForDb.__beatoffDb = createDb();
  return globalForDb.__beatoffDb;
}

export * as schema from "./schema";
