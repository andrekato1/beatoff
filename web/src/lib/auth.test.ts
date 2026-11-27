import { makeUser, schema, signIn, testDb } from "../../test/db";
import { cookieJar, parseRedirect, redirectOf } from "../../test/next";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SESSION_COOKIE,
  appUrl,
  createSession,
  deleteSession,
  devLoginEnabled,
  discordConfigured,
  getCurrentUser,
  isConfiguredOwner,
  isOrganizer,
  randomToken,
  requireOrganizer,
  requireOwner,
  requireUser,
  safeNext,
  sessionCookieOptions,
} from "./auth";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("randomToken", () => {
  it("is URL-safe and sized by the byte count", () => {
    expect(randomToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken(18)).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect(randomToken()).not.toBe(randomToken());
  });
});

describe("sessions", () => {
  it("stores only a hash of the token, for 30 days", async () => {
    const u = await makeUser();
    const before = Date.now();
    const { token, expiresAt } = await createSession(u.id);
    const [row] = await (await testDb()).select().from(schema.sessions);
    expect(row.userId).toBe(u.id);
    expect(row.id).toMatch(/^[0-9a-f]{64}$/);
    expect(row.id).not.toBe(token);
    const days = (expiresAt.getTime() - before) / (24 * 3600 * 1000);
    expect(days).toBeGreaterThanOrEqual(29.99);
    expect(days).toBeLessThanOrEqual(30.01);
  });

  it("finds the signed-in user from the cookie", async () => {
    const u = await makeUser();
    await signIn(u);
    expect((await getCurrentUser())?.id).toBe(u.id);
  });

  it("returns null with no cookie, an unknown token or an expired session", async () => {
    expect(await getCurrentUser()).toBeNull();

    cookieJar.set(SESSION_COOKIE, { name: SESSION_COOKIE, value: "nope" });
    expect(await getCurrentUser()).toBeNull();

    const u = await makeUser();
    await signIn(u);
    await (await testDb()).update(schema.sessions).set({ expiresAt: new Date(Date.now() - 1000) });
    expect(await getCurrentUser()).toBeNull();
  });

  it("signs out by deleting the session", async () => {
    const u = await makeUser();
    const token = await signIn(u);
    await deleteSession(token);
    expect(await (await testDb()).select().from(schema.sessions)).toEqual([]);
    expect(await getCurrentUser()).toBeNull();
  });

  it("uses secure cookies only in production", () => {
    const expires = new Date();
    expect(sessionCookieOptions(expires)).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      expires,
    });
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieOptions(expires).secure).toBe(true);
  });
});

describe("guards", () => {
  it("sends signed-out visitors to sign in, then back", async () => {
    const { path, params } = parseRedirect(await redirectOf(() => requireUser("/editions/x/vote")));
    expect(path).toBe("/signin");
    expect(params.next).toBe("/editions/x/vote");
    expect(parseRedirect(await redirectOf(() => requireUser())).params.next).toBe("/");
  });

  it("lets signed-in users through", async () => {
    const u = await makeUser();
    await signIn(u);
    expect((await requireUser()).id).toBe(u.id);
  });

  it("lets only organizers and owners organize", async () => {
    expect(parseRedirect(await redirectOf(() => requireOrganizer())).params.next).toBe("/organize");

    await signIn(await makeUser({ siteRole: "member" }));
    expect(await redirectOf(() => requireOrganizer())).toBe("/");

    cookieJar.clear();
    const org = await makeUser({ siteRole: "organizer" });
    await signIn(org);
    expect((await requireOrganizer()).id).toBe(org.id);

    cookieJar.clear();
    const owner = await makeUser({ siteRole: "owner" });
    await signIn(owner);
    expect((await requireOrganizer()).id).toBe(owner.id);
  });

  it("lets only owners do owner things", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    expect(await redirectOf(() => requireOwner())).toBe("/organize");

    cookieJar.clear();
    const owner = await makeUser({ siteRole: "owner" });
    await signIn(owner);
    expect((await requireOwner()).id).toBe(owner.id);
  });

  it("knows who is an organizer", async () => {
    expect(isOrganizer(null)).toBe(false);
    expect(isOrganizer(await makeUser({ siteRole: "member" }))).toBe(false);
    expect(isOrganizer(await makeUser({ siteRole: "organizer" }))).toBe(true);
    expect(isOrganizer(await makeUser({ siteRole: "owner" }))).toBe(true);
  });
});

describe("configuration", () => {
  it("reads owners from OWNER_DISCORD_IDS", () => {
    expect(isConfiguredOwner("1")).toBe(false);
    vi.stubEnv("OWNER_DISCORD_IDS", " 1 , ,2");
    expect(isConfiguredOwner("1")).toBe(true);
    expect(isConfiguredOwner("2")).toBe(true);
    expect(isConfiguredOwner("3")).toBe(false);
    expect(isConfiguredOwner("")).toBe(false);
  });

  it("allows dev login only outside production with DEV_LOGIN=true", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("DEV_LOGIN", "false");
    expect(devLoginEnabled()).toBe(false);
    vi.stubEnv("DEV_LOGIN", "true");
    expect(devLoginEnabled()).toBe(true);
    vi.stubEnv("NODE_ENV", "production");
    expect(devLoginEnabled()).toBe(false);
  });

  it("needs both Discord client settings", () => {
    vi.stubEnv("DISCORD_CLIENT_ID", "");
    vi.stubEnv("DISCORD_CLIENT_SECRET", "");
    expect(discordConfigured()).toBe(false);
    vi.stubEnv("DISCORD_CLIENT_ID", "id");
    expect(discordConfigured()).toBe(false);
    vi.stubEnv("DISCORD_CLIENT_SECRET", "secret");
    expect(discordConfigured()).toBe(true);
  });

  it("needs the server ID in production only", () => {
    vi.stubEnv("DISCORD_CLIENT_ID", "id");
    vi.stubEnv("DISCORD_CLIENT_SECRET", "secret");
    vi.stubEnv("DISCORD_GUILD_ID", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(discordConfigured()).toBe(false);
    vi.stubEnv("DISCORD_GUILD_ID", "g1");
    expect(discordConfigured()).toBe(true);
    vi.stubEnv("DISCORD_GUILD_ID", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(discordConfigured()).toBe(true);
    vi.stubEnv("NODE_ENV", "test");
    expect(discordConfigured()).toBe(true);
  });
});

describe("appUrl", () => {
  it.each([
    ["no trailing slash", "https://x.vercel.app"],
    ["a trailing slash", "https://x.vercel.app/"],
    ["several trailing slashes", "https://x.vercel.app///"],
  ])("reads APP_URL with %s", (_why, value) => {
    vi.stubEnv("APP_URL", value);
    expect(appUrl("http://localhost:3000")).toBe("https://x.vercel.app");
    expect(appUrl()).toBe("https://x.vercel.app");
  });

  it.each([
    ["unset", undefined],
    ["empty", ""],
    ["only slashes", "//"],
  ])("falls back when APP_URL is %s", (_why, value) => {
    vi.stubEnv("APP_URL", value);
    expect(appUrl("http://localhost:3000")).toBe("http://localhost:3000");
    expect(appUrl()).toBe("");
  });
});

describe("safeNext", () => {
  it("allows only same-site paths", () => {
    expect(safeNext("/editions/x")).toBe("/editions/x");
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("https://evil.example")).toBe("/");
    expect(safeNext("")).toBe("/");
    expect(safeNext(null)).toBe("/");
    expect(safeNext(undefined)).toBe("/");
  });
});
