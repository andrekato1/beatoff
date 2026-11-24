/**
 * Applies pending migrations to the database in DATABASE_URL (Neon), or to the
 * local PGlite database when DATABASE_URL is empty.
 * Run with: npm run db:migrate
 */
import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-serverless");
    const { migrate } = await import("drizzle-orm/neon-serverless/migrator");
    const pool = new Pool({ connectionString: url });
    await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
    await pool.end();
  } else {
    const { createDb } = await import("../src/db/client");
    await createDb(); // opening the local database runs the migrations
  }
  console.log("Migrations applied.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
