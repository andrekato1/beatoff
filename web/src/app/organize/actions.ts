"use server";

import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { audit } from "@/lib/audit";
import { requireOrganizer, requireOwner } from "@/lib/auth";
import { getEditionById } from "@/lib/data";
import { fromInputUtc } from "@/lib/format";
import { type Deadlines, phaseAtLeast, readDeadlines, validateDates } from "@/lib/phase";
import { parseHttpsUrl, parsePosterUrl } from "@/lib/poster";
import { parseCriterionWeight, parseManualScore, weightedOverall } from "@/lib/results";
import { MEMBER_ROLES } from "@/lib/roles";
import { tallyEdition } from "@/lib/tally";
import { fetchVideoInfo, parseYouTubeId } from "@/lib/youtube";

const editionPage = (id: string, section = "") => `/organize/editions/${id}${section ? `#${section}` : ""}`;
const go = (path: string, kind: "ok" | "error", msg: string, undoId?: string): never => {
  const [base, hash] = path.split("#");
  const qs = new URLSearchParams({ [kind]: msg });
  if (undoId) qs.set("undo", undoId);
  redirect(`${base}?${qs.toString()}${hash ? `#${hash}` : ""}`);
};

function done(editionId: string, msg: string, section = "", undoId?: string): never {
  revalidatePath("/", "layout");
  return go(editionPage(editionId, section), "ok", msg, undoId);
}

/* ---------------- editions ---------------- */

const DEFAULT_CRITERIA = ["Originality", "Execution", "Use of the theme"] as const;

/** Creates an edition. Non-archive editions start with custom rubric criteria (or the default three). */
export async function createEdition(fd: FormData) {
  const user = await requireOrganizer();
  const parsed = z
    .object({
      number: z.coerce.number().int().min(1, "Edition number must be 1 or more."),
      theme: z.string().trim().min(1, "Add the theme."),
      community: z.string().trim().max(40, "Community label is 40 characters max."),
      archive: z.boolean(),
    })
    .safeParse({
      number: fd.get("number"),
      theme: fd.get("theme"),
      community: String(fd.get("community") ?? ""),
      archive: fd.get("archive") === "on",
    });
  if (!parsed.success) go("/organize", "error", parsed.error.issues[0].message);
  const { number, theme, archive } = parsed.data!;
  const community = parsed.data!.community || null;

  const initialCriteria: { name: string; description: string; weight: number }[] = [];
  if (!archive) {
    if (fd.get("customRubric") === "1") {
      const names = fd.getAll("criterionName");
      const descs = fd.getAll("criterionDescription");
      const weights = fd.getAll("criterionWeight");
      for (let i = 0; i < names.length; i++) {
        const name = String(names[i]).trim();
        if (!name) go("/organize", "error", "Give every criterion a name.");
        const w = parseCriterionWeight(weights[i] ?? null);
        if (!w.ok) go("/organize", "error", w.error);
        initialCriteria.push({
          name,
          description: String(descs[i] ?? "").trim(),
          weight: (w as { ok: true; value: number }).value,
        });
      }
    } else {
      for (const name of DEFAULT_CRITERIA) {
        initialCriteria.push({ name, description: "", weight: 1 });
      }
    }
  }

  const db = await getDb();
  const slug = `beatoff-${number}`;
  const [clash] = await db.select().from(schema.editions).where(eq(schema.editions.slug, slug));
  if (clash) go("/organize", "error", `Beatoff #${number} already exists.`);

  const [edition] = await db
    .insert(schema.editions)
    .values({ number, theme, slug, community, isArchiveImport: archive })
    .returning();
  if (!archive && initialCriteria.length > 0) {
    await db.insert(schema.criteria).values(
      initialCriteria.map((c, position) => ({
        editionId: edition.id,
        name: c.name,
        description: c.description,
        position,
        weight: c.weight,
      })),
    );
  }
  await audit(user.id, "edition.create", "edition", edition.id, null, {
    number,
    theme,
    community,
    archive,
    ...(archive ? {} : { criteria: initialCriteria }),
  });
  redirect(editionPage(edition.id));
}

/** Saves an edition's theme, description, rules, exempt roles and deadlines. */
export async function updateEdition(editionId: string, fd: FormData) {
  const user = await requireOrganizer();
  const before = await getEditionById(editionId);
  if (!before) go("/organize", "error", "That edition no longer exists.");

  const theme = String(fd.get("theme") ?? "").trim();
  if (!theme) go(editionPage(editionId, "settings"), "error", "The theme can't be empty.");
  const rawCommunity = String(fd.get("community") ?? "").trim();
  if (rawCommunity.length > 40)
    go(editionPage(editionId, "settings"), "error", "Community label is 40 characters max.");
  const community = rawCommunity || null;
  const poster = parsePosterUrl(String(fd.get("posterUrl") ?? ""));
  if (!poster.ok) go(editionPage(editionId, "settings"), "error", poster.error);
  const posterUrl = (poster as { ok: true; value: string | null }).value;
  const artistLink = parseHttpsUrl(String(fd.get("posterArtistUrl") ?? ""));
  if (!artistLink.ok) go(editionPage(editionId, "settings"), "error", artistLink.error);
  const posterArtistUrl = (artistLink as { ok: true; value: string | null }).value;
  const posterTitle = String(fd.get("posterTitle") ?? "").trim() || null;
  const posterArtist = String(fd.get("posterArtist") ?? "").trim() || null;
  const read = readDeadlines((field) => fd.get(field));
  if ("error" in read) go(editionPage(editionId, "settings"), "error", read.error);
  const { dates } = read as { dates: Deadlines };
  const bad = validateDates(dates);
  if (bad) go(editionPage(editionId, "settings"), "error", bad);

  const exemptRoles = fd
    .getAll("exemptRoles")
    .map(String)
    .filter((r) => (MEMBER_ROLES as readonly string[]).includes(r));

  const values = {
    theme,
    community,
    description: String(fd.get("description") ?? "").trim(),
    rules: String(fd.get("rules") ?? "").trim(),
    posterUrl,
    posterTitle,
    posterArtist,
    posterArtistUrl,
    exemptRoles,
    ...dates,
  };
  const db = await getDb();
  await db.update(schema.editions).set(values).where(eq(schema.editions.id, editionId));
  const b = before!;
  const undoId = await audit(
    user.id,
    "edition.update",
    "edition",
    editionId,
    {
      theme: b.theme,
      community: b.community,
      description: b.description,
      rules: b.rules,
      posterUrl: b.posterUrl,
      posterTitle: b.posterTitle,
      posterArtist: b.posterArtist,
      posterArtistUrl: b.posterArtistUrl,
      announcedAt: b.announcedAt,
      submissionsOpenAt: b.submissionsOpenAt,
      submissionsCloseAt: b.submissionsCloseAt,
      votingOpenAt: b.votingOpenAt,
      votingCloseAt: b.votingCloseAt,
      exemptRoles: b.exemptRoles,
    },
    { ...dates, theme, community, posterUrl, posterTitle, posterArtist, posterArtistUrl, exemptRoles },
  );
  done(editionId, "Edition saved.", "settings", undoId);
}

/** Deletes an edition once the owner types its name to confirm. */
export async function deleteEdition(editionId: string, fd: FormData) {
  const user = await requireOwner();
  const edition = await getEditionById(editionId);
  if (!edition) go("/organize", "error", "That edition no longer exists.");
  if (String(fd.get("confirm") ?? "").trim() !== `Beatoff #${edition!.number}`) {
    go(editionPage(editionId, "danger"), "error", `Type “Beatoff #${edition!.number}” to confirm.`);
  }
  const db = await getDb();
  await db.delete(schema.editions).where(eq(schema.editions.id, editionId));
  await audit(user.id, "edition.delete", "edition", editionId, { number: edition!.number, theme: edition!.theme });
  revalidatePath("/", "layout");
  go("/organize", "ok", `Beatoff #${edition!.number} deleted.`);
}

/* ---------------- rubric ---------------- */

async function assertRubricEditable(editionId: string) {
  const edition = await getEditionById(editionId);
  if (!edition) go("/organize", "error", "That edition no longer exists.");
  if (!edition!.isArchiveImport && phaseAtLeast(edition!.phase, "voting")) {
    go(editionPage(editionId, "rubric"), "error", "The rubric is locked once voting opens.");
  }
  return edition!;
}

/** Adds a criterion to the end of an edition's rubric. */
export async function addCriterion(editionId: string, fd: FormData) {
  const user = await requireOrganizer();
  await assertRubricEditable(editionId);
  const name = String(fd.get("name") ?? "").trim();
  if (!name) go(editionPage(editionId, "rubric"), "error", "Give the criterion a name.");
  const w = parseCriterionWeight(fd.get("weight"));
  if (!w.ok) go(editionPage(editionId, "rubric"), "error", w.error);
  const weight = (w as { ok: true; value: number }).value;
  const db = await getDb();
  const existing = await db.select().from(schema.criteria).where(eq(schema.criteria.editionId, editionId));
  const [c] = await db
    .insert(schema.criteria)
    .values({
      editionId,
      name,
      description: String(fd.get("description") ?? "").trim(),
      position: existing.length,
      weight,
    })
    .returning();
  const undoId = await audit(user.id, "criterion.add", "edition", editionId, null, { id: c.id, name, weight });
  done(editionId, `Added “${name}”.`, "rubric", undoId);
}

/** Renames a rubric criterion and updates its description and weight. */
export async function updateCriterion(editionId: string, criterionId: string, fd: FormData) {
  const user = await requireOrganizer();
  await assertRubricEditable(editionId);
  const name = String(fd.get("name") ?? "").trim();
  if (!name) go(editionPage(editionId, "rubric"), "error", "A criterion needs a name.");
  const w = parseCriterionWeight(fd.get("weight"));
  if (!w.ok) go(editionPage(editionId, "rubric"), "error", w.error);
  const weight = (w as { ok: true; value: number }).value;
  const db = await getDb();
  const [before] = await db
    .select()
    .from(schema.criteria)
    .where(and(eq(schema.criteria.id, criterionId), eq(schema.criteria.editionId, editionId)));
  await db
    .update(schema.criteria)
    .set({ name, description: String(fd.get("description") ?? "").trim(), weight })
    .where(and(eq(schema.criteria.id, criterionId), eq(schema.criteria.editionId, editionId)));
  const undoId = await audit(
    user.id,
    "criterion.update",
    "edition",
    editionId,
    before ? { id: before.id, name: before.name, description: before.description, weight: before.weight } : null,
    { id: criterionId, name, weight },
  );
  done(editionId, "Criterion saved.", "rubric", before ? undoId : undefined);
}

/** Removes a criterion from an edition's rubric. */
export async function removeCriterion(editionId: string, criterionId: string) {
  const user = await requireOrganizer();
  await assertRubricEditable(editionId);
  const db = await getDb();
  const [removed] = await db
    .delete(schema.criteria)
    .where(and(eq(schema.criteria.id, criterionId), eq(schema.criteria.editionId, editionId)))
    .returning();
  const undoId = await audit(
    user.id,
    "criterion.remove",
    "edition",
    editionId,
    removed
      ? {
          id: removed.id,
          name: removed.name,
          description: removed.description,
          position: removed.position,
          weight: removed.weight,
        }
      : { id: criterionId },
  );
  done(editionId, "Criterion removed.", "rubric", removed ? undoId : undefined);
}

/* ---------------- entries ---------------- */

/** The entry if it belongs to this edition; otherwise redirects back to the section with an error. */
async function findEntry(editionId: string, entryId: string, section = "entries") {
  const db = await getDb();
  const [entry] = await db
    .select()
    .from(schema.entries)
    .where(and(eq(schema.entries.id, entryId), eq(schema.entries.editionId, editionId)));
  if (!entry) go(editionPage(editionId, section), "error", "That entry no longer exists.");
  return entry!;
}

/** Sets an entry to active, hidden or disqualified. */
export async function setEntryStatus(editionId: string, entryId: string, fd: FormData) {
  const user = await requireOrganizer();
  const status = z.enum(["active", "hidden", "disqualified"]).safeParse(fd.get("status"));
  if (!status.success) go(editionPage(editionId, "entries"), "error", "Unknown status.");
  const db = await getDb();
  const before = await findEntry(editionId, entryId);
  await db
    .update(schema.entries)
    .set({ status: status.data!, updatedAt: new Date() })
    .where(eq(schema.entries.id, entryId));
  const undoId = await audit(
    user.id,
    "entry.status",
    "entry",
    entryId,
    { status: before.status },
    { status: status.data },
  );
  done(editionId, `“${before.title}” is now ${status.data}.`, "entries", undoId);
}

/** Replaces an entry's YouTube link and refreshes its video details. */
export async function fixEntryLink(editionId: string, entryId: string, fd: FormData) {
  const user = await requireOrganizer();
  const id = parseYouTubeId(String(fd.get("youtube") ?? ""));
  if (!id) go(editionPage(editionId, "entries"), "error", "That isn't a YouTube link.");
  const before = await findEntry(editionId, entryId);
  const info = await fetchVideoInfo(id!);
  const db = await getDb();
  await db
    .update(schema.entries)
    .set({
      youtubeId: id!,
      ytTitle: info.title,
      ytChannel: info.channel,
      ytThumbnail: info.thumbnail,
      embeddable: info.embeddable,
      updatedAt: new Date(),
    })
    .where(eq(schema.entries.id, entryId));
  const undoId = await audit(
    user.id,
    "entry.link",
    "entry",
    entryId,
    {
      youtubeId: before.youtubeId,
      ytTitle: before.ytTitle,
      ytChannel: before.ytChannel,
      ytThumbnail: before.ytThumbnail,
      embeddable: before.embeddable,
    },
    { youtubeId: id },
  );
  done(editionId, info.found ? "Link updated." : "Link updated, but YouTube can't find that video.", "entries", undoId);
}

/** Adds a credited person (existing or new name-only) to an entry, merging roles if already on it. */
export async function addEntryCredit(editionId: string, entryId: string, fd: FormData) {
  const user = await requireOrganizer();
  const entry = await findEntry(editionId, entryId, "entries");
  const back = editionPage(editionId, "entries");

  const personId = String(fd.get("personId") ?? "").trim();
  const name = String(fd.get("name") ?? "").trim();
  if (!personId && !name) go(back, "error", "Pick a person or type a new name.");
  if (personId && name) go(back, "error", "Pick an existing person or type a new name, not both.");

  const roles = Array.from(
    new Set(
      fd
        .getAll("roles")
        .flatMap((v) => String(v).split(","))
        .map((r) => r.trim().toLowerCase())
        .filter(Boolean),
    ),
  );

  const db = await getDb();
  let person: typeof schema.people.$inferSelect;
  if (personId) {
    const [found] = await db.select().from(schema.people).where(eq(schema.people.id, personId));
    if (!found) go(back, "error", "That person no longer exists.");
    person = found!;
  } else {
    const [created] = await db.insert(schema.people).values({ displayName: name }).returning();
    person = created;
  }

  const [existing] = await db
    .select()
    .from(schema.entryMembers)
    .where(and(eq(schema.entryMembers.entryId, entryId), eq(schema.entryMembers.personId, person.id)));
  if (existing) {
    const merged = Array.from(new Set([...existing.roles, ...roles]));
    await db.update(schema.entryMembers).set({ roles: merged }).where(eq(schema.entryMembers.id, existing.id));
    const undoId = await audit(
      user.id,
      "entry.credit-update",
      "entry",
      entryId,
      { membershipId: existing.id, personId: person.id, roles: existing.roles },
      { personId: person.id, displayName: person.displayName, roles: merged },
    );
    done(editionId, `Updated credit for ${person.displayName} on “${entry.title}”.`, "entries", undoId);
  }

  const [inserted] = await db
    .insert(schema.entryMembers)
    .values({ entryId, personId: person.id, roles })
    .returning({ id: schema.entryMembers.id });
  const undoId = await audit(user.id, "entry.credit-add", "entry", entryId, null, {
    membershipId: inserted.id,
    personId: person.id,
    displayName: person.displayName,
    roles,
  });
  done(editionId, `Added ${person.displayName} to “${entry.title}”.`, "entries", undoId);
}

/** Removes a person credit from an entry. */
export async function removeEntryCredit(editionId: string, entryId: string, membershipId: string) {
  const user = await requireOrganizer();
  const entry = await findEntry(editionId, entryId, "entries");
  const db = await getDb();
  const [removed] = await db
    .delete(schema.entryMembers)
    .where(and(eq(schema.entryMembers.id, membershipId), eq(schema.entryMembers.entryId, entryId)))
    .returning({
      id: schema.entryMembers.id,
      personId: schema.entryMembers.personId,
      roles: schema.entryMembers.roles,
    });
  if (!removed) go(editionPage(editionId, "entries"), "error", "That credit is no longer on this entry.");
  const undoId = await audit(user.id, "entry.credit-remove", "entry", entryId, {
    membershipId: removed!.id,
    personId: removed!.personId,
    roles: removed!.roles,
  });
  done(editionId, `Removed credit from “${entry.title}”.`, "entries", undoId);
}

/** Approves a membership that breaks the one-team rule, so it stops counting as a conflict. */
export async function approveConflict(editionId: string, membershipId: string) {
  const user = await requireOrganizer();
  const db = await getDb();
  const editionEntries = db
    .select({ id: schema.entries.id })
    .from(schema.entries)
    .where(eq(schema.entries.editionId, editionId));
  const [approved] = await db
    .update(schema.entryMembers)
    .set({ conflictApprovedBy: user.id })
    .where(and(eq(schema.entryMembers.id, membershipId), inArray(schema.entryMembers.entryId, editionEntries)))
    .returning({ id: schema.entryMembers.id });
  if (!approved)
    go(editionPage(editionId, "conflicts"), "error", "That person is no longer on a team in this edition.");
  await audit(user.id, "member.approve-exception", "membership", membershipId);
  done(editionId, "Exception approved.", "conflicts");
}

/** Archive editions: an organizer types in a past entry, its team and its placement. */
export async function addArchiveEntry(editionId: string, fd: FormData) {
  const user = await requireOrganizer();
  const edition = await getEditionById(editionId);
  if (!edition?.isArchiveImport) go(editionPage(editionId), "error", "Only archive editions take typed-in entries.");
  const back = editionPage(editionId, "entries");

  const youtubeId = parseYouTubeId(String(fd.get("youtube") ?? ""));
  if (!youtubeId) go(back, "error", "Add the entry's YouTube link.");
  const teamName = String(fd.get("teamName") ?? "").trim();
  const title = String(fd.get("title") ?? "").trim();
  if (!teamName || !title) go(back, "error", "Add the team name and song title.");
  const placementRaw = String(fd.get("placement") ?? "").trim();
  const placement = placementRaw ? Number(placementRaw) : null;
  if (placement !== null && (!Number.isInteger(placement) || placement < 1))
    go(back, "error", "Placement must be 1 or more.");

  // One member per line: "Name: guitar, vocals"
  const lines = String(fd.get("members") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const info = await fetchVideoInfo(youtubeId!);
  const db = await getDb();
  const [entry] = await db
    .insert(schema.entries)
    .values({
      editionId,
      teamName,
      title,
      description: String(fd.get("description") ?? "").trim(),
      youtubeId: youtubeId!,
      ytTitle: info.title,
      ytChannel: info.channel,
      ytThumbnail: info.thumbnail,
      embeddable: info.embeddable,
    })
    .returning();

  for (const line of lines) {
    const [rawName, rawRoles = ""] = line.split(":");
    const name = rawName.trim();
    if (!name) continue;
    const roles = rawRoles
      .split(",")
      .map((r) => r.trim().toLowerCase())
      .filter(Boolean);
    const [person] = await db.insert(schema.people).values({ displayName: name }).returning();
    await db.insert(schema.entryMembers).values({ entryId: entry.id, personId: person.id, roles });
  }

  if (placement !== null) {
    await db.insert(schema.results).values({ editionId, entryId: entry.id, placement, source: "manual" });
  }
  await audit(user.id, "archive.add-entry", "entry", entry.id, null, { teamName, title, placement });
  done(editionId, `Added “${title}”. Link the credits to Discord accounts under People.`, "entries");
}

/** Sets an entry's typed-in placement and optional scores, or clears the result when left empty. */
export async function setManualPlacement(editionId: string, entryId: string, fd: FormData) {
  const user = await requireOrganizer();
  await findEntry(editionId, entryId, "results");
  const back = editionPage(editionId, "results");
  const raw = String(fd.get("placement") ?? "").trim();
  const db = await getDb();
  const editionCriteria = await db.select().from(schema.criteria).where(eq(schema.criteria.editionId, editionId));

  const overallParsed = parseManualScore(fd.get("overall"));
  if (!overallParsed.ok) go(back, "error", overallParsed.error);
  const typedOverall = (overallParsed as { ok: true; value: number | null }).value;

  const criterionScores: Record<string, number> = {};
  for (const c of editionCriteria) {
    const parsed = parseManualScore(fd.get(`score_${c.id}`));
    if (!parsed.ok) go(back, "error", parsed.error);
    const value = (parsed as { ok: true; value: number | null }).value;
    if (value !== null) criterionScores[c.id] = value;
  }

  const [before] = await db
    .select()
    .from(schema.results)
    .where(and(eq(schema.results.editionId, editionId), eq(schema.results.entryId, entryId)));
  const beforeSnap = before
    ? {
        placement: before.placement,
        overall: before.overall,
        criterionScores: before.criterionScores,
        source: before.source,
      }
    : null;

  let undoId: string;
  if (!raw) {
    if (typedOverall !== null || Object.keys(criterionScores).length > 0) {
      go(back, "error", "Add a placement to save scores.");
    }
    await db
      .delete(schema.results)
      .where(and(eq(schema.results.editionId, editionId), eq(schema.results.entryId, entryId)));
    undoId = await audit(user.id, "archive.placement", "entry", entryId, beforeSnap, {
      placement: null,
      overall: null,
      criterionScores: {},
    });
  } else {
    const placement = Number(raw);
    if (!Number.isInteger(placement) || placement < 1) go(back, "error", "Placement must be 1 or more.");
    const overall = typedOverall ?? weightedOverall(editionCriteria, criterionScores);
    await db
      .insert(schema.results)
      .values({ editionId, entryId, placement, overall, criterionScores, source: "manual" })
      .onConflictDoUpdate({
        target: [schema.results.editionId, schema.results.entryId],
        set: { placement, overall, criterionScores, source: "manual" },
      });
    undoId = await audit(user.id, "archive.placement", "entry", entryId, beforeSnap, {
      placement,
      overall,
      criterionScores,
    });
  }
  done(editionId, "Results saved.", "results", undoId);
}

/** Adds a typed-in award (with optional category and score) to an entry. */
export async function addManualAward(editionId: string, fd: FormData) {
  const user = await requireOrganizer();
  const back = editionPage(editionId, "results");
  const label = String(fd.get("label") ?? "").trim();
  const entryId = String(fd.get("entryId") ?? "");
  if (!label || !entryId) go(back, "error", "Pick an entry and name the award.");
  const scoreParsed = parseManualScore(fd.get("score"));
  if (!scoreParsed.ok) go(back, "error", scoreParsed.error);
  const score = (scoreParsed as { ok: true; value: number | null }).value;
  await findEntry(editionId, entryId, "results");

  const rawCriterionId = String(fd.get("criterionId") ?? "").trim();
  const db = await getDb();
  if (rawCriterionId) {
    const [criterion] = await db
      .select({ id: schema.criteria.id })
      .from(schema.criteria)
      .where(and(eq(schema.criteria.id, rawCriterionId), eq(schema.criteria.editionId, editionId)));
    if (!criterion) go(back, "error", "That criterion no longer exists.");
  }
  const criterionId = rawCriterionId || null;

  const [award] = await db
    .insert(schema.awards)
    .values({ editionId, entryId, label, criterionId, score })
    .returning({ id: schema.awards.id });
  const undoId = await audit(user.id, "archive.award", "edition", editionId, null, {
    id: award.id,
    label,
    entryId,
    criterionId,
    score,
  });
  done(editionId, `Added “${label}”.`, "results", undoId);
}

/** Removes an award from an edition. */
export async function removeAward(editionId: string, awardId: string) {
  const user = await requireOrganizer();
  const db = await getDb();
  const [removed] = await db
    .delete(schema.awards)
    .where(and(eq(schema.awards.id, awardId), eq(schema.awards.editionId, editionId)))
    .returning();
  const undoId = await audit(
    user.id,
    "award.remove",
    "edition",
    editionId,
    removed
      ? {
          id: removed.id,
          entryId: removed.entryId,
          label: removed.label,
          criterionId: removed.criterionId,
          score: removed.score,
        }
      : { awardId },
  );
  done(editionId, "Award removed.", "results", removed ? undoId : undefined);
}

/* ---------------- results ---------------- */

/**
 * Freezes the computed results as a snapshot and makes them public. Archive
 * editions publish their typed-in placements as they are.
 */
export async function publishResults(editionId: string, fd: FormData) {
  const user = await requireOrganizer();
  const edition = await getEditionById(editionId);
  if (!edition) go("/organize", "error", "That edition no longer exists.");
  const db = await getDb();
  const back = editionPage(editionId, "results");

  if (edition!.isArchiveImport) {
    const typed = fromInputUtc(fd.get("publishedAt"));
    if (typed === "invalid") {
      go(back, "error", "Pick a real date and time for the original results date, or leave it empty.");
    }
    const when = typed instanceof Date ? typed : new Date();
    await db.update(schema.editions).set({ resultsPublishedAt: when }).where(eq(schema.editions.id, editionId));
    await audit(user.id, "results.publish", "edition", editionId, null, { archive: true, at: when });
    done(editionId, "Archive edition published.", "results");
  }

  if (edition!.phase !== "tallying") go(back, "error", "Results can be published once voting has closed.");
  const { ranked, awards, voterCount } = await tallyEdition(editionId);
  if (ranked.length === 0) go(back, "error", "There are no active entries to rank.");

  await db.delete(schema.results).where(eq(schema.results.editionId, editionId));
  await db.delete(schema.awards).where(eq(schema.awards.editionId, editionId));
  await db.insert(schema.results).values(
    ranked.map((r) => ({
      editionId,
      entryId: r.id,
      placement: r.placement,
      overall: r.overall,
      criterionScores: r.criterionScores,
      source: "computed" as const,
    })),
  );
  if (awards.length) {
    await db.insert(schema.awards).values(
      awards.map((a) => ({
        editionId,
        entryId: a.entryId,
        criterionId: a.criterionId,
        label: a.label,
        score: a.score,
      })),
    );
  }
  await db.update(schema.editions).set({ resultsPublishedAt: new Date() }).where(eq(schema.editions.id, editionId));
  await audit(user.id, "results.publish", "edition", editionId, null, {
    voters: voterCount,
    winner: ranked.filter((r) => r.placement === 1).map((r) => r.teamName),
  });
  revalidatePath("/", "layout");
  redirect(`/editions/${edition!.slug}/results`);
}

/** Hides an edition's published results again. */
export async function unpublishResults(editionId: string) {
  const user = await requireOrganizer();
  const db = await getDb();
  await db.update(schema.editions).set({ resultsPublishedAt: null }).where(eq(schema.editions.id, editionId));
  await audit(user.id, "results.unpublish", "edition", editionId);
  done(editionId, "Results are hidden again. Publishing recomputes them.", "results");
}

/** Hides a voter's comment from the public results, or shows it again. */
export async function setCommentHidden(editionId: string, ballotId: string, entryId: string, hide: boolean) {
  const user = await requireOrganizer();
  await findEntry(editionId, entryId, "comments");
  const db = await getDb();
  const [before] = await db
    .select({ hiddenBy: schema.comments.hiddenBy })
    .from(schema.comments)
    .where(and(eq(schema.comments.ballotId, ballotId), eq(schema.comments.entryId, entryId)));
  if (!before) go(editionPage(editionId, "comments"), "error", "That comment no longer exists.");
  await db
    .update(schema.comments)
    .set({ hiddenBy: hide ? user.id : null })
    .where(and(eq(schema.comments.ballotId, ballotId), eq(schema.comments.entryId, entryId)));
  const undoId = await audit(
    user.id,
    hide ? "comment.hide" : "comment.show",
    "comment",
    `${ballotId}:${entryId}`,
    { hiddenBy: before!.hiddenBy },
    { hiddenBy: hide ? user.id : null },
  );
  done(editionId, hide ? "Comment hidden." : "Comment visible again.", "comments", undoId);
}

/** Reverses a recent organizer change on this edition using its audit log snapshot. */
export async function undoOrganizerAction(editionId: string, auditId: string) {
  const user = await requireOrganizer();
  const db = await getDb();
  const [row] = await db.select().from(schema.auditLog).where(eq(schema.auditLog.id, auditId));
  if (!row) go(editionPage(editionId), "error", "That change can no longer be undone.");

  const [already] = await db
    .select({ id: schema.auditLog.id })
    .from(schema.auditLog)
    .where(and(eq(schema.auditLog.action, "action.undo"), eq(schema.auditLog.targetId, auditId)));
  if (already) go(editionPage(editionId), "error", "That change has already been undone.");

  const refuse = (): never => go(editionPage(editionId), "error", "That change can no longer be undone.");
  const toDate = (v: string | null) => (v ? new Date(v) : null);
  let section = "";

  switch (row!.action) {
    case "edition.update": {
      if (row!.targetId !== editionId) refuse();
      const b = row!.before as {
        theme: string;
        community: string | null;
        description: string;
        rules: string;
        posterUrl: string | null;
        posterTitle: string | null;
        posterArtist: string | null;
        posterArtistUrl: string | null;
        announcedAt: string | null;
        submissionsOpenAt: string | null;
        submissionsCloseAt: string | null;
        votingOpenAt: string | null;
        votingCloseAt: string | null;
        exemptRoles: string[];
      };
      await db
        .update(schema.editions)
        .set({
          theme: b.theme,
          community: b.community,
          description: b.description,
          rules: b.rules,
          posterUrl: b.posterUrl,
          posterTitle: b.posterTitle,
          posterArtist: b.posterArtist,
          posterArtistUrl: b.posterArtistUrl,
          announcedAt: toDate(b.announcedAt),
          submissionsOpenAt: toDate(b.submissionsOpenAt),
          submissionsCloseAt: toDate(b.submissionsCloseAt),
          votingOpenAt: toDate(b.votingOpenAt),
          votingCloseAt: toDate(b.votingCloseAt),
          exemptRoles: b.exemptRoles,
        })
        .where(eq(schema.editions.id, editionId));
      section = "settings";
      break;
    }
    case "criterion.add": {
      if (row!.targetId !== editionId) refuse();
      await assertRubricEditable(editionId);
      const a = row!.after as { id: string };
      await db
        .delete(schema.criteria)
        .where(and(eq(schema.criteria.id, a.id), eq(schema.criteria.editionId, editionId)));
      section = "rubric";
      break;
    }
    case "criterion.update": {
      if (row!.targetId !== editionId) refuse();
      await assertRubricEditable(editionId);
      const b = row!.before as { id: string; name: string; description: string; weight: number };
      await db
        .update(schema.criteria)
        .set({ name: b.name, description: b.description, weight: b.weight })
        .where(and(eq(schema.criteria.id, b.id), eq(schema.criteria.editionId, editionId)));
      section = "rubric";
      break;
    }
    case "criterion.remove": {
      if (row!.targetId !== editionId) refuse();
      await assertRubricEditable(editionId);
      const b = row!.before as { id: string; name: string; description: string; position: number; weight: number };
      await db
        .insert(schema.criteria)
        .values({
          id: b.id,
          editionId,
          name: b.name,
          description: b.description,
          position: b.position,
          weight: b.weight,
        })
        .onConflictDoNothing();
      section = "rubric";
      break;
    }
    case "entry.status": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "entries");
      const b = row!.before as { status: "active" | "hidden" | "disqualified" };
      await db
        .update(schema.entries)
        .set({ status: b.status, updatedAt: new Date() })
        .where(eq(schema.entries.id, entryId));
      section = "entries";
      break;
    }
    case "entry.link": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "entries");
      const b = row!.before as {
        youtubeId: string;
        ytTitle: string | null;
        ytChannel: string | null;
        ytThumbnail: string | null;
        embeddable: boolean;
      };
      await db
        .update(schema.entries)
        .set({
          youtubeId: b.youtubeId,
          ytTitle: b.ytTitle,
          ytChannel: b.ytChannel,
          ytThumbnail: b.ytThumbnail,
          embeddable: b.embeddable,
          updatedAt: new Date(),
        })
        .where(eq(schema.entries.id, entryId));
      section = "entries";
      break;
    }
    case "entry.credit-add": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "entries");
      const a = row!.after as { membershipId: string };
      await db
        .delete(schema.entryMembers)
        .where(and(eq(schema.entryMembers.id, a.membershipId), eq(schema.entryMembers.entryId, entryId)));
      section = "entries";
      break;
    }
    case "entry.credit-update": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "entries");
      const b = row!.before as { membershipId: string; roles: string[] };
      await db
        .update(schema.entryMembers)
        .set({ roles: b.roles })
        .where(and(eq(schema.entryMembers.id, b.membershipId), eq(schema.entryMembers.entryId, entryId)));
      section = "entries";
      break;
    }
    case "entry.credit-remove": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "entries");
      const b = row!.before as { membershipId: string; personId: string; roles: string[] };
      await db
        .insert(schema.entryMembers)
        .values({ id: b.membershipId, entryId, personId: b.personId, roles: b.roles })
        .onConflictDoNothing();
      section = "entries";
      break;
    }
    case "archive.placement": {
      const entryId = row!.targetId!;
      await findEntry(editionId, entryId, "results");
      if (row!.before === null) {
        await db
          .delete(schema.results)
          .where(and(eq(schema.results.editionId, editionId), eq(schema.results.entryId, entryId)));
      } else {
        const b = row!.before as {
          placement: number;
          overall: number | null;
          criterionScores: Record<string, number>;
          source: "computed" | "manual";
        };
        await db
          .insert(schema.results)
          .values({
            editionId,
            entryId,
            placement: b.placement,
            overall: b.overall,
            criterionScores: b.criterionScores,
            source: b.source,
          })
          .onConflictDoUpdate({
            target: [schema.results.editionId, schema.results.entryId],
            set: {
              placement: b.placement,
              overall: b.overall,
              criterionScores: b.criterionScores,
              source: b.source,
            },
          });
      }
      section = "results";
      break;
    }
    case "archive.award": {
      if (row!.targetId !== editionId) refuse();
      const a = row!.after as { id: string };
      await db.delete(schema.awards).where(and(eq(schema.awards.id, a.id), eq(schema.awards.editionId, editionId)));
      section = "results";
      break;
    }
    case "award.remove": {
      if (row!.targetId !== editionId) refuse();
      const b = row!.before as {
        id: string;
        entryId: string;
        label: string;
        criterionId: string | null;
        score: number | null;
      };
      await db
        .insert(schema.awards)
        .values({
          id: b.id,
          editionId,
          entryId: b.entryId,
          label: b.label,
          criterionId: b.criterionId,
          score: b.score,
        })
        .onConflictDoNothing();
      section = "results";
      break;
    }
    case "comment.hide":
    case "comment.show": {
      const [ballotId, entryId] = row!.targetId!.split(":");
      await findEntry(editionId, entryId, "comments");
      const b = row!.before as { hiddenBy: string | null };
      await db
        .update(schema.comments)
        .set({ hiddenBy: b.hiddenBy })
        .where(and(eq(schema.comments.ballotId, ballotId), eq(schema.comments.entryId, entryId)));
      section = "comments";
      break;
    }
    default:
      refuse();
  }

  await audit(user.id, "action.undo", "audit", auditId, row!.after, row!.before);
  done(editionId, "Change undone.", section);
}

