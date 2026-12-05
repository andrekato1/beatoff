/**
 * Idempotently imports the official historical archive editions (Beatoff #1 — Open Theme
 * and Beatoff #2 / JamLuRu #2 — Duality) into either the local PGlite database (when
 * DATABASE_URL is unset) or Neon Postgres (when DATABASE_URL is set).
 *
 * Usage:
 *   npm run db:import-archive                # skips any edition slug already present
 *   npm run db:import-archive -- --overwrite # replaces existing archive-import editions only
 */
import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });

import { eq } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as schema from "@/db/schema";
import { thumbnailUrl } from "@/lib/youtube";
import { ARCHIVE_EDITIONS, type ArchiveEditionInput } from "./archive-data";

const awardLabel = (criterionName: string) => `Best ${criterionName.toLowerCase()}`;

async function getOrCreatePerson(db: DB, cache: Map<string, string>, displayName: string): Promise<string> {
  const key = displayName.trim().toLowerCase();
  const cached = cache.get(key);
  if (cached) return cached;

  const [created] = await db.insert(schema.people).values({ displayName: displayName.trim() }).returning();
  cache.set(key, created.id);
  return created.id;
}

async function importEdition(db: DB, peopleCache: Map<string, string>, ed: ArchiveEditionInput, replace: boolean) {
  const [existing] = await db.select().from(schema.editions).where(eq(schema.editions.slug, ed.slug));
  if (existing) {
    if (!replace) {
      console.log(`Skipped ${ed.slug} ("${ed.theme}"): already exists.`);
      return;
    }
    if (!existing.isArchiveImport) {
      throw new Error(`Refusing to replace ${ed.slug}: it is a live edition, not an archive import.`);
    }
    await db.delete(schema.editions).where(eq(schema.editions.id, existing.id));
    console.log(`Removed existing archive edition ${ed.slug} for clean re-import.`);
  }

  const [edition] = await db
    .insert(schema.editions)
    .values({
      number: ed.number,
      slug: ed.slug,
      theme: ed.theme,
      community: ed.community ?? null,
      description: ed.description,
      rules: ed.rules,
      posterUrl: ed.posterUrl ?? null,
      posterTitle: ed.posterTitle ?? null,
      posterArtist: ed.posterArtist ?? null,
      posterArtistUrl: ed.posterArtistUrl ?? null,
      announcedAt: new Date(ed.announcedAt),
      submissionsOpenAt: new Date(ed.submissionsOpenAt),
      submissionsCloseAt: new Date(ed.submissionsCloseAt),
      votingOpenAt: new Date(ed.votingOpenAt),
      votingCloseAt: new Date(ed.votingCloseAt),
      resultsPublishedAt: new Date(ed.resultsPublishedAt),
      isArchiveImport: true,
    })
    .returning();

  const criterionByName = new Map<string, { id: string; name: string }>();
  for (let pos = 0; pos < ed.criteria.length; pos++) {
    const c = ed.criteria[pos];
    const [created] = await db
      .insert(schema.criteria)
      .values({
        editionId: edition.id,
        name: c.name,
        description: c.description,
        position: pos,
        weight: c.weight,
      })
      .returning();
    criterionByName.set(c.name, { id: created.id, name: created.name });
  }

  const insertedEntries: { id: string; scores: Record<string, number> }[] = [];
  let totalComments = 0;

  for (const item of ed.entries) {
    const [entry] = await db
      .insert(schema.entries)
      .values({
        editionId: edition.id,
        teamName: item.teamName,
        title: item.title,
        description: "",
        notes: item.notes,
        youtubeId: item.youtubeId,
        ytTitle: item.ytTitle,
        ytChannel: item.ytChannel,
        ytThumbnail: thumbnailUrl(item.youtubeId),
        embeddable: item.embeddable,
        status: "active",
      })
      .returning();

    for (const memberName of item.members) {
      const personId = await getOrCreatePerson(db, peopleCache, memberName);
      await db.insert(schema.entryMembers).values({ entryId: entry.id, personId, roles: [] });
    }

    const criterionScores: Record<string, number> = {};
    for (const [name, val] of Object.entries(item.scores)) {
      const crit = criterionByName.get(name);
      if (crit) criterionScores[crit.id] = val;
    }

    await db.insert(schema.results).values({
      editionId: edition.id,
      entryId: entry.id,
      placement: item.placement,
      overall: item.overall,
      criterionScores,
      source: "manual",
    });

    if (item.comments.length > 0) {
      await db.insert(schema.archiveComments).values(
        item.comments.map((c, idx) => ({
          entryId: entry.id,
          body: c.body,
          author: c.author,
          position: idx,
        })),
      );
      totalComments += item.comments.length;
    }

    insertedEntries.push({ id: entry.id, scores: criterionScores });
  }

  // Compute category awards from the highest score in each criterion (ties share the award).
  for (const crit of criterionByName.values()) {
    let best = -1;
    for (const row of insertedEntries) {
      const v = row.scores[crit.id];
      if (typeof v === "number") best = Math.max(best, v);
    }
    if (best < 0) continue;
    for (const row of insertedEntries) {
      if (row.scores[crit.id] === best) {
        await db.insert(schema.awards).values({
          editionId: edition.id,
          label: awardLabel(crit.name),
          criterionId: crit.id,
          entryId: row.id,
          score: best,
        });
      }
    }
  }

  console.log(
    `Imported ${ed.slug} ("${ed.theme}"): ${ed.entries.length} entries, ${ed.criteria.length} criteria, ${totalComments} comments.`,
  );
}

async function main() {
  const replace = process.argv.includes("--overwrite") || process.env.IMPORT_OVERWRITE === "1";
  const url = process.env.DATABASE_URL;
  let db: DB;
  let close: () => Promise<void> = async () => {};

  if (url) {
    const { Pool } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-serverless");
    const pool = new Pool({ connectionString: url });
    db = drizzle({ client: pool, schema }) as unknown as DB;
    close = () => pool.end();
    console.log("Target: Neon Postgres (DATABASE_URL)");
  } else {
    const { createDb } = await import("@/db/client");
    db = await createDb();
    console.log("Target: local PGlite (.data/)");
  }

  try {
    const existingPeople = await db.select().from(schema.people);
    const peopleCache = new Map<string, string>();
    for (const p of existingPeople) {
      peopleCache.set(p.displayName.trim().toLowerCase(), p.id);
    }

    for (const ed of ARCHIVE_EDITIONS) {
      await importEdition(db, peopleCache, ed, replace);
    }
  } finally {
    await close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
