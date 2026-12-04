import { describe, expect, it } from "vitest";
import type { EditionWithPhase } from "./data";
import { applyPhasePreview, parsePreviewPhase, PREVIEW_PHASES, shuffleItems } from "./home-preview";

const baseEdition: EditionWithPhase = {
  id: "ed-1",
  slug: "beatoff-4",
  number: 4,
  theme: "Midnight",
  description: "Make a track.",
  rules: "One entry per team.",
  posterUrl: null,
  posterTitle: null,
  posterArtist: null,
  posterArtistUrl: null,
  announcedAt: null,
  submissionsOpenAt: null,
  submissionsCloseAt: null,
  votingOpenAt: null,
  votingCloseAt: null,
  resultsPublishedAt: null,
  exemptRoles: ["vocals", "drums"],
  community: null,
  isArchiveImport: false,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  phase: "voting",
};

describe("shuffleItems", () => {
  it("returns a new shuffled array without mutating the original", () => {
    const original = ["a", "b", "c", "d"];
    const shuffled = shuffleItems(original, () => 0);
    expect(shuffled).toEqual(["b", "c", "d", "a"]);
    expect(original).toEqual(["a", "b", "c", "d"]);
    expect(shuffleItems([])).toEqual([]);
  });
});

describe("parsePreviewPhase", () => {
  it("accepts every preview phase and rejects anything else", () => {
    for (const p of PREVIEW_PHASES) {
      expect(parsePreviewPhase(p)).toBe(p);
    }
    expect(parsePreviewPhase("draft")).toBeNull();
    expect(parsePreviewPhase(undefined)).toBeNull();
  });
});

describe("applyPhasePreview", () => {
  it("sets phase and relative deadlines around now", () => {
    const now = Date.UTC(2026, 10, 28, 12, 0, 0);
    const announced = applyPhasePreview(baseEdition, "announced", now);
    expect(announced.phase).toBe("announced");
    expect(announced.submissionsOpenAt!.getTime()).toBeGreaterThan(now);
    expect(announced.resultsPublishedAt).toBeNull();

    const results = applyPhasePreview(baseEdition, "results", now);
    expect(results.phase).toBe("results");
    expect(results.resultsPublishedAt!.getTime()).toBeLessThan(now);

    // Default `now` also works.
    expect(applyPhasePreview(baseEdition, "review").phase).toBe("review");
  });
});
