import { sql } from "drizzle-orm";
import type { DB } from "@/db/client";

/** A migration as `drizzle/meta/_journal.json` lists it. */
export type JournalEntry = { tag: string; when: number };

const rowsOf = <T>(result: unknown) => (result as { rows: T[] }).rows;

/** Whether this process is a Vercel production build, the only place production is migrated. */
export const isProductionBuild = (env: Record<string, string | undefined> = process.env) =>
  env.VERCEL_ENV === "production";

/**
 * Neon's direct address for a connection string. The pooled address is the direct one with `-pooler`
 * added to the first part of the host, and migrations shouldn't go through the pooler.
 */
export function directUrl(url: string) {
  // Not new URL(): its error prints the whole string, so a malformed one would put the password in the build log.
  return url.replace(/(@[^@./]+)-pooler\./, "$1.");
}

/**
 * Applies the migrations production doesn't have yet and returns their names. Drizzle silently skips
 * a migration dated before the newest one applied, so this throws, touching nothing, if there is one.
 */
export async function migrateProductionDb(db: DB, journal: JournalEntry[], migrate: () => Promise<void>) {
  const [{ table }] = rowsOf<{ table: string | null }>(
    await db.execute(sql`select to_regclass('drizzle.__drizzle_migrations')::text as table`),
  );
  const applied = table
    ? rowsOf<{ created_at: string | number }>(
        await db.execute(sql`select created_at from drizzle.__drizzle_migrations`),
      ).map((row) => Number(row.created_at))
    : [];
  const pending = journal.filter((m) => !applied.includes(m.when));
  const newest = Math.max(0, ...applied);
  const skipped = pending.filter((m) => m.when < newest).map((m) => m.tag);
  if (skipped.length) {
    throw new Error(
      `Refusing to migrate: ${skipped.join(", ")} would be skipped, because a newer migration is already applied. ` +
        "Delete it, run npm run db:generate again on an up-to-date main, and deploy that.",
    );
  }
  await migrate();
  return pending.map((m) => m.tag);
}
