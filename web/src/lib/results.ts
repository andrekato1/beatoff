/**
 * Scoring rules (openspec/specs/voting and openspec/specs/results):
 * - Only submitted ballots count.
 * - Criterion score = average of every counted score for that entry and criterion.
 * - Overall = average of the entry's criterion scores (equal weights).
 * - Ranking by overall; entries whose overall rounds to the same 2 decimals
 *   share a placement (1, 2, 2, 4).
 * - Each criterion's top entry gets an award; ties share it.
 */

export type ScoreRow = { entryId: string; criterionId: string; value: number };

export type ComputedEntry = {
  entryId: string;
  placement: number;
  overall: number | null;
  criterionScores: Record<string, number>;
};

export type ComputedAward = { criterionId: string; entryId: string; score: number };

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Ranks entries and picks each criterion's award from the counted scores, by the rules above. */
export function computeResults(
  entryIds: string[],
  criterionIds: string[],
  scores: ScoreRow[],
): { entries: ComputedEntry[]; awards: ComputedAward[] } {
  const sums = new Map<string, { sum: number; n: number }>();
  for (const s of scores) {
    const key = `${s.entryId}|${s.criterionId}`;
    const acc = sums.get(key) ?? { sum: 0, n: 0 };
    acc.sum += s.value;
    acc.n += 1;
    sums.set(key, acc);
  }

  const rows = entryIds.map((entryId) => {
    const criterionScores: Record<string, number> = {};
    for (const c of criterionIds) {
      const acc = sums.get(`${entryId}|${c}`);
      if (acc && acc.n > 0) criterionScores[c] = round2(acc.sum / acc.n);
    }
    const values = criterionIds.map((c) => criterionScores[c]).filter((v) => v !== undefined);
    const overall =
      values.length === criterionIds.length && values.length > 0
        ? round2(values.reduce((a, b) => a + b, 0) / values.length)
        : null;
    return { entryId, overall, criterionScores };
  });

  // Entries without a full set of scores sort last.
  rows.sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1));

  const entries: ComputedEntry[] = [];
  rows.forEach((row, i) => {
    const prev = entries[i - 1];
    const tied = prev && prev.overall === row.overall;
    entries.push({ ...row, placement: tied ? prev.placement : i + 1 });
  });

  const awards: ComputedAward[] = [];
  for (const c of criterionIds) {
    let best = -1;
    for (const r of rows) best = Math.max(best, r.criterionScores[c] ?? -1);
    if (best < 0) continue;
    for (const r of rows) {
      if (r.criterionScores[c] === best) awards.push({ criterionId: c, entryId: r.entryId, score: best });
    }
  }

  return { entries, awards };
}

/**
 * A ballot counts only when it scores every criterion of every entry the voter
 * is allowed to score (all active entries except their own).
 */
export function isBallotComplete(
  scorableEntryIds: string[],
  criterionIds: string[],
  ballotScores: { entryId: string; criterionId: string }[],
): boolean {
  const have = new Set(ballotScores.map((s) => `${s.entryId}|${s.criterionId}`));
  return scorableEntryIds.every((e) => criterionIds.every((c) => have.has(`${e}|${c}`)));
}

/** A number as an English ordinal: 1st, 2nd, 3rd, 4th. */
export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export type CategoryStandout = {
  criterionId: string;
  criterionName: string;
  score: number;
};

/**
 * Picks the standout entry for each criterion in the results table: highest score in that
 * category, breaking ties by highest overall score (entries still tied on overall share it).
 */
export function categoryStandouts(
  ranked: readonly { id: string; overall: number | null; criterionScores: Record<string, number> }[],
  criteria: readonly { id: string; name: string }[],
): Map<string, CategoryStandout[]> {
  const byEntry = new Map<string, CategoryStandout[]>();
  for (const c of criteria) {
    const scored = ranked.filter((r) => typeof r.criterionScores[c.id] === "number");
    if (scored.length === 0) continue;
    const maxScore = Math.max(...scored.map((r) => r.criterionScores[c.id]));
    const topByCriterion = scored.filter((r) => r.criterionScores[c.id] === maxScore);
    const maxOverall = Math.max(...topByCriterion.map((r) => r.overall ?? -Infinity));
    for (const winner of topByCriterion) {
      if ((winner.overall ?? -Infinity) === maxOverall) {
        const list = byEntry.get(winner.id) ?? [];
        list.push({ criterionId: c.id, criterionName: c.name, score: maxScore });
        byEntry.set(winner.id, list);
      }
    }
  }
  return byEntry;
}
