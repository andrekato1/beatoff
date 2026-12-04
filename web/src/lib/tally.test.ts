import { makeBallot, makeCriterion, makeEdition, makeEntry, makeUser } from "@test/db";
import { describe, expect, it, vi } from "vitest";
import { computeResults } from "./results";
import { awardLabel, tallyEdition } from "./tally";

// The real scoring rules, wrapped so one test can hand back an award for an unknown criterion.
vi.mock("./results", async (importOriginal) => {
  const mod = await importOriginal<typeof import("./results")>();
  return { ...mod, computeResults: vi.fn(mod.computeResults) };
});

describe("awardLabel", () => {
  it("names the award after the criterion", () => {
    expect(awardLabel("Use of the theme")).toBe("Best use of the theme");
  });
});

describe("tallyEdition", () => {
  it("counts only submitted ballots and active entries", async () => {
    const e = await makeEdition("tallying");
    const mix = await makeCriterion(e.id, { name: "Mix", position: 0 });
    const vibe = await makeCriterion(e.id, { name: "Vibe", position: 1 });
    const a = await makeEntry(e.id, { teamName: "A" });
    const b = await makeEntry(e.id, { teamName: "B" });
    const gone = await makeEntry(e.id, { teamName: "Gone", status: "disqualified" });
    const s = (entryId: string, criterionId: string, value: number) => ({ entryId, criterionId, value });

    await makeBallot(e.id, (await makeUser()).id, [
      s(a.id, mix.id, 5),
      s(a.id, vibe.id, 4),
      s(b.id, mix.id, 3),
      s(b.id, vibe.id, 4),
      s(gone.id, mix.id, 5),
    ]);
    await makeBallot(e.id, (await makeUser()).id, [
      s(a.id, mix.id, 3),
      s(a.id, vibe.id, 4),
      s(b.id, mix.id, 3),
      s(b.id, vibe.id, 2),
    ]);
    await makeBallot(e.id, (await makeUser()).id, [s(b.id, mix.id, 5), s(b.id, vibe.id, 5)], false);
    // Another edition's ballots don't count.
    const other = await makeEdition("tallying");
    await makeBallot(other.id, (await makeUser()).id);

    const { ranked, awards, criteria, voterCount } = await tallyEdition(e.id);
    expect(voterCount).toBe(2);
    expect(criteria.map((c) => c.name)).toEqual(["Mix", "Vibe"]);
    expect(ranked.map((r) => [r.teamName, r.placement, r.overall, r.criterionScores])).toEqual([
      ["A", 1, 4, { [mix.id]: 4, [vibe.id]: 4 }],
      ["B", 2, 3, { [mix.id]: 3, [vibe.id]: 3 }],
    ]);
    expect(ranked[0].members).toEqual([]);
    expect(awards).toEqual([
      { id: "preview-0", label: "Best mix", criterionId: mix.id, entryId: a.id, score: 4 },
      { id: "preview-1", label: "Best vibe", criterionId: vibe.id, entryId: a.id, score: 4 },
    ]);
  });

  it("ranks everyone last with no submitted ballots", async () => {
    const e = await makeEdition("tallying");
    await makeCriterion(e.id);
    await makeEntry(e.id);
    await makeEntry(e.id);
    const { ranked, awards, voterCount } = await tallyEdition(e.id);
    expect(voterCount).toBe(0);
    expect(ranked.map((r) => [r.placement, r.overall])).toEqual([
      [1, null],
      [1, null],
    ]);
    expect(awards).toEqual([]);
  });

  it("labels an award plainly if its criterion is missing", async () => {
    const e = await makeEdition("tallying");
    const entry = await makeEntry(e.id);
    vi.mocked(computeResults).mockReturnValueOnce({
      entries: [{ entryId: entry.id, placement: 1, overall: 3, criterionScores: {} }],
      awards: [{ criterionId: "gone", entryId: entry.id, score: 3 }],
    });
    expect((await tallyEdition(e.id)).awards[0].label).toBe("Best ");
  });

  it("handles an edition with ballots but no entries", async () => {
    const e = await makeEdition("tallying");
    await makeBallot(e.id, (await makeUser()).id);
    expect(await tallyEdition(e.id)).toMatchObject({ ranked: [], awards: [], voterCount: 1 });
  });

  it("applies criterion weights when tallying overall scores", async () => {
    const e = await makeEdition("tallying");
    const theme = await makeCriterion(e.id, { name: "Theme", position: 0, weight: 2 });
    const mix = await makeCriterion(e.id, { name: "Mix", position: 1, weight: 1 });
    const a = await makeEntry(e.id, { teamName: "A" });
    await makeBallot(e.id, (await makeUser()).id, [
      { entryId: a.id, criterionId: theme.id, value: 5 },
      { entryId: a.id, criterionId: mix.id, value: 2 },
    ]);
    const { ranked } = await tallyEdition(e.id);
    expect(ranked[0].overall).toBe(4);
  });
});
