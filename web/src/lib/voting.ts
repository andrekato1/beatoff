import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";
import { getCriteria, getEditionBySlug, getEditionEntries } from "./data";

/** Everything the ballot needs, plus the rules for who may score what. */
export async function loadVotingContext(slug: string, user: User) {
  const edition = await getEditionBySlug(slug);
  if (!edition) return null;
  const [entries, criteria] = await Promise.all([getEditionEntries(edition.id), getCriteria(edition.id)]);
  const ownIds = new Set(
    entries.filter((e) => e.captainUserId === user.id || e.members.some((m) => m.userId === user.id)).map((e) => e.id),
  );
  const scorable = entries.filter((e) => !ownIds.has(e.id));
  return { edition, entries, criteria, ownIds, scorable };
}

/** The user's ballot in an edition with its scores and comments, or an empty one. */
export async function getBallot(editionId: string, userId: string) {
  const db = await getDb();
  const [ballot] = await db
    .select()
    .from(schema.ballots)
    .where(and(eq(schema.ballots.editionId, editionId), eq(schema.ballots.voterUserId, userId)));
  if (!ballot) return { ballot: null, scores: [], comments: [] };
  const [scores, comments] = await Promise.all([
    db.select().from(schema.scores).where(eq(schema.scores.ballotId, ballot.id)),
    db.select().from(schema.comments).where(eq(schema.comments.ballotId, ballot.id)),
  ]);
  return { ballot, scores, comments };
}

/** The user's ballot in an edition, created if they don't have one yet. */
export async function getOrCreateBallot(editionId: string, userId: string) {
  const db = await getDb();
  const [created] = await db
    .insert(schema.ballots)
    .values({ editionId, voterUserId: userId })
    .onConflictDoNothing()
    .returning();
  if (created) return created;
  const [existing] = await db
    .select()
    .from(schema.ballots)
    .where(and(eq(schema.ballots.editionId, editionId), eq(schema.ballots.voterUserId, userId)));
  return existing;
}

/** Why this user can't vote right now, or null if they can. */
export function votingBlocker(user: User, phase: string): string | null {
  if (phase !== "voting") return "Voting isn’t open for this edition.";
  if (!user.isGuildMember) {
    return "Voting is for members of the JLR Discord server. Join the server, then sign out and back in.";
  }
  return null;
}
