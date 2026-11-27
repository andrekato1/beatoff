import {
  addMember,
  makeBallot,
  makeCriterion,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  testDb,
} from "../../test/db";
import { describe, expect, it } from "vitest";
import { getBallot, getOrCreateBallot, loadVotingContext, votingBlocker } from "./voting";

describe("loadVotingContext", () => {
  it("returns null for an unknown edition", async () => {
    expect(await loadVotingContext("nope", await makeUser())).toBeNull();
  });

  it("lets voters score every active entry except their own", async () => {
    const voter = await makeUser();
    const e = await makeEdition("voting");
    const c = await makeCriterion(e.id);
    const captained = await makeEntry(e.id, { captainUserId: voter.id });
    const playsOn = await makeEntry(e.id);
    await addMember(playsOn.id, (await makePerson({ userId: voter.id })).id);
    const other = await makeEntry(e.id);
    await makeEntry(e.id, { status: "hidden" });

    const ctx = await loadVotingContext(e.slug, voter);
    expect(ctx?.edition.id).toBe(e.id);
    expect(ctx?.criteria.map((x) => x.id)).toEqual([c.id]);
    expect(ctx?.entries).toHaveLength(3);
    expect([...ctx!.ownIds].sort()).toEqual([captained.id, playsOn.id].sort());
    expect(ctx?.scorable.map((x) => x.id)).toEqual([other.id]);
  });
});

describe("ballots", () => {
  it("is empty before the voter has a ballot", async () => {
    const e = await makeEdition("voting");
    expect(await getBallot(e.id, (await makeUser()).id)).toEqual({ ballot: null, scores: [], comments: [] });
  });

  it("loads the voter's ballot with its scores and comments", async () => {
    const e = await makeEdition("voting");
    const voter = await makeUser();
    const entry = await makeEntry(e.id);
    const c = await makeCriterion(e.id);
    const b = await makeBallot(e.id, voter.id, [{ entryId: entry.id, criterionId: c.id, value: 4 }], false);
    await (await testDb()).insert(schema.comments).values({ ballotId: b.id, entryId: entry.id, body: "Nice" });
    await makeBallot(e.id, (await makeUser()).id, [{ entryId: entry.id, criterionId: c.id, value: 1 }]);

    const { ballot, scores, comments } = await getBallot(e.id, voter.id);
    expect(ballot?.id).toBe(b.id);
    expect(scores.map((s) => s.value)).toEqual([4]);
    expect(comments.map((x) => x.body)).toEqual(["Nice"]);
  });

  it("creates one ballot per voter and edition, and reuses it", async () => {
    const e = await makeEdition("voting");
    const voter = await makeUser();
    const first = await getOrCreateBallot(e.id, voter.id);
    expect(first).toMatchObject({ editionId: e.id, voterUserId: voter.id, submittedAt: null });
    const again = await getOrCreateBallot(e.id, voter.id);
    expect(again.id).toBe(first.id);
    expect(await (await testDb()).select().from(schema.ballots)).toHaveLength(1);
  });
});

describe("votingBlocker", () => {
  it("blocks voting outside the voting phase", async () => {
    expect(votingBlocker(await makeUser(), "tallying")).toBe("Voting isn’t open for this edition.");
  });

  it("blocks people who aren't in the server", async () => {
    expect(votingBlocker(await makeUser({ isGuildMember: false }), "voting")).toMatch(/members of the JLR Discord/);
  });

  it("lets server members vote while voting is open", async () => {
    expect(votingBlocker(await makeUser(), "voting")).toBeNull();
  });
});
