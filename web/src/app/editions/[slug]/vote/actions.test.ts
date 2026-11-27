import {
  makeBallot,
  makeCriterion,
  makeEdition,
  makeEntry,
  makeUser,
  schema,
  signIn,
  testDb,
} from "../../../../../test/db";
import { describe, expect, it } from "vitest";
import type { Phase } from "@/lib/phase";
import { saveComment, saveScore, submitBallot } from "./actions";

/** A signed-in voter in an edition with one entry of their own and two to score. */
async function setup(phase: Phase = "voting") {
  const voter = await makeUser();
  await signIn(voter);
  const edition = await makeEdition(phase);
  const [c1, c2] = [await makeCriterion(edition.id), await makeCriterion(edition.id)];
  const own = await makeEntry(edition.id, { captainUserId: voter.id });
  const a = await makeEntry(edition.id);
  const b = await makeEntry(edition.id);
  return { voter, edition, slug: edition.slug, c1, c2, own, a, b };
}

const db = testDb;

describe("voting guards", () => {
  it("asks signed-out voters to sign in again", async () => {
    const e = await makeEdition("voting");
    expect(await saveScore(e.slug, "x", "y", 3)).toEqual({
      ok: false,
      error: "Your session ended. Sign in again to keep voting.",
    });
  });

  it("rejects an unknown edition", async () => {
    await signIn(await makeUser());
    expect(await saveComment("nope", "x", "hi", false)).toEqual({ ok: false, error: "This edition doesn't exist." });
  });

  it("rejects votes outside the voting phase", async () => {
    const { slug } = await setup("tallying");
    expect(await submitBallot(slug)).toEqual({ ok: false, error: "Voting isn’t open for this edition." });
  });
});

describe("saveScore", () => {
  it("saves a score, then updates it", async () => {
    const { voter, edition, slug, a, c1 } = await setup();
    expect(await saveScore(slug, a.id, c1.id, 3)).toEqual({ ok: true });
    expect(await saveScore(slug, a.id, c1.id, 5)).toEqual({ ok: true });
    const scores = await (await db()).select().from(schema.scores);
    expect(scores).toEqual([expect.objectContaining({ entryId: a.id, criterionId: c1.id, value: 5 })]);
    const [ballot] = await (await db()).select().from(schema.ballots);
    expect(ballot).toMatchObject({ editionId: edition.id, voterUserId: voter.id, submittedAt: null });
  });

  it("accepts the whole 0 to 5 range", async () => {
    const { slug, a, c1, c2 } = await setup();
    expect(await saveScore(slug, a.id, c1.id, 0)).toEqual({ ok: true });
    expect(await saveScore(slug, a.id, c2.id, 5)).toEqual({ ok: true });
  });

  it("refuses scores for the voter's own entry", async () => {
    const { slug, own, c1 } = await setup();
    expect(await saveScore(slug, own.id, c1.id, 3)).toEqual({ ok: false, error: "You can't score this entry." });
  });

  it("refuses unknown criteria", async () => {
    const { slug, a } = await setup();
    expect(await saveScore(slug, a.id, "nope", 3)).toEqual({ ok: false, error: "Unknown criterion." });
  });

  it.each([-1, 6, 2.5, Number.NaN])("refuses a score of %s", async (value) => {
    const { slug, a, c1 } = await setup();
    expect(await saveScore(slug, a.id, c1.id, value)).toEqual({ ok: false, error: "Scores go from 0 to 5." });
    expect(await (await db()).select().from(schema.scores)).toEqual([]);
  });
});

describe("saveComment", () => {
  it("saves a trimmed comment, then updates it", async () => {
    const { slug, a } = await setup();
    expect(await saveComment(slug, a.id, "  Great bass  ", false)).toEqual({ ok: true });
    expect(await saveComment(slug, a.id, "Great bass!", true)).toEqual({ ok: true });
    const comments = await (await db()).select().from(schema.comments);
    expect(comments).toEqual([expect.objectContaining({ entryId: a.id, body: "Great bass!", anonymous: true })]);
  });

  it("cuts comments at 1000 characters", async () => {
    const { slug, a } = await setup();
    await saveComment(slug, a.id, "x".repeat(1200), false);
    const [c] = await (await db()).select().from(schema.comments);
    expect(c.body).toHaveLength(1000);
  });

  it("deletes the comment when it's emptied", async () => {
    const { slug, a } = await setup();
    await saveComment(slug, a.id, "Hi", false);
    expect(await saveComment(slug, a.id, "   ", false)).toEqual({ ok: true });
    expect(await (await db()).select().from(schema.comments)).toEqual([]);
  });

  it("refuses comments on the voter's own entry", async () => {
    const { slug, own } = await setup();
    expect(await saveComment(slug, own.id, "Mine is best", false)).toEqual({
      ok: false,
      error: "You can't comment on this entry.",
    });
  });
});

describe("submitBallot", () => {
  it("needs a ballot first", async () => {
    const { slug } = await setup();
    expect(await submitBallot(slug)).toEqual({ ok: false, error: "Score every entry first." });
  });

  it("needs every criterion of every other entry scored", async () => {
    const { slug, a, b, c1, c2 } = await setup();
    await saveScore(slug, a.id, c1.id, 3);
    await saveScore(slug, a.id, c2.id, 3);
    await saveScore(slug, b.id, c1.id, 3);
    expect(await submitBallot(slug)).toEqual({ ok: false, error: "Score every entry on every criterion first." });
  });

  it("submits a complete ballot and keeps the first submission time", async () => {
    const { voter, edition, slug, a, b, c1, c2 } = await setup();
    for (const e of [a, b]) for (const c of [c1, c2]) await saveScore(slug, e.id, c.id, 4);
    expect(await submitBallot(slug)).toEqual({ ok: true });
    const [first] = await (await db()).select().from(schema.ballots);
    expect(first.submittedAt).toBeInstanceOf(Date);

    expect(await submitBallot(slug)).toEqual({ ok: true });
    const [again] = await (await db()).select().from(schema.ballots);
    expect(again.submittedAt).toEqual(first.submittedAt);
    expect(again).toMatchObject({ editionId: edition.id, voterUserId: voter.id });
  });

  it("ignores other voters' ballots", async () => {
    const { edition, slug, a, b, c1, c2 } = await setup();
    const s = (entryId: string, criterionId: string) => ({ entryId, criterionId, value: 3 });
    await makeBallot(edition.id, (await makeUser()).id, [
      s(a.id, c1.id),
      s(a.id, c2.id),
      s(b.id, c1.id),
      s(b.id, c2.id),
    ]);
    expect(await submitBallot(slug)).toEqual({ ok: false, error: "Score every entry first." });
  });
});
