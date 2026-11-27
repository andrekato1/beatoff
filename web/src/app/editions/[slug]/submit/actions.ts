"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { randomToken, requireUser } from "@/lib/auth";
import { getEditionBySlug } from "@/lib/data";
import { ensurePerson, loadEditableEntry } from "@/lib/entry-access";
import { MEMBER_ROLES } from "@/lib/roles";
import { fetchVideoInfo, parseYouTubeId } from "@/lib/youtube";

const back = (slug: string) => `/editions/${slug}/submit`;
const fail = (slug: string, msg: string, entryId?: string): never =>
  redirect(`${back(slug)}?${entryId ? `entry=${entryId}&` : ""}error=${encodeURIComponent(msg)}`);

const roleList = (fd: FormData, key = "roles") =>
  fd
    .getAll(key)
    .map(String)
    .filter((r): r is (typeof MEMBER_ROLES)[number] => (MEMBER_ROLES as readonly string[]).includes(r));

const EntryFields = z.object({
  youtube: z.string().trim().min(1, "Add the YouTube link."),
  teamName: z.string().trim().min(1, "Give your team a name.").max(80),
  title: z.string().trim().min(1, "Add the song title.").max(120),
  description: z.string().trim().min(1, "Add a short description.").max(2000),
  notes: z.string().trim().max(4000).default(""),
});

function readEntry(fd: FormData) {
  return EntryFields.safeParse({
    youtube: fd.get("youtube"),
    teamName: fd.get("teamName"),
    title: fd.get("title"),
    description: fd.get("description"),
    notes: fd.get("notes") ?? "",
  });
}

async function videoFields(url: string, slug: string, entryId?: string) {
  const youtubeId = parseYouTubeId(url);
  if (!youtubeId) fail(slug, "That doesn't look like a YouTube link. Paste the video's full address.", entryId);
  const info = await fetchVideoInfo(youtubeId!);
  if (!info.found) {
    fail(slug, "YouTube can't find that video. Check it's public or unlisted, not private.", entryId);
  }
  return {
    youtubeId: youtubeId!,
    ytTitle: info.title,
    ytChannel: info.channel,
    ytThumbnail: info.thumbnail,
    embeddable: info.embeddable,
  };
}

/** Submits a new entry with the signed-in user as captain and first team member. */
export async function createEntry(slug: string, fd: FormData) {
  const user = await requireUser(back(slug));
  const edition = await getEditionBySlug(slug);
  if (!edition || edition.phase !== "submissions") fail(slug, "Submissions aren't open for this edition.");

  const parsed = readEntry(fd);
  if (!parsed.success) fail(slug, parsed.error.issues[0].message);
  const data = parsed.data!;
  const video = await videoFields(data.youtube, slug);

  const db = await getDb();
  const person = await ensurePerson(user);
  const [entry] = await db
    .insert(schema.entries)
    .values({
      editionId: edition!.id,
      teamName: data.teamName,
      title: data.title,
      description: data.description,
      notes: data.notes,
      captainUserId: user.id,
      ...video,
    })
    .returning();
  await db.insert(schema.entryMembers).values({ entryId: entry.id, personId: person.id, roles: roleList(fd) });

  revalidatePath("/");
  redirect(`${back(slug)}?entry=${entry.id}&ok=${encodeURIComponent("Entry submitted. Now add your team.")}`);
}

/** Saves changes to an entry, re-checking the video only when the link changes. */
export async function updateEntry(slug: string, entryId: string, fd: FormData) {
  const user = await requireUser(back(slug));
  const { entry } = await loadEditableEntry(entryId, user, back(slug));
  const parsed = readEntry(fd);
  if (!parsed.success) fail(slug, parsed.error.issues[0].message, entryId);
  const data = parsed.data!;
  const newId = parseYouTubeId(data.youtube);
  const video = newId && newId === entry.youtubeId ? {} : await videoFields(data.youtube, slug, entryId);

  const db = await getDb();
  await db
    .update(schema.entries)
    .set({
      teamName: data.teamName,
      title: data.title,
      description: data.description,
      notes: data.notes,
      updatedAt: new Date(),
      ...video,
    })
    .where(eq(schema.entries.id, entryId));
  redirect(`${back(slug)}?entry=${entryId}&ok=${encodeURIComponent("Changes saved.")}`);
}

