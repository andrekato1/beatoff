import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, isNull, or } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Edition, Entry } from "@/db/schema";
import { getPhase, type Phase } from "./phase";

export type Member = {
  membershipId: string;
  personId: string;
  displayName: string;
  roles: string[];
  userId: string | null;
  discordId: string | null;
  avatar: string | null;
  conflictApprovedBy: string | null;
};

export type EntryWithTeam = Entry & { members: Member[] };

export type EditionWithPhase = Edition & { phase: Phase };

const withPhase = (e: Edition): EditionWithPhase => ({ ...e, phase: getPhase(e) });

/** Every edition with its current phase, newest first. */
export async function listEditions(): Promise<EditionWithPhase[]> {
  const db = await getDb();
  const rows = await db.select().from(schema.editions).orderBy(desc(schema.editions.number));
  return rows.map(withPhase);
}

/** The edition with this slug and its current phase, or null. */
export async function getEditionBySlug(slug: string): Promise<EditionWithPhase | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.editions).where(eq(schema.editions.slug, slug));
  return row ? withPhase(row) : null;
}

/** The edition with this ID and its current phase, or null. */
export async function getEditionById(id: string): Promise<EditionWithPhase | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.editions).where(eq(schema.editions.id, id));
  return row ? withPhase(row) : null;
}

/** The newest edition the public can see (anything past draft). */
export async function getCurrentEdition(): Promise<EditionWithPhase | null> {
  const all = await listEditions();
  return all.find((e) => e.phase !== "draft" && !e.isArchiveImport) ?? all.find((e) => e.phase !== "draft") ?? null;
}

/** An edition's rubric criteria in display order. */
export async function getCriteria(editionId: string) {
  const db = await getDb();
  return db
    .select()
    .from(schema.criteria)
    .where(eq(schema.criteria.editionId, editionId))
    .orderBy(asc(schema.criteria.position), asc(schema.criteria.name));
}

async function attachMembers(entries: Entry[]): Promise<EntryWithTeam[]> {
  if (entries.length === 0) return [];
  const db = await getDb();
  const rows = await db
    .select({
      membershipId: schema.entryMembers.id,
      entryId: schema.entryMembers.entryId,
      roles: schema.entryMembers.roles,
      conflictApprovedBy: schema.entryMembers.conflictApprovedBy,
      personId: schema.people.id,
      displayName: schema.people.displayName,
      userId: schema.people.userId,
      discordId: schema.users.discordId,
      avatar: schema.users.avatar,
    })
    .from(schema.entryMembers)
    .innerJoin(schema.people, eq(schema.people.id, schema.entryMembers.personId))
    .leftJoin(schema.users, eq(schema.users.id, schema.people.userId))
    .where(
      inArray(
        schema.entryMembers.entryId,
        entries.map((e) => e.id),
      ),
    )
    .orderBy(asc(schema.entryMembers.createdAt), asc(schema.entryMembers.id));

  const byEntry = new Map<string, Member[]>();
  for (const r of rows) {
    const list = byEntry.get(r.entryId) ?? [];
    list.push({
      membershipId: r.membershipId,
      personId: r.personId,
      displayName: r.displayName,
      roles: r.roles,
      userId: r.userId,
      discordId: r.discordId,
      avatar: r.avatar,
      conflictApprovedBy: r.conflictApprovedBy,
    });
    byEntry.set(r.entryId, list);
  }
  return entries.map((e) => ({ ...e, members: byEntry.get(e.id) ?? [] }));
}

/** An edition's entries with their teams, oldest first; active ones only unless includeInactive is set. */
export async function getEditionEntries(
  editionId: string,
  opts: { includeInactive?: boolean } = {},
): Promise<EntryWithTeam[]> {
  const db = await getDb();
  const where = opts.includeInactive
    ? eq(schema.entries.editionId, editionId)
    : and(eq(schema.entries.editionId, editionId), eq(schema.entries.status, "active"));
  const rows = await db.select().from(schema.entries).where(where).orderBy(asc(schema.entries.createdAt));
  return attachMembers(rows);
}

/** One entry with its team, or null. */
export async function getEntry(id: string): Promise<EntryWithTeam | null> {
  const db = await getDb();
  const [row] = await db.select().from(schema.entries).where(eq(schema.entries.id, id));
  if (!row) return null;
  return (await attachMembers([row]))[0];
}

