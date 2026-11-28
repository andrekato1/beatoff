/**
 * Runs before `next build` on Vercel (see vercel.json). On preview builds only, it resets the shared
 * preview database: wipes it, runs the migrations and loads the sample data. Production builds and
 * local builds skip it. It refuses to wipe a database that holds any real account.
 * Run with: npm run build:vercel
 */
import * as schema from "@/db/schema";
import type { DB } from "@/db/client";
import { isPreviewBuild, resetPreviewDb } from "@/lib/preview-db";
import { seedSampleData } from "./sample-data";

async function main() {
  if (!isPreviewBuild()) {
    console.log("Not a preview build, so the preview database is left alone.");
    return;
  }
  // The direct connection, because migrations shouldn't go through Neon's pooler.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) {
    console.warn("No DATABASE_URL on this preview, so it has no database. Pages that read it will fail.");
    return;
  }

  const { Pool } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-serverless");
  const { migrate } = await import("drizzle-orm/neon-serverless/migrator");
  const pool = new Pool({ connectionString: url });
  try {
    const db = drizzle({ client: pool, schema });
    await resetPreviewDb(db as unknown as DB, () => migrate(db, { migrationsFolder: "drizzle" }));
    await seedSampleData(db as unknown as DB);
    console.log("Preview database reset and seeded.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
