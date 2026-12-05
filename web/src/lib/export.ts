import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCriteria, getEditionById, getEditionEntries, listEditions } from "./data";
import { getPhase, PHASE_LABEL } from "./phase";
import { formatWeight, hasCustomWeights } from "./results";
import { watchUrl } from "./youtube";

export type ExportDataset = "editions" | "entries" | "comments" | "people" | "edition";

type CsvCell = string | number | boolean | null | undefined;

const iso = (d: Date | null) => (d ? d.toISOString() : "");

function csvCell(v: CsvCell): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Formats headers and rows as UTF-8 BOM RFC-4180 CSV so Excel and Google Sheets open Unicode cleanly. */
export function toCsv(headers: string[], rows: CsvCell[][]): string {
  const lines = [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

/** Builds a spreadsheet CSV download for an organizer dataset, never exposing scores while voting is open. */
export async function exportDataset(
  dataset: ExportDataset,
  editionId?: string,
): Promise<{ filename: string; csv: string } | null> {
  const db = await getDb();

  if (dataset === "editions") {
    const [editions, criteria, entries] = await Promise.all([
      listEditions(),
      db.select().from(schema.criteria).orderBy(asc(schema.criteria.position)),
      db.select({ editionId: schema.entries.editionId }).from(schema.entries),
    ]);
    const criteriaByEd = new Map<string, typeof criteria>();
    for (const c of criteria) {
      const list = criteriaByEd.get(c.editionId) ?? [];
      list.push(c);
      criteriaByEd.set(c.editionId, list);
    }
    const entryCounts = new Map<string, number>();
    for (const e of entries) entryCounts.set(e.editionId, (entryCounts.get(e.editionId) ?? 0) + 1);

    const rows = editions.map((ed) => {
      const crit = criteriaByEd.get(ed.id) ?? [];
      const critSummary = crit
        .map((c) => (c.weight !== 1 ? `${c.name} (${formatWeight(c.weight)})` : c.name))
        .join("; ");
      return [
        ed.number,
        ed.slug,
        ed.theme,
        ed.community ?? "",
        PHASE_LABEL[ed.phase],
        ed.isArchiveImport ? "Yes" : "No",
        entryCounts.get(ed.id) ?? 0,
        critSummary,
        iso(ed.announcedAt),
        iso(ed.submissionsOpenAt),
        iso(ed.submissionsCloseAt),
        iso(ed.votingOpenAt),
        iso(ed.votingCloseAt),
        iso(ed.resultsPublishedAt),
        ed.posterUrl ?? "",
        ed.posterTitle ?? "",
        ed.posterArtist ?? "",
        ed.posterArtistUrl ?? "",
      ];
    });
    return {
      filename: "beatoff-editions.csv",
      csv: toCsv(
        [
          "Edition",
          "Slug",
          "Theme",
          "Community",
          "Status",
          "Archive Import",
          "Entries",
          "Criteria",
          "Announced (UTC)",
          "Submissions Open (UTC)",
          "Submissions Close (UTC)",
          "Voting Open (UTC)",
          "Voting Close (UTC)",
          "Results Published (UTC)",
          "Poster URL",
          "Poster Title",
          "Poster Artist",
          "Poster Artist URL",
        ],
        rows,
      ),
    };
  }

  if (dataset === "entries") {
    const [editions, allEntries, memberRows, resultRows, awardRows] = await Promise.all([
      listEditions(),
      db.select().from(schema.entries).orderBy(asc(schema.entries.createdAt)),
      db
        .select({
          entryId: schema.entryMembers.entryId,
          displayName: schema.people.displayName,
        })
        .from(schema.entryMembers)
        .innerJoin(schema.people, eq(schema.people.id, schema.entryMembers.personId))
        .orderBy(asc(schema.entryMembers.createdAt)),
      db.select().from(schema.results),
      db.select().from(schema.awards),
    ]);
    const edById = new Map(editions.map((e) => [e.id, e]));
    const membersByEntry = new Map<string, string[]>();
    for (const m of memberRows) {
      const list = membersByEntry.get(m.entryId) ?? [];
      list.push(m.displayName);
      membersByEntry.set(m.entryId, list);
    }
    const resultByEntry = new Map(resultRows.map((r) => [r.entryId, r]));
    const awardsByEntry = new Map<string, string[]>();
    for (const a of awardRows) {
      const list = awardsByEntry.get(a.entryId) ?? [];
      list.push(a.label);
      awardsByEntry.set(a.entryId, list);
    }

    const sorted = [...allEntries].sort((a, b) => {
      const edDiff = edById.get(b.editionId)!.number - edById.get(a.editionId)!.number;
      if (edDiff !== 0) return edDiff;
      const pa = resultByEntry.get(a.id)?.placement ?? 999;
      const pb = resultByEntry.get(b.id)?.placement ?? 999;
      return pa - pb;
    });

    const rows = sorted.map((entry) => {
      const ed = edById.get(entry.editionId)!;
      const showScores = ed.phase === "results";
      const res = showScores ? resultByEntry.get(entry.id) : undefined;
      return [
        `Beatoff #${ed.number}`,
        ed.theme,
        entry.status,
        res?.placement ?? "",
        res?.overall ?? "",
        entry.title,
        entry.teamName,
        (membersByEntry.get(entry.id) ?? []).join(", "),
        watchUrl(entry.youtubeId),
        entry.ytChannel ?? "",
        entry.embeddable ? "Yes" : "No",
        showScores ? (awardsByEntry.get(entry.id) ?? []).join("; ") : "",
        entry.description,
        entry.notes,
      ];
    });

    return {
      filename: "beatoff-entries.csv",
      csv: toCsv(
        [
          "Edition",
          "Theme",
          "Status",
          "Placement",
          "Overall",
          "Title",
          "Team",
          "Members",
          "YouTube URL",
          "YouTube Channel",
          "Embeddable",
          "Awards",
          "Description",
          "Notes",
        ],
        rows,
      ),
    };
  }

  if (dataset === "comments") {
    const [editions, entries, ballotComments, archiveRows] = await Promise.all([
      listEditions(),
      db.select().from(schema.entries),
      db
        .select({
          entryId: schema.comments.entryId,
          body: schema.comments.body,
          anonymous: schema.comments.anonymous,
          hiddenBy: schema.comments.hiddenBy,
          author: schema.users.displayName,
        })
        .from(schema.comments)
        .innerJoin(schema.ballots, eq(schema.ballots.id, schema.comments.ballotId))
        .innerJoin(schema.users, eq(schema.users.id, schema.ballots.voterUserId)),
      db.select().from(schema.archiveComments).orderBy(asc(schema.archiveComments.position)),
    ]);
    const edById = new Map(editions.map((e) => [e.id, e]));
    const entryById = new Map(entries.map((e) => [e.id, e]));

    const rows: CsvCell[][] = [];
    for (const c of ballotComments) {
      const entry = entryById.get(c.entryId)!;
      const ed = edById.get(entry.editionId)!;
      // Never leak mid-vote feedback while voting is still open.
      if (ed.phase === "voting") continue;
      rows.push([
        `Beatoff #${ed.number}`,
        entry.title,
        entry.teamName,
        "ballot",
        c.anonymous ? "Anonymous" : c.author,
        c.hiddenBy ? "Yes" : "No",
        c.body,
      ]);
    }
    for (const c of archiveRows) {
      const entry = entryById.get(c.entryId)!;
      const ed = edById.get(entry.editionId)!;
      rows.push([
        `Beatoff #${ed.number}`,
        entry.title,
        entry.teamName,
        "archive",
        c.author ?? "Anonymous",
        c.hiddenBy ? "Yes" : "No",
        c.body,
      ]);
    }

    return {
      filename: "beatoff-comments.csv",
      csv: toCsv(["Edition", "Entry", "Team", "Source", "Author", "Hidden", "Comment"], rows),
    };
  }

  if (dataset === "people") {
    const [peopleRows, credits] = await Promise.all([
      db
        .select({
          id: schema.people.id,
          displayName: schema.people.displayName,
          userId: schema.people.userId,
          username: schema.users.username,
        })
        .from(schema.people)
        .leftJoin(schema.users, eq(schema.users.id, schema.people.userId))
        .orderBy(asc(schema.people.displayName)),
      db
        .select({
          personId: schema.entryMembers.personId,
          editionNumber: schema.editions.number,
          placement: schema.results.placement,
          editions: schema.editions,
        })
        .from(schema.entryMembers)
        .innerJoin(schema.entries, eq(schema.entries.id, schema.entryMembers.entryId))
        .innerJoin(schema.editions, eq(schema.editions.id, schema.entries.editionId))
        .leftJoin(schema.results, eq(schema.results.entryId, schema.entries.id))
        .orderBy(desc(schema.editions.number)),
    ]);

    const byPerson = new Map<string, { count: number; wins: number; editions: Set<number> }>();
    for (const c of credits) {
      const acc = byPerson.get(c.personId) ?? { count: 0, wins: 0, editions: new Set<number>() };
      acc.count += 1;
      if (getPhase(c.editions) === "results" && c.placement === 1) acc.wins += 1;
      acc.editions.add(c.editionNumber);
      byPerson.set(c.personId, acc);
    }

    const rows = peopleRows.map((p) => {
      const stats = byPerson.get(p.id);
      return [
        p.displayName,
        p.userId ? "Yes" : "No",
        p.username ?? "",
        stats?.count ?? 0,
        stats?.wins ?? 0,
        stats ? [...stats.editions].map((n) => `#${n}`).join(", ") : "",
      ];
    });
    return {
      filename: "beatoff-people.csv",
      csv: toCsv(["Display Name", "Discord Linked", "Discord Username", "Credits", "Wins", "Editions"], rows),
    };
  }

  // Per-edition full scoreboard spreadsheet.
  if (!editionId) return null;
  const edition = await getEditionById(editionId);
  if (!edition) return null;

  const [entries, criteria, resultRows, awardRows] = await Promise.all([
    getEditionEntries(edition.id, { includeInactive: true }),
    getCriteria(edition.id),
    db.select().from(schema.results).where(eq(schema.results.editionId, edition.id)),
    db.select().from(schema.awards).where(eq(schema.awards.editionId, edition.id)),
  ]);

  const hideScores = edition.phase === "voting";
  const resultByEntry = new Map(resultRows.map((r) => [r.entryId, r]));
  const awardsByEntry = new Map<string, string[]>();
  for (const a of awardRows) {
    const list = awardsByEntry.get(a.entryId) ?? [];
    list.push(a.label);
    awardsByEntry.set(a.entryId, list);
  }
  const weighted = hasCustomWeights(criteria);
  const sorted = [...entries].sort(
    (a, b) => (resultByEntry.get(a.id)?.placement ?? 999) - (resultByEntry.get(b.id)?.placement ?? 999),
  );

  const headers = hideScores
    ? ["Title", "Team", "Members", "Status", "YouTube URL", "Channel", "Description", "Notes"]
    : [
        "Placement",
        "Title",
        "Team",
        "Members",
        "Status",
        ...criteria.map((c) => (weighted ? `${c.name} (${formatWeight(c.weight)})` : c.name)),
        "Overall",
        "Awards",
        "YouTube URL",
        "Channel",
        "Notes",
      ];

  const rows = sorted.map((e) => {
    const members = e.members.map((m) => m.displayName).join(", ");
    if (hideScores) {
      return [e.title, e.teamName, members, e.status, watchUrl(e.youtubeId), e.ytChannel ?? "", e.description, e.notes];
    }
    const res = resultByEntry.get(e.id);
    return [
      res?.placement ?? "",
      e.title,
      e.teamName,
      members,
      e.status,
      ...criteria.map((c) => res?.criterionScores[c.id] ?? ""),
      res?.overall ?? "",
      (awardsByEntry.get(e.id) ?? []).join("; "),
      watchUrl(e.youtubeId),
      e.ytChannel ?? "",
      e.notes,
    ];
  });

  return {
    filename: `${edition.slug}-data.csv`,
    csv: toCsv(headers, rows),
  };
}
