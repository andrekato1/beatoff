import { describe, expect, it } from "vitest";
import { getPhase, validateDates } from "./phase";
import { computeResults, isBallotComplete, ordinal } from "./results";
import { findConflicts } from "./conflicts";
import { parseYouTubeId } from "./youtube";

const d = (s: string) => new Date(s);

describe("getPhase", () => {
  const e = {
    announcedAt: d("2026-11-01T00:00:00Z"),
    submissionsOpenAt: d("2026-11-02T00:00:00Z"),
    submissionsCloseAt: d("2026-12-14T23:59:00Z"),
    votingOpenAt: d("2026-12-18T00:00:00Z"),
    votingCloseAt: d("2026-12-28T00:00:00Z"),
    resultsPublishedAt: null as Date | null,
  };
  it("walks through every phase by date", () => {
    expect(getPhase(e, d("2026-10-01T00:00:00Z"))).toBe("draft");
    expect(getPhase(e, d("2026-11-01T12:00:00Z"))).toBe("announced");
    expect(getPhase(e, d("2026-11-20T00:00:00Z"))).toBe("submissions");
    expect(getPhase(e, d("2026-12-15T00:00:00Z"))).toBe("review");
    expect(getPhase(e, d("2026-12-20T00:00:00Z"))).toBe("voting");
    expect(getPhase(e, d("2026-12-29T00:00:00Z"))).toBe("tallying");
  });
  it("is results once published, whatever the dates", () => {
    expect(getPhase({ ...e, resultsPublishedAt: d("2026-12-30T00:00:00Z") }, d("2026-12-31T00:00:00Z"))).toBe(
      "results",
    );
  });
  it("is draft when never announced", () => {
    expect(getPhase({ ...e, announcedAt: null }, d("2026-12-20T00:00:00Z"))).toBe("draft");
  });
  it("rejects dates out of order", () => {
    expect(validateDates({ ...e, votingOpenAt: d("2026-12-01T00:00:00Z") })).toMatch(/Voting opens/);
    expect(validateDates(e)).toBeNull();
  });
});

describe("computeResults", () => {
  it("averages criteria, then averages those for the overall", () => {
    const { entries } = computeResults(
      ["a"],
      ["c1", "c2"],
      [
        { entryId: "a", criterionId: "c1", value: 5 },
        { entryId: "a", criterionId: "c1", value: 4 },
        { entryId: "a", criterionId: "c2", value: 3 },
      ],
    );
    expect(entries[0].criterionScores).toEqual({ c1: 4.5, c2: 3 });
    expect(entries[0].overall).toBe(3.75);
  });

  it("shares placements on ties and skips the next place", () => {
    const s = (entryId: string, v: number) => ({ entryId, criterionId: "c", value: v });
    const { entries } = computeResults(["a", "b", "c", "d"], ["c"], [s("a", 5), s("b", 4), s("c", 4), s("d", 2)]);
    expect(entries.map((e) => [e.entryId, e.placement])).toEqual([
      ["a", 1],
      ["b", 2],
      ["c", 2],
      ["d", 4],
    ]);
  });

  it("gives each criterion award to the top entry, shared on ties", () => {
    const { awards } = computeResults(
      ["a", "b"],
      ["c1", "c2"],
      [
        { entryId: "a", criterionId: "c1", value: 5 },
        { entryId: "b", criterionId: "c1", value: 3 },
        { entryId: "a", criterionId: "c2", value: 4 },
        { entryId: "b", criterionId: "c2", value: 4 },
      ],
    );
    expect(awards).toEqual([
      { criterionId: "c1", entryId: "a", score: 5 },
      { criterionId: "c2", entryId: "a", score: 4 },
      { criterionId: "c2", entryId: "b", score: 4 },
    ]);
  });

  it("puts entries with no scores last with no overall", () => {
    const { entries } = computeResults(["a", "b"], ["c"], [{ entryId: "b", criterionId: "c", value: 1 }]);
    expect(entries[1]).toMatchObject({ entryId: "a", overall: null, placement: 2 });
  });
});

describe("isBallotComplete", () => {
  it("needs every criterion of every scorable entry", () => {
    const scores = [
      { entryId: "a", criterionId: "c1" },
      { entryId: "a", criterionId: "c2" },
      { entryId: "b", criterionId: "c1" },
    ];
    expect(isBallotComplete(["a", "b"], ["c1", "c2"], scores)).toBe(false);
    expect(isBallotComplete(["a"], ["c1", "c2"], scores)).toBe(true);
  });
});

describe("findConflicts", () => {
  const m = (personId: string, entryId: string, roles: string[], approved = false) => ({
    membershipId: `${personId}-${entryId}`,
    personId,
    entryId,
    roles,
    approved,
  });
  const exempt = ["vocals", "drums"];

  it("allows a second team only in exempt roles", () => {
    expect(findConflicts([m("hiro", "a", ["drums"]), m("hiro", "b", ["drums"])], exempt)).toEqual([]);
    expect(findConflicts([m("kaede", "a", ["guitar"]), m("kaede", "b", ["vocals"])], exempt)).toEqual([]);
  });

  it("flags two non-exempt memberships", () => {
    const c = findConflicts([m("kaede", "a", ["guitar"]), m("kaede", "b", ["bass", "vocals"])], exempt);
    expect(c).toHaveLength(1);
    expect(c[0].personId).toBe("kaede");
  });

  it("stops flagging once an organizer approves", () => {
    expect(findConflicts([m("kaede", "a", ["guitar"]), m("kaede", "b", ["bass"], true)], exempt)).toEqual([]);
  });
});

describe("parseYouTubeId", () => {
  it("reads every common link shape", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?si=abc",
      "youtube.com/shorts/dQw4w9WgXcQ",
      "https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
      "https://music.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube.com/live/dQw4w9WgXcQ",
      "dQw4w9WgXcQ",
    ]) {
      expect(parseYouTubeId(url)).toBe("dQw4w9WgXcQ");
    }
  });
  it("rejects anything else", () => {
    expect(parseYouTubeId("https://soundcloud.com/x/y")).toBeNull();
    expect(parseYouTubeId("https://www.youtube.com/@channel")).toBeNull();
    expect(parseYouTubeId("not a link")).toBeNull();
  });
});

describe("ordinal", () => {
  it("handles teens", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "101st",
    ]);
  });
});
