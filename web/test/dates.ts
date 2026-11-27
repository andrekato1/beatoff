/** Edition dates for tests, with no database involved. */
import type { Phase } from "@/lib/phase";

const HOUR = 3600 * 1000;
const at = (hours: number) => new Date(Date.now() + hours * HOUR);

/** Edition dates that put it in the given phase right now. */
export function datesFor(phase: Phase) {
  // announced, submissions open, submissions close, voting open, voting close, results published (hours from now)
  const offsets: Record<Phase, (number | null)[]> = {
    draft: [null, null, null, null, null, null],
    announced: [-5, 24, 48, 72, 96, null],
    submissions: [-5, -4, 48, 72, 96, null],
    review: [-5, -4, -3, 72, 96, null],
    voting: [-5, -4, -3, -2, 96, null],
    tallying: [-5, -4, -3, -2, -1, null],
    results: [-5, -4, -3, -2, -1, -0.5],
  };
  const [announcedAt, submissionsOpenAt, submissionsCloseAt, votingOpenAt, votingCloseAt, resultsPublishedAt] = offsets[
    phase
  ].map((h) => (h === null ? null : at(h)));
  return { announcedAt, submissionsOpenAt, submissionsCloseAt, votingOpenAt, votingCloseAt, resultsPublishedAt };
}
