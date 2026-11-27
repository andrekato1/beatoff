import { makePerson, makeUser, schema, testDb } from "../../test/db";
import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { upsertUserFromDiscord, type DiscordProfile } from "./users";

const profile = (over: Partial<DiscordProfile> = {}): DiscordProfile => ({
  discordId: "555000000000000001",
  username: "kaede",
  displayName: "Kaede",
  avatar: "abc",
  isGuildMember: true,
  ...over,
});

async function userAndPeople(id: string) {
  const db = await testDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  const people = await db.select().from(schema.people).where(eq(schema.people.userId, id));
  return { user, people };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("upsertUserFromDiscord", () => {
  it("creates a member with a linked person credit on first sign-in", async () => {
    const id = await upsertUserFromDiscord(profile());
    const { user, people } = await userAndPeople(id);
    expect(user).toMatchObject({
      discordId: "555000000000000001",
      username: "kaede",
      displayName: "Kaede",
      avatar: "abc",
      isGuildMember: true,
      siteRole: "member",
    });
    expect(user.lastLoginAt).toBeInstanceOf(Date);
    expect(people.map((p) => p.displayName)).toEqual(["Kaede"]);
  });

  it("makes configured owners owners when they're created", async () => {
    vi.stubEnv("OWNER_DISCORD_IDS", "1, 555000000000000001");
    const id = await upsertUserFromDiscord(profile());
    expect((await userAndPeople(id)).user.siteRole).toBe("owner");
  });

  it("refreshes an existing user and keeps their role", async () => {
    const existing = await makeUser({ discordId: "555000000000000001", siteRole: "organizer", isGuildMember: true });
    await makePerson({ userId: existing.id, displayName: "Old credit" });
    const id = await upsertUserFromDiscord(
      profile({ username: "kaede2", displayName: "Kaede 2", avatar: null, isGuildMember: false }),
    );
    expect(id).toBe(existing.id);
    const { user, people } = await userAndPeople(id);
    expect(user).toMatchObject({
      username: "kaede2",
      displayName: "Kaede 2",
      avatar: null,
      isGuildMember: false,
      siteRole: "organizer",
    });
    // The existing credit is kept, not duplicated or renamed.
    expect(people.map((p) => p.displayName)).toEqual(["Old credit"]);
  });

  it("promotes an existing user listed as an owner", async () => {
    vi.stubEnv("OWNER_DISCORD_IDS", "555000000000000001");
    await makeUser({ discordId: "555000000000000001" });
    const id = await upsertUserFromDiscord(profile());
    expect((await userAndPeople(id)).user.siteRole).toBe("owner");
  });

  it("adds a person credit for an existing user who has none", async () => {
    const existing = await makeUser({ discordId: "555000000000000001" });
    await upsertUserFromDiscord(profile());
    expect((await userAndPeople(existing.id)).people.map((p) => p.displayName)).toEqual(["Kaede"]);
  });
});
