import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MIGRATIONS_DIR, type DB } from "@/db/client";
import * as schema from "@/db/schema";
import { isPreviewBuild, isSeedDiscordId, resetPreviewDb, seedDiscordId } from "./preview-db";

describe("seed Discord IDs", () => {
  it("recognizes the IDs the seed hands out", () => {
    for (const i of [0, 1, 11, 999]) expect(isSeedDiscordId(seedDiscordId(i))).toBe(true);
  });

  it("rejects real-looking and malformed IDs", () => {
    expect(isSeedDiscordId("1105908327914938388")).toBe(false); // off the seed's pattern
    expect(isSeedDiscordId(String(BigInt(seedDiscordId(0)) + 1n))).toBe(false);
    expect(isSeedDiscordId("99999999999999999")).toBe(false); // below the base
    expect(isSeedDiscordId(seedDiscordId(1000))).toBe(false); // past the limit
    expect(isSeedDiscordId("")).toBe(false);
    expect(isSeedDiscordId("12a")).toBe(false);
  });
});

describe("isPreviewBuild", () => {
  it("is true only on Vercel preview builds", () => {
    expect(isPreviewBuild({ VERCEL_ENV: "preview" })).toBe(true);
    expect(isPreviewBuild({ VERCEL_ENV: "production" })).toBe(false);
    expect(isPreviewBuild({})).toBe(false);
  });

  it("reads the process environment by default", () => {
    expect(isPreviewBuild()).toBe(process.env.VERCEL_ENV === "preview");
  });
});

describe("resetPreviewDb", () => {
  // Its own database, because the reset drops the schemas the shared test database relies on.
  let client: PGlite;
  let db: DB;
  const runMigrations = () => migrate(db as never, { migrationsFolder: MIGRATIONS_DIR });

  beforeEach(async () => {
    client = new PGlite();
    db = drizzle({ client, schema }) as unknown as DB;
  });
  afterEach(() => client.close());

  const addUser = (discordId: string) =>
    db.insert(schema.users).values({ discordId, username: `u${discordId}`, displayName: "Someone" });
  const tables = async () =>
    (
      (await db.execute(
        sql`select table_name from information_schema.tables where table_schema = 'public'`,
      )) as unknown as { rows: { table_name: string }[] }
    ).rows.map((r) => r.table_name);

  it("migrates an empty database", async () => {
    await resetPreviewDb(db, runMigrations);
    expect(await tables()).toContain("users");
  });

  it("wipes a database holding only seed users, and clears stray migrations", async () => {
    await runMigrations();
    await addUser(seedDiscordId(0));
    await db.execute(sql`insert into drizzle.__drizzle_migrations (hash, created_at) values ('abandoned-pr', 1)`);
    await db.execute(sql`create table public.leftover (id int)`);

    await resetPreviewDb(db, runMigrations);

    expect(await db.select().from(schema.users)).toEqual([]);
    expect(await tables()).not.toContain("leftover");
    const hashes = (
      (await db.execute(sql`select hash from drizzle.__drizzle_migrations`)) as unknown as {
        rows: { hash: string }[];
      }
    ).rows.map((r) => r.hash);
    expect(hashes).not.toContain("abandoned-pr");
  });

  it("refuses, touching nothing, when a real account is there", async () => {
    await runMigrations();
    await addUser(seedDiscordId(0));
    await addUser("1105908327914938388");
    let migrated = false;

    await expect(
      resetPreviewDb(db, async () => {
        migrated = true;
      }),
    ).rejects.toThrow("Refusing to reset: the database has 1 real account(s)");

    expect(migrated).toBe(false);
    expect(await db.select().from(schema.users)).toHaveLength(2);
  });
}, 60_000);
