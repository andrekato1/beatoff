import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";
import { getEditionById, getEntry, type EntryWithTeam, type EditionWithPhase } from "./data";

export type EntryAccess = { entry: EntryWithTeam; edition: EditionWithPhase; isCaptain: boolean };

/**
 * Loads an entry for editing by a team member. Teams can only change entries
 * while submissions are open; afterwards only organizers can.
 */
export async function loadEditableEntry(entryId: string, user: User, back: string): Promise<EntryAccess> {
  const entry = await getEntry(entryId);
  if (!entry) redirect(`${back}?error=${encodeURIComponent("That entry no longer exists.")}`);
  const edition = await getEditionById(entry.editionId);
  if (!edition) redirect("/");
  const isCaptain = entry.captainUserId === user.id;
  const isMember = entry.members.some((m) => m.userId === user.id);
  if (!isCaptain && !isMember) redirect(`${back}?error=${encodeURIComponent("You're not on that team.")}`);
  if (edition.phase !== "submissions") {
    redirect(`${back}?error=${encodeURIComponent("Submissions are closed, so entries can't be changed.")}`);
  }
  return { entry, edition, isCaptain };
}

/** The person credit linked to this user, created on first use. */
export async function ensurePerson(user: User) {
  const db = await getDb();
  const [p] = await db.select().from(schema.people).where(eq(schema.people.userId, user.id));
  if (p) return p;
  const [created] = await db
    .insert(schema.people)
    .values({ displayName: user.displayName, userId: user.id })
    .returning();
  return created;
}
