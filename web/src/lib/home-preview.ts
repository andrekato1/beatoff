import type { EditionWithPhase } from "./data";

export const PREVIEW_PHASES = ["announced", "submissions", "review", "voting", "tallying", "results"] as const;
export type PreviewPhase = (typeof PREVIEW_PHASES)[number];

const DAY = 24 * 3600 * 1000;

/** Returns a Fisher–Yates shuffled copy of an array. */
export function shuffleItems<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Parses a `?phase=` preview query value into a known phase, or null when invalid. */
export function parsePreviewPhase(raw: string | undefined): PreviewPhase | null {
  return PREVIEW_PHASES.find((p) => p === raw) ?? null;
}

/**
 * Produces a synthetic edition snapshot for the dev-only phase preview bar, shifting dates
 * around `now` so countdowns and the schedule timeline match the requested stage.
 */
export function applyPhasePreview(
  edition: EditionWithPhase,
  phase: PreviewPhase,
  now: number = Date.now(),
): EditionWithPhase {
  const at = (days: number) => new Date(now + days * DAY);
  const schedules: Record<PreviewPhase, Partial<EditionWithPhase>> = {
    announced: {
      announcedAt: at(-2),
      submissionsOpenAt: at(4),
      submissionsCloseAt: at(25),
      votingOpenAt: at(27),
      votingCloseAt: at(34),
      resultsPublishedAt: null,
    },
    submissions: {
      announcedAt: at(-10),
      submissionsOpenAt: at(-7),
      submissionsCloseAt: at(9),
      votingOpenAt: at(11),
      votingCloseAt: at(18),
      resultsPublishedAt: null,
    },
    review: {
      announcedAt: at(-30),
      submissionsOpenAt: at(-27),
      submissionsCloseAt: at(-1),
      votingOpenAt: at(2),
      votingCloseAt: at(9),
      resultsPublishedAt: null,
    },
    voting: {
      announcedAt: at(-34),
      submissionsOpenAt: at(-30),
      submissionsCloseAt: at(-5),
      votingOpenAt: at(-3),
      votingCloseAt: at(5),
      resultsPublishedAt: null,
    },
    tallying: {
      announcedAt: at(-40),
      submissionsOpenAt: at(-37),
      submissionsCloseAt: at(-12),
      votingOpenAt: at(-10),
      votingCloseAt: at(-1),
      resultsPublishedAt: null,
    },
    results: {
      announcedAt: at(-45),
      submissionsOpenAt: at(-42),
      submissionsCloseAt: at(-17),
      votingOpenAt: at(-15),
      votingCloseAt: at(-6),
      resultsPublishedAt: at(-2),
    },
  };
  return { ...edition, ...schedules[phase], phase };
}