/** The person record linked to a user account, or null. */
export async function getPersonForUser(userId: string) {
  const db = await getDb();
  const [p] = await db.select().from(schema.people).where(eq(schema.people.userId, userId));
  return p ?? null;
}

/** The entry this user is on (as captain or linked member) in an edition, if any. */
export async function getMyEntries(editionId: string, userId: string): Promise<EntryWithTeam[]> {
  const db = await getDb();
  const person = await getPersonForUser(userId);
  const memberEntryIds = person
    ? (
        await db
          .select({ entryId: schema.entryMembers.entryId })
          .from(schema.entryMembers)
          .where(eq(schema.entryMembers.personId, person.id))
      ).map((r) => r.entryId)
    : [];
  const rows = await db
    .select()
    .from(schema.entries)
    .where(
      and(
        eq(schema.entries.editionId, editionId),
        memberEntryIds.length
          ? or(eq(schema.entries.captainUserId, userId), inArray(schema.entries.id, memberEntryIds))
          : eq(schema.entries.captainUserId, userId),
      ),
    );
  return attachMembers(rows);
}

export type ResultRow = EntryWithTeam & {
  placement: number;
  overall: number | null;
  criterionScores: Record<string, number>;
};

/** An edition's published placements, with teams, and its awards. */
export async function getPublishedResults(editionId: string) {
  const db = await getDb();
  const rows = await db
    .select({ result: schema.results, entry: schema.entries })
    .from(schema.results)
    .innerJoin(schema.entries, eq(schema.entries.id, schema.results.entryId))
    .where(eq(schema.results.editionId, editionId))
    .orderBy(asc(schema.results.placement), asc(schema.entries.teamName));

  const withTeams = await attachMembers(rows.map((r) => r.entry));
  const ranked: ResultRow[] = withTeams.map((e, i) => ({
    ...e,
    placement: rows[i].result.placement,
    overall: rows[i].result.overall,
    criterionScores: rows[i].result.criterionScores,
  }));

  const awards = await db
    .select()
    .from(schema.awards)
    .where(eq(schema.awards.editionId, editionId))
    .orderBy(asc(schema.awards.label));

  return { ranked, awards };
}

export type PublicComment = { entryId: string; body: string; author: string | null };

/** Visible comments for an edition's entries (ballot comments plus imported archive comments). */
export async function getComments(entryIds: string[]): Promise<PublicComment[]> {
  if (entryIds.length === 0) return [];
  const db = await getDb();
  const [ballotRows, archiveRows] = await Promise.all([
    db
      .select({
        entryId: schema.comments.entryId,
        body: schema.comments.body,
        anonymous: schema.comments.anonymous,
        author: schema.users.displayName,
      })
      .from(schema.comments)
      .innerJoin(schema.ballots, eq(schema.ballots.id, schema.comments.ballotId))
      .innerJoin(schema.users, eq(schema.users.id, schema.ballots.voterUserId))
      .where(
        and(
          inArray(schema.comments.entryId, entryIds),
          isNull(schema.comments.hiddenBy),
          isNotNull(schema.ballots.submittedAt),
        ),
      ),
    db
      .select({
        entryId: schema.archiveComments.entryId,
        body: schema.archiveComments.body,
        author: schema.archiveComments.author,
      })
      .from(schema.archiveComments)
      .where(and(inArray(schema.archiveComments.entryId, entryIds), isNull(schema.archiveComments.hiddenBy)))
      .orderBy(asc(schema.archiveComments.position)),
  ]);
  return [
    ...ballotRows.map((r) => ({ entryId: r.entryId, body: r.body, author: r.anonymous ? null : r.author })),
    ...archiveRows,
  ];
}

/** Editions whose results are out, newest first, with their winners. */
export async function getArchive() {
  const all = (await listEditions()).filter((e) => e.phase === "results");
  const db = await getDb();
  const out = [];
  for (const e of all) {
    const winners = await db
      .select({ entry: schema.entries })
      .from(schema.results)
      .innerJoin(schema.entries, eq(schema.entries.id, schema.results.entryId))
      .where(and(eq(schema.results.editionId, e.id), eq(schema.results.placement, 1)));
    const active = await db
      .select({ id: schema.entries.id })
      .from(schema.entries)
      .where(and(eq(schema.entries.editionId, e.id), eq(schema.entries.status, "active")));
    out.push({ edition: e, winners: winners.map((w) => w.entry), entryCount: active.length });
  }
  return out;
}

