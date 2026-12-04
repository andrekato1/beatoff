/**
 * Runs after `next build` on Vercel (see vercel.json). On production builds only, it applies the
 * migrations production doesn't have yet. If that fails, the build fails, and Vercel keeps serving
 * the previous version. It never reads .env files, so a local build can't reach production.
 * Run with: npm run build:vercel
 */
import { readFileSync } from "node:fs";
import * as schema from "@/db/schema";
import type { DB } from "@/db/client";
import { directUrl, isProductionBuild, type JournalEntry, migrateProductionDb } from "@/lib/production-db";

async function main() {
  if (!isProductionBuild()) {
    console.log("Not a production build, so the production database is left alone.");
    return;
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL must be set in production.");

  const { Pool } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-serverless");
  const { migrate } = await import("drizzle-orm/neon-serverless/migrator");
  const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8")) as { entries: JournalEntry[] };
  const pool = new Pool({ connectionString: directUrl(url) });
  try {
    const db = drizzle({ client: pool, schema });
    const applied = await migrateProductionDb(db as unknown as DB, journal.entries, () =>
      migrate(db, { migrationsFolder: "drizzle" }),
    );
    console.log(applied.length ? `Migrated production: ${applied.join(", ")}.` : "Production is already up to date.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
