import { makeUser } from "../../../test/db";
import { renderPage } from "../../../test/render";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SignInPage, { metadata } from "./page";

const signin = (q: { next?: string; error?: string } = {}) =>
  renderPage(SignInPage({ searchParams: Promise.resolve(q) }));

beforeEach(() => {
  vi.stubEnv("DISCORD_CLIENT_ID", "cid");
  vi.stubEnv("DISCORD_CLIENT_SECRET", "secret");
  vi.stubEnv("DEV_LOGIN", "false");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SignInPage", () => {
  it("links to Discord, carrying a safe destination", async () => {
    expect(metadata.title).toBe("Sign in");
    const { getByRole, queryByRole, body } = await signin({ next: "/editions/x/vote" });
    expect(getByRole("link", { name: "Sign in with Discord" }).getAttribute("href")).toBe(
      "/auth/discord?next=%2Feditions%2Fx%2Fvote",
    );
    expect(body.querySelector(".notice")).toBeNull();
    expect(queryByRole("heading", { name: "Development sign-in" })).toBeNull();
    expect((await signin({ next: "//evil.example" })).getByRole("link").getAttribute("href")).toBe(
      "/auth/discord?next=%2F",
    );
  });

  it.each([
    ["state", "That sign-in link expired. Try again."],
    ["token", "Discord didn't accept the sign-in. Try again."],
    ["profile", "Couldn't read your Discord profile. Try again."],
    ["weird", "Sign-in failed. Try again."],
  ])("explains the %s error", async (error, message) => {
    const { body } = await signin({ error });
    expect(body.querySelector(".notice-error")!.textContent).toBe(message);
  });

  it("says when Discord isn't set up, once", async () => {
    vi.stubEnv("DISCORD_CLIENT_SECRET", "");
    const plain = await signin();
    expect(plain.queryByRole("link", { name: "Sign in with Discord" })).toBeNull();
    expect(plain.body.querySelector(".notice")!.textContent).toMatch(/isn't set up on this server yet/);

    const withError = await signin({ error: "not-configured" });
    expect(withError.body.querySelectorAll(".notice")).toHaveLength(1);
    expect(withError.body.querySelector(".notice-error")!.textContent).toMatch(/isn't set up on this server yet/);
  });

  it("says Discord isn't set up in production without a server ID", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DISCORD_GUILD_ID", "");
    const { queryByRole, body } = await signin();
    expect(queryByRole("link", { name: "Sign in with Discord" })).toBeNull();
    expect(body.querySelector(".notice")!.textContent).toBe(
      "Discord sign-in isn't set up on this server yet. An organizer needs to add the Discord settings.",
    );
  });

  it("lists sample users for development sign-in", async () => {
    vi.stubEnv("DEV_LOGIN", "true");
    vi.stubEnv("NODE_ENV", "development");
    const mio = await makeUser({ displayName: "Mio", siteRole: "organizer" });
    await makeUser({ displayName: "Newcomer", isGuildMember: false });
    const { getByRole, getAllByRole, body } = await signin({ next: "/organize" });
    expect(getByRole("heading", { name: "Development sign-in" })).toBeTruthy();
    expect([...body.querySelectorAll(".who")].map((w) => w.textContent)).toEqual([
      "Mioorganizer",
      "Newcomermember, not in the server",
    ]);
    expect(getAllByRole("link", { name: "Sign in" })[0].getAttribute("href")).toBe(
      `/auth/dev?user=${mio.id}&next=%2Forganize`,
    );
  });

  it("hides development sign-in when nobody exists yet", async () => {
    vi.stubEnv("DEV_LOGIN", "true");
    vi.stubEnv("NODE_ENV", "development");
    expect((await signin()).queryByRole("heading", { name: "Development sign-in" })).toBeNull();
  });
});
