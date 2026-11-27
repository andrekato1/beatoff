import { afterEach, describe, expect, it, vi } from "vitest";

const fakeDb = { fake: true };
vi.mock("./client", () => ({ createDb: vi.fn(async () => fakeDb) }));

const g = globalThis as unknown as { __beatoffDb?: unknown };

afterEach(() => {
  delete g.__beatoffDb;
});

describe("getDb", () => {
  it("opens the database once and shares it", async () => {
    const { createDb } = await import("./client");
    const { getDb, schema } = await import("./index");
    delete g.__beatoffDb;
    const first = getDb();
    expect(getDb()).toBe(first);
    expect(await first).toBe(fakeDb);
    expect(createDb).toHaveBeenCalledTimes(1);
    expect(schema.users).toBeDefined();
  });
});
