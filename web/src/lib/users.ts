import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { isConfiguredOwner } from "./auth";

export type DiscordProfile = {
  discordId: string;
  username: string;
  displayName: string;
  avatar: string | null;
  isGuildMember: boolean;
};

/**
 * Creates or refreshes the user from their Discord profile, and makes sure they
 * have a linked person credit so they can be added to teams.
 */
export async function upsertUserFromDiscord(p: DiscordProfile) {
  const db = await getDb();
  const owner = isConfiguredOwner(p.discordId);
  const [existing] = await db.select().from(schema.users).where(eq(schema.users.discordId, p.discordId));

  let userId: string;
  if (existing) {
    userId = existing.id;
    await db
      .update(schema.users)
      .set({
        username: p.username,
        displayName: p.displayName,
        avatar: p.avatar,
        isGuildMember: p.isGuildMember,
        lastLoginAt: new Date(),
        ...(owner ? { siteRole: "owner" as const } : {}),
      })
      .where(eq(schema.users.id, existing.id));
  } else {
    const [created] = await db
      .insert(schema.users)
      .values({
        discordId: p.discordId,
        username: p.username,
        displayName: p.displayName,
        avatar: p.avatar,
        isGuildMember: p.isGuildMember,
        lastLoginAt: new Date(),
        siteRole: owner ? "owner" : "member",
      })
      .returning();
    userId = created.id;
  }

  const [person] = await db.select().from(schema.people).where(eq(schema.people.userId, userId));
  if (!person) await db.insert(schema.people).values({ displayName: p.displayName, userId });

  return userId;
}
