/**
 * Fills the LOCAL development database with sample data. Refuses to run when
 * DATABASE_URL is set, so it can never touch production. Preview builds seed
 * their own database through scripts/preview-db.ts instead.
 * Run with: npm run db:seed   (wipes the local database first)
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { createDb } from "@/db/client";
import { seedSampleData } from "./sample-data";

async function main() {
  if (process.env.DATABASE_URL) {
    console.error("DATABASE_URL is set. The seed only runs against the local development database.");
    process.exit(1);
  }
  await seedSampleData(await createDb());
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
