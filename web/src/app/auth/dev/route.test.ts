import { makeUser, schema, testDb } from "../../../../test/db";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth";
import { GET } from "./route";

const get = (query = "") => GET(new NextRequest(`http://localhost:3000/auth/dev${query}`));

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("DEV_LOGIN", "true");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /auth/dev", () => {
  it("doesn't exist unless dev login is on", async () => {
    vi.stubEnv("DEV_LOGIN", "");
    const res = await get("?user=x");
    expect(res.status).toBe(404);
    expect(await res.text()).toBe("Not found");
  });

  it("needs a known user", async () => {
    const missing = await get();
    expect(missing.status).toBe(400);
    expect(await missing.text()).toBe("Missing user");
    const unknown = await get("?user=nope");
    expect(unknown.status).toBe(404);
    expect(await unknown.text()).toBe("Unknown user");
  });

  it("signs in as the user and goes to a safe destination", async () => {
    const u = await makeUser();
    const res = await get(`?user=${u.id}&next=/organize`);
    expect(res.headers.get("location")).toBe("http://localhost:3000/organize");
    expect(res.cookies.get(SESSION_COOKIE)?.value).toBeTruthy();
    const [session] = await (await testDb()).select().from(schema.sessions);
    expect(session.userId).toBe(u.id);

    expect((await get(`?user=${u.id}&next=https://evil.example`)).headers.get("location")).toBe(
      "http://localhost:3000/",
    );
  });
});
