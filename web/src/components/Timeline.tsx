import type { EditionWithPhase } from "@/lib/data";
import { formatDate, formatDateRange } from "@/lib/format";
import { PHASE_ORDER, type Phase } from "@/lib/phase";

const STEPS: { label: string; phase: Phase; when: (e: EditionWithPhase) => string }[] = [
  { label: "Announced", phase: "announced", when: (e) => formatDate(e.announcedAt) },
  {
    label: "Submissions",
    phase: "submissions",
    when: (e) => (e.submissionsCloseAt ? `Until ${formatDate(e.submissionsCloseAt)}` : "Not scheduled"),
  },
  { label: "Review", phase: "review", when: (e) => formatDateRange(e.submissionsCloseAt, e.votingOpenAt) },
  { label: "Voting", phase: "voting", when: (e) => formatDateRange(e.votingOpenAt, e.votingCloseAt) },
  {
    label: "Results",
    phase: "results",
    when: (e) => (e.resultsPublishedAt ? formatDate(e.resultsPublishedAt) : "Revealed after voting"),
  },
];

/** The edition's schedule, with the current step lit. Voting-closed counts as the run-up to results. */
export function Timeline({ edition }: { edition: EditionWithPhase }) {
  const current = edition.phase === "tallying" ? "results" : edition.phase;
  const idx = PHASE_ORDER.indexOf(current);
  return (
    <ol className="timeline">
      {STEPS.map((s) => {
        const i = PHASE_ORDER.indexOf(s.phase);
        const state = i < idx ? "done" : i === idx ? "now" : "later";
        return (
          <li key={s.label} className={state} aria-current={state === "now" ? "step" : undefined}>
            <h3>{s.label}</h3>
            <p>{s.when(edition)}</p>
          </li>
        );
      })}
    </ol>
  );
}