/* ---------------- people ---------------- */

/**
 * Merges one person credit into another: every team credit moves over (roles are
 * combined where both were on the same team) and the merged credit is removed.
 * Used to link a name-only credit to someone's Discord account.
 */
export async function mergePeople(fd: FormData) {
  const user = await requireOrganizer();
  const fromId = String(fd.get("from") ?? "");
  const intoId = String(fd.get("into") ?? "");
  if (!fromId || !intoId || fromId === intoId) go("/organize/people", "error", "Pick two different people.");

  const db = await getDb();
  const [from] = await db.select().from(schema.people).where(eq(schema.people.id, fromId));
  const [into] = await db.select().from(schema.people).where(eq(schema.people.id, intoId));
  if (!from || !into) go("/organize/people", "error", "One of those people no longer exists.");
  if (from!.userId && into!.userId)
    go("/organize/people", "error", "Both are linked to Discord accounts, so they're different people.");

  const fromMemberships = await db.select().from(schema.entryMembers).where(eq(schema.entryMembers.personId, fromId));
  const intoMemberships = await db.select().from(schema.entryMembers).where(eq(schema.entryMembers.personId, intoId));
  const intoByEntry = new Map(intoMemberships.map((m) => [m.entryId, m]));

  for (const m of fromMemberships) {
    const clash = intoByEntry.get(m.entryId);
    if (clash) {
      const roles = Array.from(new Set([...clash.roles, ...m.roles]));
      await db.update(schema.entryMembers).set({ roles }).where(eq(schema.entryMembers.id, clash.id));
      await db.delete(schema.entryMembers).where(eq(schema.entryMembers.id, m.id));
    } else {
      await db.update(schema.entryMembers).set({ personId: intoId }).where(eq(schema.entryMembers.id, m.id));
    }
  }
  // Keep the Discord link if only the merged credit had one.
  if (from!.userId && !into!.userId) {
    await db.update(schema.people).set({ userId: null }).where(eq(schema.people.id, fromId));
    await db.update(schema.people).set({ userId: from!.userId }).where(eq(schema.people.id, intoId));
  }
  await db.delete(schema.people).where(eq(schema.people.id, fromId));
  await audit(user.id, "people.merge", "person", intoId, { from: from!.displayName }, { into: into!.displayName });
  revalidatePath("/", "layout");
  go("/organize/people", "ok", `Merged “${from!.displayName}” into “${into!.displayName}”.`);
}

