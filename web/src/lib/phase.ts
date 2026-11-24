export type Phase =
  | "draft"
  | "announced"
  | "submissions"
  | "review"
  | "voting"
  | "tallying"
  | "results";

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

export const PHASE_ORDER: Phase[] = [
  "draft",
  "announced",
  "submissions",
  "review",
  "voting",
  "tallying",
  "results",
];

export function phaseAtLeast(phase: Phase, min: Phase) {
  return PHASE_ORDER.indexOf(phase) >= PHASE_ORDER.indexOf(min);
}

export const PHASE_LABEL: Record<Phase, string> = {
  draft: "Draft",
  announced: "Announced",
  submissions: "Submissions open",
  review: "Organizers reviewing",
  voting: "Voting open",
  tallying: "Voting closed",
  results: "Results are out",
};

/** Checks that the dates that are set run in order. Returns an error message or null. */
export function validateDates(e: Omit<PhaseDates, "resultsPublishedAt">): string | null {
  const steps: [string, Date | null][] = [
    ["Announcement", e.announcedAt],
    ["Submissions open", e.submissionsOpenAt],
    ["Submissions close", e.submissionsCloseAt],
    ["Voting opens", e.votingOpenAt],
    ["Voting closes", e.votingCloseAt],
  ];
  let prev: [string, Date] | null = null;
  for (const [label, d] of steps) {
    if (!d) continue;
    if (prev && d.getTime() < prev[1].getTime()) {
      return `${label} can't be earlier than ${prev[0].toLowerCase()}.`;
    }
    prev = [label, d];
  }
  return null;
}
