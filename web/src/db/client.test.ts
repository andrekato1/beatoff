import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { sql } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";

const pools: { connectionString: string }[] = [];
vi.mock("@neondatabase/serverless", () => ({
  // A stand-in pool that records how it was opened and never connects.
  Pool: class {
    constructor(opts: { connectionString: string }) {
      pools.push(opts);
    }
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
  pools.length = 0;
});

describe("createDb", () => {
  it("opens Neon when DATABASE_URL is set", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example/neon");
    const { createDb } = await import("./client");
    const db = await createDb();
    expect(pools).toEqual([{ connectionString: "postgres://example/neon" }]);
    expect(typeof db.select).toBe("function");
  });

  it("refuses to run in production without DATABASE_URL", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    const { createDb } = await import("./client");
    await expect(createDb()).rejects.toThrow("DATABASE_URL must be set in production.");
  });

  it("opens a migrated local PGlite database in .data/", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "beatoff-db-"));
    fs.cpSync(path.join(process.cwd(), "drizzle"), path.join(root, "drizzle"), { recursive: true });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    try {
      const { createDb, LOCAL_DB_DIR, MIGRATIONS_DIR } = await import("./client");
      expect(LOCAL_DB_DIR).toBe(path.join(root, ".data", "pglite"));
      expect(MIGRATIONS_DIR).toBe(path.join(root, "drizzle"));
      const db = await createDb();
      const res = await db.execute(sql`select count(*)::int as n from users`);
      expect(res).toMatchObject({ rows: [{ n: 0 }] });
      expect(fs.existsSync(LOCAL_DB_DIR)).toBe(true);
      await (db as unknown as { $client: { close: () => Promise<void> } }).$client.close();
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
    // Opening and migrating an on-disk database takes about 2s alone, far longer when every test file
    // starts at once on a busy machine.
  }, 120_000);
});