export type ReelEntry = {
  id: string;
  title: string;
  teamName: string;
  youtubeId: string;
  embeddable: boolean;
  editionNumber: number;
  editionSlug: string;
  editionTheme: string;
  editionCommunity: string | null;
  placement: number | null;
  members: Member[];
};

export type EditionPosterItem = {
  id: string;
  slug: string;
  number: number;
  theme: string;
  posterUrl: string;
  posterTitle: string | null;
  posterArtist: string | null;
  posterArtistUrl: string | null;
};

/** Every public (non-draft) edition that has poster artwork, newest first. */
export async function getEditionPosters(): Promise<EditionPosterItem[]> {
  return (await listEditions())
    .filter((e): e is EditionWithPhase & { posterUrl: string } => e.phase !== "draft" && Boolean(e.posterUrl))
    .map((e) => ({
      id: e.id,
      slug: e.slug,
      number: e.number,
      theme: e.theme,
      posterUrl: e.posterUrl,
      posterTitle: e.posterTitle,
      posterArtist: e.posterArtist,
      posterArtistUrl: e.posterArtistUrl,
    }));
}

/** Active, embeddable entries from published editions (for the home page video feed), excluding an optional current edition. */
export async function getPastEntries(excludeEditionId?: string): Promise<ReelEntry[]> {
  const published = (await listEditions()).filter((e) => e.phase === "results" && e.id !== excludeEditionId);
  if (published.length === 0) return [];
  const byId = new Map(published.map((e) => [e.id, e]));
  const db = await getDb();
  const rows = await db
    .select({ entry: schema.entries, placement: schema.results.placement })
    .from(schema.entries)
    .leftJoin(schema.results, eq(schema.results.entryId, schema.entries.id))
    .where(
      and(
        inArray(schema.entries.editionId, [...byId.keys()]),
        eq(schema.entries.status, "active"),
        eq(schema.entries.embeddable, true),
      ),
    )
    .orderBy(asc(schema.entries.createdAt));

  const withTeams = await attachMembers(rows.map((r) => r.entry));
  return withTeams.map((entry, i) => {
    const edition = byId.get(entry.editionId)!;
    return {
      id: entry.id,
      title: entry.title,
      teamName: entry.teamName,
      youtubeId: entry.youtubeId,
      embeddable: entry.embeddable,
      editionNumber: edition.number,
      editionSlug: edition.slug,
      editionTheme: edition.theme,
      editionCommunity: edition.community,
      placement: rows[i].placement,
      members: entry.members,
    };
  });
}

/** A person's profile and credits on public editions, or null. */
export async function getPerson(personId: string) {
  const db = await getDb();
  const [row] = await db
    .select({ person: schema.people, user: schema.users })
    .from(schema.people)
    .leftJoin(schema.users, eq(schema.users.id, schema.people.userId))
    .where(eq(schema.people.id, personId));
  if (!row) return null;

  const credits = await db
    .select({
      roles: schema.entryMembers.roles,
      entry: schema.entries,
      edition: schema.editions,
      placement: schema.results.placement,
    })
    .from(schema.entryMembers)
    .innerJoin(schema.entries, eq(schema.entries.id, schema.entryMembers.entryId))
    .innerJoin(schema.editions, eq(schema.editions.id, schema.entries.editionId))
    .leftJoin(schema.results, eq(schema.results.entryId, schema.entries.id))
    .where(and(eq(schema.entryMembers.personId, personId), eq(schema.entries.status, "active")))
    .orderBy(desc(schema.editions.number));

  // Only show entries whose edition is public: past submissions close, or results out.
  const visible = credits.filter((c) => {
    const phase = getPhase(c.edition);
    return phase === "results" || phase === "voting" || phase === "tallying";
  });

  const entryIds = visible.map((c) => c.entry.id);
  const awards = entryIds.length
    ? await db.select().from(schema.awards).where(inArray(schema.awards.entryId, entryIds))
    : [];

  return {
    person: row.person,
    user: row.user,
    credits: visible.map((c) => ({
      ...c,
      placement: getPhase(c.edition) === "results" ? c.placement : null,
      awards: awards.filter((a) => a.entryId === c.entry.id),
    })),
  };
}