/** Changes the display name of a credited person. */
export async function renamePerson(personId: string, fd: FormData) {
  const user = await requireOrganizer();
  const name = String(fd.get("name") ?? "").trim();
  if (!name) go("/organize/people", "error", "A name can't be empty.");
  const db = await getDb();
  const [before] = await db.select().from(schema.people).where(eq(schema.people.id, personId));
  if (!before) go("/organize/people", "error", "That person no longer exists.");
  await db.update(schema.people).set({ displayName: name }).where(eq(schema.people.id, personId));
  await audit(user.id, "people.rename", "person", personId, { name: before!.displayName }, { name });
  go("/organize/people", "ok", "Name saved.");
}

/* ---------------- organizers ---------------- */

/** Makes an account an organizer or a member. Owner accounts, the caller's own included, can't be changed here. */
export async function setSiteRole(userId: string, fd: FormData) {
  const owner = await requireOwner();
  const role = z.enum(["organizer", "member"]).safeParse(fd.get("role"));
  if (!role.success) go("/organize/team", "error", "Unknown role.");
  if (userId === owner.id) go("/organize/team", "error", "You can't change your own role.");
  const db = await getDb();
  const [before] = await db.select().from(schema.users).where(eq(schema.users.id, userId));
  if (!before) go("/organize/team", "error", "That account no longer exists.");
  if (before!.siteRole === "owner") go("/organize/team", "error", "Owners are set in OWNER_DISCORD_IDS.");
  await db.update(schema.users).set({ siteRole: role.data! }).where(eq(schema.users.id, userId));
  await audit(owner.id, "user.role", "user", userId, { role: before!.siteRole }, { role: role.data });
  go(
    "/organize/team",
    "ok",
    `${before!.displayName} is now ${role.data === "organizer" ? "an organizer" : "a member"}.`,
  );
}
