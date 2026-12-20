import { describe, expect, it } from "vitest";
import {
  PHASE_LABEL,
  PHASE_ORDER,
  canPreviewResults,
  getPhase,
  phaseAtLeast,
  readDeadlines,
  validateDates,
} from "./phase";
import {
  categoryStandouts,
  computeResults,
  formatWeight,
  hasCustomWeights,
  isBallotComplete,
  ordinal,
  parseCriterionWeight,
  parseManualScore,
  weightedOverall,
} from "./results";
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
  it("skips unset dates when checking the order", () => {
    expect(validateDates({ ...e, submissionsCloseAt: null, votingOpenAt: null })).toBeNull();
    expect(validateDates({ ...e, submissionsCloseAt: null, votingOpenAt: d("2026-11-01T12:00:00Z") })).toBe(
      "Voting opens can't be earlier than submissions open.",
    );
  });
  it("reads the deadlines from a form, leaving empty ones unset", () => {
    const values: Record<string, string> = {
      announcedAt: "2026-11-01T00:00",
      submissionsOpenAt: "",
      submissionsCloseAt: "2026-12-14T23:59:30",
    };
    expect(readDeadlines((field) => values[field] ?? null)).toEqual({
      dates: {
        announcedAt: d("2026-11-01T00:00:00Z"),
        submissionsOpenAt: null,
        submissionsCloseAt: d("2026-12-14T23:59:30Z"),
        votingOpenAt: null,
        votingCloseAt: null,
      },
    });
  });
  it("names the first deadline that isn't a real date and time", () => {
    const values: Record<string, string> = {
      announcedAt: "2026-11-01T00:00",
      submissionsCloseAt: "tomorrow",
      votingOpenAt: "2026-02-30T18:00",
    };
    expect(readDeadlines((field) => values[field] ?? null)).toEqual({
      error: "Pick a real date and time for submissions close.",
    });
    expect(readDeadlines((field) => (field === "votingOpenAt" ? "2026-02-30T18:00" : null))).toEqual({
      error: "Pick a real date and time for voting opens.",
    });
  });
  it("is announced before submissions open", () => {
    expect(getPhase({ ...e, submissionsOpenAt: null }, d("2026-11-20T00:00:00Z"))).toBe("announced");
  });
  it("ignores a results date still in the future", () => {
    expect(getPhase({ ...e, resultsPublishedAt: d("2027-01-01T00:00:00Z") }, d("2026-12-29T00:00:00Z"))).toBe(
      "tallying",
    );
  });
});

describe("phaseAtLeast", () => {
  it("compares phases by their order", () => {
    expect(phaseAtLeast("voting", "review")).toBe(true);
    expect(phaseAtLeast("voting", "voting")).toBe(true);
    expect(phaseAtLeast("review", "voting")).toBe(false);
  });
  it("has a label for every phase", () => {
    expect(PHASE_ORDER.map((p) => PHASE_LABEL[p]).every(Boolean)).toBe(true);
  });
});

describe("canPreviewResults", () => {
  it("opens the results preview only once voting has closed", () => {
    const allowed = PHASE_ORDER.filter(canPreviewResults);
    expect(allowed).toEqual(["tallying", "results"]);
  });
});

