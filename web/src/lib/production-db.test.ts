import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MIGRATIONS_DIR, type DB } from "@/db/client";
import * as schema from "@/db/schema";
import { directUrl, isProductionBuild, type JournalEntry, migrateProductionDb } from "./production-db";

const journalPath = (dir: string) => path.join(dir, "meta", "_journal.json");
const readJournal = (dir: string) =>
  JSON.parse(readFileSync(journalPath(dir), "utf8")) as { entries: JournalEntry[]; [key: string]: unknown };

describe("isProductionBuild", () => {
  it("is true only on Vercel production builds", () => {
    expect(isProductionBuild({ VERCEL_ENV: "production" })).toBe(true);
    expect(isProductionBuild({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isProductionBuild({})).toBe(false);
  });

  it("reads the process environment by default", () => {
    expect(isProductionBuild()).toBe(process.env.VERCEL_ENV === "production");
  });
});

describe("directUrl", () => {
  it("turns Neon's pooled address into the direct one, keeping the rest", () => {
    expect(directUrl("postgresql://me:p%40ss-pooler.x@ep-a-b-1-pooler.c-2.aws.neon.tech/db?sslmode=require")).toBe(
      "postgresql://me:p%40ss-pooler.x@ep-a-b-1.c-2.aws.neon.tech/db?sslmode=require",
    );
  });

  it("leaves a direct address alone", () => {
    const url = "postgresql://me:pw@ep-a-b-1.aws.neon.tech/db?sslmode=require";
    expect(directUrl(url)).toBe(url);
  });
});

describe("the migration journal", () => {
  it("lists migrations in the order they were generated, so none is skipped", () => {
    const whens = readJournal(MIGRATIONS_DIR).entries.map((m) => m.when);
    expect(whens).toEqual([...new Set(whens)].sort((a, b) => a - b));
  });
});

describe("migrateProductionDb", () => {
  // Its own database, stopped at a chosen migration, as production is before a deploy.
  let client: PGlite;
  let db: DB;
  let old: string;
  const { entries, ...rest } = readJournal(MIGRATIONS_DIR);
  const runMigrations = (dir = MIGRATIONS_DIR) => migrate(db as never, { migrationsFolder: dir });
  const migrateTo = (count: number) => {
    writeFileSync(journalPath(old), JSON.stringify({ ...rest, entries: entries.slice(0, count) }));
    return runMigrations(old);
  };
  const editionColumns = async () =>
    (
      (await db.execute(
        sql`select column_name from information_schema.columns where table_schema = 'public' and table_name = 'editions'`,
      )) as unknown as { rows: { column_name: string }[] }
    ).rows.map((r) => r.column_name);

  beforeEach(() => {
    client = new PGlite();
    db = drizzle({ client, schema }) as unknown as DB;
    old = mkdtempSync(path.join(tmpdir(), "beatoff-drizzle-"));
    cpSync(MIGRATIONS_DIR, old, { recursive: true });
  });
  afterEach(async () => {
    await client.close();
    rmSync(old, { recursive: true, force: true });
  });

  it("applies what's missing, keeps the data, and does nothing the second time", async () => {
    await migrateTo(2);
    await db.execute(sql`insert into editions (id, number, slug, theme) values ('e1', 1, 'beatoff-1', 'Kept')`);
    expect(await editionColumns()).not.toContain("poster_url");

    expect(await migrateProductionDb(db, entries, runMigrations)).toEqual(entries.slice(2).map((m) => m.tag));

    expect(await editionColumns()).toContain("poster_url");
    expect((await db.select().from(schema.editions)).map((e) => e.theme)).toEqual(["Kept"]);
    expect(await migrateProductionDb(db, entries, runMigrations)).toEqual([]);
  });

  it("migrates an empty database", async () => {
    expect(await migrateProductionDb(db, entries, runMigrations)).toEqual(entries.map((m) => m.tag));
    expect(await editionColumns()).toContain("poster_url");
  });

  it("refuses, touching nothing, when Drizzle would skip a migration", async () => {
    await migrateTo(2);
    const late = { tag: "0002_generated_earlier", when: entries[1].when - 1 };
    let migrated = false;

    await expect(
      migrateProductionDb(db, [...entries.slice(0, 2), late, ...entries.slice(2)], async () => {
        migrated = true;
      }),
    ).rejects.toThrow("Refusing to migrate: 0002_generated_earlier would be skipped");

    expect(migrated).toBe(false);
    expect(await editionColumns()).not.toContain("poster_url");
  });

  it("passes on a failed migration, so the build fails", async () => {
    await expect(
      migrateProductionDb(db, entries, async () => {
        throw new Error("syntax error");
      }),
    ).rejects.toThrow("syntax error");
  });
}, 60_000);
