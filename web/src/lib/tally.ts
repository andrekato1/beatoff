import "server-only";
import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCriteria, getEditionEntries, type ResultRow } from "./data";
import { computeResults } from "./results";

/** The award name for a criterion, like “Best originality”. */
export const awardLabel = (criterionName: string) => `Best ${criterionName.toLowerCase()}`;

/**
 * Computes results live from submitted ballots, for the organizer preview and
 * for publishing. Only active entries and submitted ballots count.
 */
export async function tallyEdition(editionId: string) {
  const db = await getDb();
  const [entries, criteria] = await Promise.all([getEditionEntries(editionId), getCriteria(editionId)]);
  const entryIds = entries.map((e) => e.id);

  const submitted = await db
    .select({ id: schema.ballots.id })
    .from(schema.ballots)
    .where(and(eq(schema.ballots.editionId, editionId), isNotNull(schema.ballots.submittedAt)));
  const ballotIds = submitted.map((b) => b.id);

  const scores =
    ballotIds.length && entryIds.length
      ? await db
          .select({
            entryId: schema.scores.entryId,
            criterionId: schema.scores.criterionId,
            value: schema.scores.value,
          })
          .from(schema.scores)
          .where(and(inArray(schema.scores.ballotId, ballotIds), inArray(schema.scores.entryId, entryIds)))
      : [];

  const computed = computeResults(
    entryIds,
    criteria.map((c) => c.id),
    scores,
    Object.fromEntries(criteria.map((c) => [c.id, c.weight])),
  );

  const byId = new Map(entries.map((e) => [e.id, e]));
  const ranked: ResultRow[] = computed.entries.map((r) => ({ ...byId.get(r.entryId)!, ...r }));
  const criterionName = new Map(criteria.map((c) => [c.id, c.name]));
  const awards = computed.awards.map((a, i) => ({
    id: `preview-${i}`,
    label: awardLabel(criterionName.get(a.criterionId) ?? ""),
    criterionId: a.criterionId,
    entryId: a.entryId,
    score: a.score,
  }));

  return { ranked, awards, criteria, voterCount: ballotIds.length };
}
