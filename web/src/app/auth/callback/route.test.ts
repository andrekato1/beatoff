import { schema, testDb } from "../../../../test/db";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth";
import { GET } from "./route";

type Reply = { status?: number; body?: unknown };

/** Fakes Discord's token, profile and server-member endpoints. */
function stubDiscord(replies: { token?: Reply; me?: Reply; member?: Reply } = {}) {
  const reply = (r: Reply = {}, fallback: unknown = {}) =>
    new Response(JSON.stringify(r.body ?? fallback), { status: r.status ?? 200 });
  const fetchMock = vi.fn(async (url: string | URL) => {
    const u = String(url);
    if (u.endsWith("/oauth2/token")) return reply(replies.token, { access_token: "tok" });
    if (u.endsWith("/users/@me"))
      return reply(replies.me, { id: "42", username: "kaede", global_name: "Kaede", avatar: "a_hash" });
    if (u.includes("/guilds/")) return reply(replies.member);
    throw new Error(`Unexpected fetch ${u}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function callback(query: string, cookies: Record<string, string> = { beatoff_oauth_state: "s1" }) {
  const cookie = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return GET(new NextRequest(`http://localhost:3000/auth/callback?${query}`, { headers: { cookie } }));
}

const users = async () => (await testDb()).select().from(schema.users);

beforeEach(() => {
  vi.stubEnv("DISCORD_CLIENT_ID", "cid");
  vi.stubEnv("DISCORD_CLIENT_SECRET", "secret");
  vi.stubEnv("DISCORD_GUILD_ID", "");
  vi.stubEnv("APP_URL", undefined);
  vi.stubEnv("OWNER_DISCORD_IDS", "");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GET /auth/callback", () => {
  it.each([
    ["no code", "state=s1", { beatoff_oauth_state: "s1" }],
    ["no state", "code=c", { beatoff_oauth_state: "s1" }],
    ["no state cookie", "code=c&state=s1", {}],
    ["a different state", "code=c&state=other", { beatoff_oauth_state: "s1" }],
  ])("rejects a callback with %s", async (_why, query, cookies) => {
    const fetchMock = stubDiscord();
    const res = await callback(query, cookies);
    expect(res.headers.get("location")).toBe("http://localhost:3000/signin?error=state");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses in production when no server is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const fetchMock = stubDiscord();
    const res = await callback("code=c&state=s1");
    expect(res.headers.get("location")).toBe("http://localhost:3000/signin?error=not-configured");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await users()).toEqual([]);
    expect(await (await testDb()).select().from(schema.sessions)).toEqual([]);
  });

  it("signs the user in and returns them where they were going", async () => {
    vi.stubEnv("APP_URL", "https://beatoff.example");
    const fetchMock = stubDiscord();
    const res = await callback("code=c1&state=s1", {
      beatoff_oauth_state: "s1",
      beatoff_oauth_next: "/editions/x/vote",
    });

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/editions/x/vote");
    const session = res.cookies.get(SESSION_COOKIE);
    expect(session?.value).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(session).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    expect(res.cookies.get("beatoff_oauth_state")?.value).toBe("");
    expect(res.cookies.get("beatoff_oauth_next")?.value).toBe("");

    const [tokenUrl, tokenInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(tokenUrl).toBe("https://discord.com/api/oauth2/token");
    expect(Object.fromEntries(tokenInit.body as URLSearchParams)).toEqual({
      client_id: "cid",
      client_secret: "secret",
      grant_type: "authorization_code",
      code: "c1",
      redirect_uri: "https://beatoff.example/auth/callback",
    });
    // No server configured: no membership check, and everyone counts as a member.
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(await users()).toEqual([
      expect.objectContaining({
        discordId: "42",
        username: "kaede",
        displayName: "Kaede",
        avatar: "a_hash",
        isGuildMember: true,
      }),
    ]);
    expect(await (await testDb()).select().from(schema.sessions)).toHaveLength(1);
  });

  it("checks server membership when a server is configured", async () => {
    vi.stubEnv("DISCORD_GUILD_ID", "g1");
    const fetchMock = stubDiscord({ member: { status: 404 } });
    const res = await callback("code=c&state=s1");
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
    const [memberUrl, memberInit] = fetchMock.mock.calls[2] as unknown as [string, RequestInit];
    expect(memberUrl).toBe("https://discord.com/api/users/@me/guilds/g1/member");
    expect(memberInit.headers).toEqual({ Authorization: "Bearer tok" });
    expect((await users())[0].isGuildMember).toBe(false);
  });

  it("uses the username when there's no display name, and the request origin without APP_URL", async () => {
    vi.stubEnv("DISCORD_GUILD_ID", "g1");
    const fetchMock = stubDiscord({ me: { body: { id: "7", username: "ruu", global_name: null, avatar: null } } });
    await callback("code=c&state=s1");
    const body = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as URLSearchParams;
    expect(body.get("redirect_uri")).toBe("http://localhost:3000/auth/callback");
    expect((await users())[0]).toMatchObject({ displayName: "ruu", avatar: null, isGuildMember: true });
  });

  it("ignores trailing slashes on APP_URL", async () => {
    for (const value of ["https://beatoff.example/", "https://beatoff.example///"]) {
      vi.stubEnv("APP_URL", value);
      const fetchMock = stubDiscord();
      await callback("code=c&state=s1");
      const body = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as URLSearchParams;
      expect(body.get("redirect_uri")).toBe("https://beatoff.example/auth/callback");
    }
  });

  it("treats an empty APP_URL as unset", async () => {
    vi.stubEnv("APP_URL", "");
    const fetchMock = stubDiscord();
    await callback("code=c&state=s1");
    const body = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as URLSearchParams;
    expect(body.get("redirect_uri")).toBe("http://localhost:3000/auth/callback");
  });

  it("ignores an unsafe destination", async () => {
    stubDiscord();
    const res = await callback("code=c&state=s1", { beatoff_oauth_state: "s1", beatoff_oauth_next: "//evil.example" });
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("reports a failed token exchange or profile read", async () => {
    stubDiscord({ token: { status: 400 } });
    expect((await callback("code=c&state=s1")).headers.get("location")).toBe(
      "http://localhost:3000/signin?error=token",
    );
    stubDiscord({ me: { status: 401 } });
    expect((await callback("code=c&state=s1")).headers.get("location")).toBe(
      "http://localhost:3000/signin?error=profile",
    );
    expect(await users()).toEqual([]);
  });
});
