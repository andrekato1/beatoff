import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const get = (query = "") => GET(new NextRequest(`http://localhost:3000/auth/discord${query}`));

beforeEach(() => {
  vi.stubEnv("DISCORD_CLIENT_ID", "cid");
  vi.stubEnv("DISCORD_CLIENT_SECRET", "secret");
  vi.stubEnv("DISCORD_GUILD_ID", "");
  vi.stubEnv("APP_URL", undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /auth/discord", () => {
  it("says so when Discord isn't configured", async () => {
    vi.stubEnv("DISCORD_CLIENT_SECRET", "");
    expect((await get()).headers.get("location")).toBe("http://localhost:3000/signin?error=not-configured");
  });

  it("says so in production when no server is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await get()).headers.get("location")).toBe("http://localhost:3000/signin?error=not-configured");
  });

  it("sends the visitor to Discord with a state cookie", async () => {
    const res = await get("?next=/editions/x/vote");
    const url = new URL(res.headers.get("location")!);
    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    const params = Object.fromEntries(url.searchParams);
    expect(params).toMatchObject({
      client_id: "cid",
      response_type: "code",
      redirect_uri: "http://localhost:3000/auth/callback",
      scope: "identify",
      prompt: "none",
    });
    expect(params.state).toMatch(/^[A-Za-z0-9_-]{22}$/);

    const state = res.cookies.get("beatoff_oauth_state");
    expect(state).toMatchObject({ value: params.state, httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
    expect(state?.secure).toBeFalsy();
    expect(res.cookies.get("beatoff_oauth_next")?.value).toBe("/editions/x/vote");
  });

  it("asks to read server membership when a server is configured", async () => {
    vi.stubEnv("DISCORD_GUILD_ID", "g1");
    vi.stubEnv("APP_URL", "https://beatoff.example");
    vi.stubEnv("NODE_ENV", "production");
    const res = await get("?next=//evil.example");
    const url = new URL(res.headers.get("location")!);
    expect(url.searchParams.get("scope")).toBe("identify guilds.members.read");
    expect(url.searchParams.get("redirect_uri")).toBe("https://beatoff.example/auth/callback");
    expect(res.cookies.get("beatoff_oauth_next")?.value).toBe("/");
    expect(res.cookies.get("beatoff_oauth_state")?.secure).toBe(true);
  });

  it("ignores trailing slashes on APP_URL", async () => {
    for (const value of ["https://beatoff.example/", "https://beatoff.example///"]) {
      vi.stubEnv("APP_URL", value);
      const url = new URL((await get()).headers.get("location")!);
      expect(url.searchParams.get("redirect_uri")).toBe("https://beatoff.example/auth/callback");
    }
  });

  it("treats an empty APP_URL as unset", async () => {
    vi.stubEnv("APP_URL", "");
    const url = new URL((await get()).headers.get("location")!);
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:3000/auth/callback");
  });
});
