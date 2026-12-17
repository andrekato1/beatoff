import { fromInputUtc } from "./format";

export type Phase = "draft" | "announced" | "submissions" | "review" | "voting" | "tallying" | "results";

export type PhaseDates = {
  announcedAt: Date | null;
  submissionsOpenAt: Date | null;
  submissionsCloseAt: Date | null;
  votingOpenAt: Date | null;
  votingCloseAt: Date | null;
  resultsPublishedAt: Date | null;
};

const after = (now: Date, d: Date | null) => d !== null && now.getTime() >= d.getTime();

/**
 * The phase is derived from the stored timestamps, so it flips automatically with
 * no scheduled job. Publishing results is the one manual step.
 */
export function getPhase(e: PhaseDates, now: Date = new Date()): Phase {
  if (e.resultsPublishedAt && after(now, e.resultsPublishedAt)) return "results";
  if (!after(now, e.announcedAt)) return "draft";
  if (after(now, e.votingCloseAt)) return "tallying";
  if (after(now, e.votingOpenAt)) return "voting";
  if (after(now, e.submissionsCloseAt)) return "review";
  if (after(now, e.submissionsOpenAt)) return "submissions";
  return "announced";
}

export const PHASE_ORDER: Phase[] = ["draft", "announced", "submissions", "review", "voting", "tallying", "results"];

/** Whether `phase` is `min` or later in the edition's timeline. */
export function phaseAtLeast(phase: Phase, min: Phase) {
  return PHASE_ORDER.indexOf(phase) >= PHASE_ORDER.indexOf(min);
}

/** Whether organizers may preview the computed results: only once voting has closed, so nobody sees scores while it's open. */
export const canPreviewResults = (phase: Phase) => phaseAtLeast(phase, "tallying");

export const PHASE_LABEL: Record<Phase, string> = {
  draft: "Draft",
  announced: "Announced",
  submissions: "Submissions open",
  review: "Organizers reviewing",
  voting: "Voting open",
  tallying: "Voting closed",
  results: "Results are out",
};

export type Deadlines = Omit<PhaseDates, "resultsPublishedAt">;

/** The deadlines in the order they must run, with the names organizers see. */
export const DEADLINES: readonly (readonly [keyof Deadlines, string])[] = [
  ["announcedAt", "Announcement"],
  ["submissionsOpenAt", "Submissions open"],
  ["submissionsCloseAt", "Submissions close"],
  ["votingOpenAt", "Voting opens"],
  ["votingCloseAt", "Voting closes"],
];

/** Reads the deadline fields from a form. Returns the dates, or an error naming the first one that isn't a real date and time. */
export function readDeadlines(
  get: (field: keyof Deadlines) => FormDataEntryValue | null,
): { dates: Deadlines } | { error: string } {
  const dates = {} as Deadlines;
  for (const [field, label] of DEADLINES) {
    const d = fromInputUtc(get(field));
    if (d === "invalid") return { error: `Pick a real date and time for ${label.toLowerCase()}.` };
    dates[field] = d;
  }
  return { dates };
}

/** Checks that the dates that are set run in order. Returns an error message or null. */
export function validateDates(e: Deadlines): string | null {
  let prev: [string, Date] | null = null;
  for (const [field, label] of DEADLINES) {
    const d = e[field];
    if (!d) continue;
    if (prev && d.getTime() < prev[1].getTime()) {
      return `${label} can't be earlier than ${prev[0].toLowerCase()}.`;
    }
    prev = [label, d];
  }
  return null;
}