/** Credits a teammate by name only, for someone without a Discord account here. */
export async function addNameCredit(slug: string, entryId: string, fd: FormData) {
  const user = await requireUser(back(slug));
  await loadEditableEntry(entryId, user, back(slug));
  const name = String(fd.get("name") ?? "").trim();
  if (!name) fail(slug, "Type the teammate's name.", entryId);
  if (name.length > 60) fail(slug, "That name is too long.", entryId);

  const db = await getDb();
  const [person] = await db.insert(schema.people).values({ displayName: name }).returning();
  await db.insert(schema.entryMembers).values({ entryId, personId: person.id, roles: roleList(fd) });
  redirect(`${back(slug)}?entry=${entryId}&ok=${encodeURIComponent(`${name} added to the team.`)}`);
}

/** Sets the roles a teammate played on an entry. */
export async function setMemberRoles(slug: string, entryId: string, membershipId: string, fd: FormData) {
  const user = await requireUser(back(slug));
  await loadEditableEntry(entryId, user, back(slug));
  const db = await getDb();
  await db
    .update(schema.entryMembers)
    .set({ roles: roleList(fd) })
    .where(and(eq(schema.entryMembers.id, membershipId), eq(schema.entryMembers.entryId, entryId)));
  redirect(`${back(slug)}?entry=${entryId}&ok=${encodeURIComponent("Roles updated.")}`);
}

/** Removes a teammate; the captain removes anyone else, and a member can leave. */
export async function removeMember(slug: string, entryId: string, membershipId: string) {
  const user = await requireUser(back(slug));
  const { entry, isCaptain } = await loadEditableEntry(entryId, user, back(slug));
  const target = entry.members.find((m) => m.membershipId === membershipId);
  if (!target) fail(slug, "That teammate is already gone.", entryId);
  const leavingSelf = target!.userId === user.id;
  if (!isCaptain && !leavingSelf) fail(slug, "Only the captain can remove other teammates.", entryId);
  if (isCaptain && leavingSelf) fail(slug, "The captain can't leave. Withdraw the entry instead.", entryId);

  const db = await getDb();
  await db.delete(schema.entryMembers).where(eq(schema.entryMembers.id, membershipId));
  if (leavingSelf) redirect(`${back(slug)}?ok=${encodeURIComponent("You left the team.")}`);
  redirect(`${back(slug)}?entry=${entryId}&ok=${encodeURIComponent("Teammate removed.")}`);
}

/** Creates a 14-day invite link to join an entry's team. */
export async function createInvite(slug: string, entryId: string) {
  const user = await requireUser(back(slug));
  await loadEditableEntry(entryId, user, back(slug));
  const db = await getDb();
  const token = randomToken(18);
  await db.insert(schema.invites).values({
    token,
    entryId,
    createdBy: user.id,
    expiresAt: new Date(Date.now() + 14 * 24 * 3600 * 1000),
  });
  redirect(`${back(slug)}?entry=${entryId}&invite=${token}`);
}

/** Deletes an entry. Only its captain can. */
export async function withdrawEntry(slug: string, entryId: string) {
  const user = await requireUser(back(slug));
  const { isCaptain } = await loadEditableEntry(entryId, user, back(slug));
  if (!isCaptain) fail(slug, "Only the captain can withdraw the entry.", entryId);
  const db = await getDb();
  await db.delete(schema.entries).where(eq(schema.entries.id, entryId));
  revalidatePath("/");
  redirect(`${back(slug)}?ok=${encodeURIComponent("Entry withdrawn.")}`);
}
