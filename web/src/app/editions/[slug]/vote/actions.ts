"use server";

import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { isBallotComplete } from "@/lib/results";
import { getBallot, getOrCreateBallot, loadVotingContext, votingBlocker } from "@/lib/voting";

type Result = { ok: true } | { ok: false; error: string };

async function context(slug: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again to keep voting." } as const;
  const ctx = await loadVotingContext(slug, user);
  if (!ctx) return { error: "This edition doesn't exist." } as const;
  const blocker = votingBlocker(user, ctx.edition.phase);
  if (blocker) return { error: blocker } as const;
  return { user, ...ctx };
}

/** Saves one 0–5 score for an entry and criterion on the voter's ballot. */
export async function saveScore(slug: string, entryId: string, criterionId: string, value: number): Promise<Result> {
  const c = await context(slug);
  if ("error" in c) return { ok: false, error: c.error! };
  if (!c.scorable.some((e) => e.id === entryId)) return { ok: false, error: "You can't score this entry." };
  if (!c.criteria.some((k) => k.id === criterionId)) return { ok: false, error: "Unknown criterion." };
  if (!Number.isInteger(value) || value < 0 || value > 5) return { ok: false, error: "Scores go from 0 to 5." };

  const db = await getDb();
  const ballot = await getOrCreateBallot(c.edition.id, c.user.id);
  await db
    .insert(schema.scores)
    .values({ ballotId: ballot.id, entryId, criterionId, value })
    .onConflictDoUpdate({
      target: [schema.scores.ballotId, schema.scores.entryId, schema.scores.criterionId],
      set: { value },
    });
  await db.update(schema.ballots).set({ updatedAt: new Date() }).where(eq(schema.ballots.id, ballot.id));
  return { ok: true };
}

/** Saves the voter's comment on an entry, or deletes it when the text is empty. */
export async function saveComment(slug: string, entryId: string, body: string, anonymous: boolean): Promise<Result> {
  const c = await context(slug);
  if ("error" in c) return { ok: false, error: c.error! };
  if (!c.scorable.some((e) => e.id === entryId)) return { ok: false, error: "You can't comment on this entry." };
  const text = body.trim().slice(0, 1000);

  const db = await getDb();
  const ballot = await getOrCreateBallot(c.edition.id, c.user.id);
  if (!text) {
    await db
      .delete(schema.comments)
      .where(and(eq(schema.comments.ballotId, ballot.id), eq(schema.comments.entryId, entryId)));
    return { ok: true };
  }
  await db
    .insert(schema.comments)
    .values({ ballotId: ballot.id, entryId, body: text, anonymous })
    .onConflictDoUpdate({
      target: [schema.comments.ballotId, schema.comments.entryId],
      set: { body: text, anonymous },
    });
  return { ok: true };
}

/** Submits the ballot once every scorable entry has a score on every criterion. */
export async function submitBallot(slug: string): Promise<Result> {
  const c = await context(slug);
  if ("error" in c) return { ok: false, error: c.error! };
  const { ballot, scores } = await getBallot(c.edition.id, c.user.id);
  if (!ballot) return { ok: false, error: "Score every entry first." };
  const complete = isBallotComplete(
    c.scorable.map((e) => e.id),
    c.criteria.map((k) => k.id),
    scores,
  );
  if (!complete) return { ok: false, error: "Score every entry on every criterion first." };

  const db = await getDb();
  await db
    .update(schema.ballots)
    .set({ submittedAt: ballot.submittedAt ?? new Date(), updatedAt: new Date() })
    .where(eq(schema.ballots.id, ballot.id));
  return { ok: true };
}