describe("computeResults", () => {
  it("averages criteria, then averages those for the overall (supporting custom weights)", () => {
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

    const weighted = computeResults(
      ["a"],
      ["c1", "c2"],
      [
        { entryId: "a", criterionId: "c1", value: 4 },
        { entryId: "a", criterionId: "c2", value: 5 },
      ],
      { c1: 1, c2: 2 },
    );
    // (4*1 + 5*2) / 3 = 14 / 3 = 4.67
    expect(weighted.entries[0].overall).toBe(4.67);
  });

  it("validates and formats criterion weights", () => {
    expect(parseCriterionWeight(null)).toEqual({ ok: true, value: 1 });
    expect(parseCriterionWeight("   ")).toEqual({ ok: true, value: 1 });
    expect(parseCriterionWeight("1.4")).toEqual({ ok: true, value: 1.4 });
    expect(parseCriterionWeight("0.9")).toEqual({ ok: true, value: 0.9 });
    expect(parseCriterionWeight("0")).toEqual({ ok: false, error: "Weight must be between 0.1 and 100." });
    expect(parseCriterionWeight("101")).toEqual({ ok: false, error: "Weight must be between 0.1 and 100." });
    expect(parseCriterionWeight("abc")).toEqual({ ok: false, error: "Weight must be between 0.1 and 100." });
    expect(formatWeight(1.4)).toBe("1.4×");
    expect(formatWeight(2)).toBe("2×");
    expect(hasCustomWeights([{ weight: 1 }, { weight: 1 }])).toBe(false);
    expect(hasCustomWeights([{ weight: 1 }, { weight: 1.4 }])).toBe(true);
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

  it("sorts unscored entries last wherever they start", () => {
    const { entries } = computeResults(
      ["a", "b", "c"],
      ["c"],
      [
        { entryId: "b", criterionId: "c", value: 3 },
        { entryId: "c", criterionId: "c", value: 4 },
      ],
    );
    expect(entries.map((e) => e.entryId)).toEqual(["c", "b", "a"]);
    const late = computeResults(["b", "a", "x"], ["c"], [{ entryId: "b", criterionId: "c", value: 3 }]);
    expect(late.entries.map((e) => [e.entryId, e.placement])).toEqual([
      ["b", 1],
      ["a", 2],
      ["x", 2],
    ]);
  });

  it("gives no overall or award when a criterion has no scores", () => {
    const { entries, awards } = computeResults(["a"], ["c1", "c2"], [{ entryId: "a", criterionId: "c1", value: 4 }]);
    expect(entries[0]).toMatchObject({ overall: null, criterionScores: { c1: 4 } });
    expect(awards).toEqual([{ criterionId: "c1", entryId: "a", score: 4 }]);
  });

  it("gives no overall when there are no criteria", () => {
    const { entries, awards } = computeResults(["a"], [], []);
    expect(entries).toEqual([{ entryId: "a", overall: null, criterionScores: {}, placement: 1 }]);
    expect(awards).toEqual([]);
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

  it("never flags someone on a single team", () => {
    expect(findConflicts([m("leo", "a", ["guitar"]), m("leo", "a", ["bass"])], exempt)).toEqual([]);
  });

  it("treats a membership with no roles as non-exempt", () => {
    expect(findConflicts([m("leo", "a", []), m("leo", "b", ["Guitar"])], exempt)).toHaveLength(1);
  });

  it("matches exempt roles case-insensitively", () => {
    expect(findConflicts([m("hiro", "a", ["Drums"]), m("hiro", "b", ["guitar"])], ["DRUMS"])).toEqual([]);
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
    expect(parseYouTubeId("https://www.youtube.com/watch")).toBeNull();
    expect(parseYouTubeId("https://youtu.be/short")).toBeNull();
    expect(parseYouTubeId("http://[")).toBeNull();
  });
});

describe("ordinal", () => {
  it("handles teens", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101].map(ordinal)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
      "101st",
    ]);
  });
});

describe("categoryStandouts", () => {
  const criteria = [
    { id: "c1", name: "Originality" },
    { id: "c2", name: "Execution" },
    { id: "c3", name: "Theme" },
  ];

  it("picks the highest scorer per category and breaks ties by highest overall", () => {
    const ranked = [
      { id: "a", overall: 4.5, criterionScores: { c1: 4.5, c2: 5.0 } },
      { id: "b", overall: 4.0, criterionScores: { c1: 4.5, c2: 4.0 } },
      { id: "c", overall: 3.5, criterionScores: { c1: 4.0, c2: 4.0 } },
    ];
    const map = categoryStandouts(ranked, criteria);
    // a and b tied on c1 at 4.5 -> a wins tie-break on higher overall; a also wins c2; c3 has no scores.
    expect(map.get("a")).toEqual([
      { criterionId: "c1", criterionName: "Originality", score: 4.5 },
      { criterionId: "c2", criterionName: "Execution", score: 5.0 },
    ]);
    expect(map.has("b")).toBe(false);
    expect(map.has("c")).toBe(false);
  });

  it("lets a lower-overall entry stand out when it holds the sole top score and handles null overall", () => {
    const ranked = [
      { id: "a", overall: 4.5, criterionScores: { c1: 4.0 } },
      { id: "b", overall: null, criterionScores: { c1: 4.8 } },
    ];
    const map = categoryStandouts(ranked, [criteria[0]]);
    expect(map.get("b")).toEqual([{ criterionId: "c1", criterionName: "Originality", score: 4.8 }]);
    expect(map.has("a")).toBe(false);
  });
});

describe("parseManualScore", () => {
  it("parses blank as null, rounds valid 0-5 scores to 2 decimals, and rejects out-of-range values", () => {
    expect(parseManualScore(null)).toEqual({ ok: true, value: null });
    expect(parseManualScore("   ")).toEqual({ ok: true, value: null });
    expect(parseManualScore("0")).toEqual({ ok: true, value: 0 });
    expect(parseManualScore("4.646")).toEqual({ ok: true, value: 4.65 });
    expect(parseManualScore("5")).toEqual({ ok: true, value: 5 });
    expect(parseManualScore("-0.1")).toEqual({ ok: false, error: "Scores must be between 0 and 5." });
    expect(parseManualScore("5.01")).toEqual({ ok: false, error: "Scores must be between 0 and 5." });
    expect(parseManualScore("nope")).toEqual({ ok: false, error: "Scores must be between 0 and 5." });
  });
});

describe("weightedOverall", () => {
  it("computes the rounded weighted average when every criterion is scored, and null otherwise", () => {
    expect(weightedOverall([], {})).toBeNull();
    expect(
      weightedOverall(
        [
          { id: "c1", weight: 1 },
          { id: "c2", weight: 2 },
        ],
        { c1: 4 },
      ),
    ).toBeNull();
    expect(
      weightedOverall(
        [
          { id: "c1", weight: 1 },
          { id: "c2", weight: 2 },
        ],
        { c1: 3, c2: 4.5 },
      ),
    ).toBe(4);
  });
});
