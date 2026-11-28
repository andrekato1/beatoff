import { sql } from "drizzle-orm";
import type { DB } from "@/db/client";

// The seed's fake Discord IDs: BASE + i * STEP. Real accounts never match this pattern.
const SEED_ID_BASE = 100000000000000000n;
const SEED_ID_STEP = 4194304n * 7n;
const SEED_ID_LIMIT = 1000n;

/** The fake Discord ID the seed gives its i-th sample user. */
export const seedDiscordId = (i: number) => String(SEED_ID_BASE + BigInt(i) * SEED_ID_STEP);

/** Whether a Discord ID is one of the seed's fake IDs, so it can't belong to a real account. */
export function isSeedDiscordId(id: string) {
  if (!/^\d+$/.test(id)) return false;
  const offset = BigInt(id) - SEED_ID_BASE;
  return offset >= 0n && offset % SEED_ID_STEP === 0n && offset / SEED_ID_STEP < SEED_ID_LIMIT;
}

/** Whether this process is a Vercel preview build, the only place the preview database is reset. */
export const isPreviewBuild = (env: Record<string, string | undefined> = process.env) => env.VERCEL_ENV === "preview";

const rowsOf = <T>(result: unknown) => (result as { rows: T[] }).rows;

/**
 * Empties the preview database and runs the migrations again, ready for the seed. Throws, touching
 * nothing, if the database holds any account that isn't a seed user: then it isn't the preview database.
 */
export async function resetPreviewDb(db: DB, migrate: () => Promise<void>) {
  const [{ table }] = rowsOf<{ table: string | null }>(
    await db.execute(sql`select to_regclass('public.users')::text as table`),
  );
  if (table) {
    const ids = rowsOf<{ discord_id: string }>(await db.execute(sql`select discord_id from users`));
    const real = ids.filter((row) => !isSeedDiscordId(row.discord_id)).length;
    if (real) {
      throw new Error(
        `Refusing to reset: the database has ${real} real account(s), so it isn't the preview database. ` +
          "Check which database the Preview DATABASE_URL points to.",
      );
    }
  }
  // Dropping the schemas, not just emptying tables, also clears migrations left by abandoned PRs.
  await db.execute(sql`drop schema if exists drizzle cascade`);
  await db.execute(sql`drop schema if exists public cascade`);
  await db.execute(sql`create schema public`);
  await migrate();
}
