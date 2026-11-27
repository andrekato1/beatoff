import {
  addMember,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  signIn,
  testDb,
} from "../../../../../test/db";
import { form } from "../../../../../test/form";
import { parseRedirect, redirectOf, revalidatePath } from "../../../../../test/next";
import { stubOEmbed } from "../../../../../test/youtube";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Phase } from "@/lib/phase";
import {
  addNameCredit,
  createEntry,
  createInvite,
  removeMember,
  setMemberRoles,
  updateEntry,
  withdrawEntry,
} from "./actions";

const LINK = "https://youtu.be/dQw4w9WgXcQ";
const NEW_LINK = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";

const entryForm = (over: Record<string, string | string[] | undefined> = {}) =>
  form({
    youtube: LINK,
    teamName: " The Band ",
    title: "Our Song",
    description: "A song.",
    notes: "Thanks!",
    ...over,
  });

/** Runs an action that should redirect, and returns where it went. */
const go = async (run: () => unknown) => parseRedirect(await redirectOf(run));

async function signedIn(over: Parameters<typeof makeUser>[0] = {}) {
  const user = await makeUser(over);
  await signIn(user);
  return user;
}

/** A captain signed in, with an entry they captain in an edition in the given phase. */
async function captainWithEntry(phase: Phase = "submissions") {
  const captain = await signedIn();
  const edition = await makeEdition(phase);
  const entry = await makeEntry(edition.id, { captainUserId: captain.id });
  const captainCredit = await makePerson({ userId: captain.id });
  const captainMembership = await addMember(entry.id, captainCredit.id);
  return { captain, edition, slug: edition.slug, entry, captainMembership };
}

async function rows<T extends keyof typeof schema>(table: T) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (await testDb()).select().from(schema[table] as any) as Promise<any[]>;
}

beforeEach(() => {
  stubOEmbed();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createEntry", () => {
  it("sends signed-out visitors to sign in", async () => {
    expect(await go(() => createEntry("beatoff-1", entryForm()))).toMatchObject({
      path: "/signin",
      params: { next: "/editions/beatoff-1/submit" },
    });
  });

  it("only takes entries while submissions are open", async () => {
    await signedIn();
    const review = await makeEdition("review");
    for (const slug of [review.slug, "nope"]) {
      expect(await go(() => createEntry(slug, entryForm()))).toEqual({
        path: `/editions/${slug}/submit`,
        hash: "",
        params: { error: "Submissions aren't open for this edition." },
      });
    }
  });

  it.each([
    ["youtube", "Add the YouTube link."],
    ["teamName", "Give your team a name."],
    ["title", "Add the song title."],
    ["description", "Add a short description."],
  ])("says what's missing when %s is empty", async (field, message) => {
    await signedIn();
    const e = await makeEdition("submissions");
    expect((await go(() => createEntry(e.slug, entryForm({ [field]: "  " })))).params).toEqual({ error: message });
  });

  it("rejects links that aren't YouTube", async () => {
    await signedIn();
    const e = await makeEdition("submissions");
    expect((await go(() => createEntry(e.slug, entryForm({ youtube: "https://soundcloud.com/x" })))).params.error).toBe(
      "That doesn't look like a YouTube link. Paste the video's full address.",
    );
  });

  it("rejects videos YouTube can't find", async () => {
    stubOEmbed(404);
    await signedIn();
    const e = await makeEdition("submissions");
    expect((await go(() => createEntry(e.slug, entryForm()))).params.error).toBe(
      "YouTube can't find that video. Check it's public or unlisted, not private.",
    );
    expect(await rows("entries")).toEqual([]);
  });

  it("creates the entry with the submitter as captain and first member", async () => {
    const user = await signedIn({ displayName: "Kaede" });
    const e = await makeEdition("submissions");
    const { path, params } = await go(() =>
      createEntry(e.slug, entryForm({ notes: undefined, roles: ["guitar", "kazoo", "vocals"] })),
    );

    const [entry] = await rows("entries");
    expect(entry).toMatchObject({
      editionId: e.id,
      teamName: "The Band",
      title: "Our Song",
      description: "A song.",
      notes: "",
      captainUserId: user.id,
      youtubeId: "dQw4w9WgXcQ",
      ytTitle: "Song",
      ytChannel: "Band",
      embeddable: true,
    });
    const [member] = await rows("entryMembers");
    expect(member).toMatchObject({ entryId: entry.id, roles: ["guitar", "vocals"] });
    const [person] = await rows("people");
    expect(person).toMatchObject({ id: member.personId, userId: user.id, displayName: "Kaede" });

    expect(path).toBe(`/editions/${e.slug}/submit`);
    expect(params).toEqual({ entry: entry.id, ok: "Entry submitted. Now add your team." });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });
});

describe("updateEntry", () => {
  it("saves new details without re-checking an unchanged link", async () => {
    const { slug, entry } = await captainWithEntry();
    const fetchMock = stubOEmbed();
    const { params } = await go(() =>
      updateEntry(slug, entry.id, entryForm({ youtube: "dQw4w9WgXcQ", title: "New title", notes: undefined })),
    );
    expect(params).toEqual({ entry: entry.id, ok: "Changes saved." });
    expect(fetchMock).not.toHaveBeenCalled();
    const [saved] = await rows("entries");
    expect(saved).toMatchObject({ title: "New title", teamName: "The Band", notes: "", youtubeId: "dQw4w9WgXcQ" });
    expect(saved.updatedAt.getTime()).toBeGreaterThanOrEqual(entry.updatedAt.getTime());
  });

  it("looks up a changed link", async () => {
    const { slug, entry } = await captainWithEntry();
    stubOEmbed(403);
    await go(() => updateEntry(slug, entry.id, entryForm({ youtube: NEW_LINK })));
    const [saved] = await rows("entries");
    expect(saved).toMatchObject({ youtubeId: "aqz-KE-bpKQ", embeddable: false, ytTitle: null });
  });

  it("keeps the entry open when a field is invalid", async () => {
    const { slug, entry } = await captainWithEntry();
    expect((await go(() => updateEntry(slug, entry.id, entryForm({ title: "" })))).params).toEqual({
      entry: entry.id,
      error: "Add the song title.",
    });
  });

  it("rejects a link that isn't YouTube", async () => {
    const { slug, entry } = await captainWithEntry();
    expect((await go(() => updateEntry(slug, entry.id, entryForm({ youtube: "nope" })))).params).toEqual({
      entry: entry.id,
      error: "That doesn't look like a YouTube link. Paste the video's full address.",
    });
  });

  it("refuses edits once submissions close", async () => {
    const { slug, entry } = await captainWithEntry("review");
    expect((await go(() => updateEntry(slug, entry.id, entryForm()))).params.error).toBe(
      "Submissions are closed, so entries can't be changed.",
    );
  });
});

describe("addNameCredit", () => {
  it("adds a name-only teammate with roles", async () => {
    const { slug, entry } = await captainWithEntry();
    const { params } = await go(() => addNameCredit(slug, entry.id, form({ name: " Ruu ", roles: ["bass"] })));
    expect(params).toEqual({ entry: entry.id, ok: "Ruu added to the team." });
    const [person] = (await rows("people")).filter((p) => p.displayName === "Ruu");
    expect(person.userId).toBeNull();
    const members = await (
      await testDb()
    )
      .select()
      .from(schema.entryMembers)
      .where(eq(schema.entryMembers.personId, person.id));
    expect(members).toEqual([expect.objectContaining({ entryId: entry.id, roles: ["bass"] })]);
  });

  it("needs a name of 60 characters or fewer", async () => {
    const { slug, entry } = await captainWithEntry();
    expect((await go(() => addNameCredit(slug, entry.id, form({ name: " " })))).params.error).toBe(
      "Type the teammate's name.",
    );
    expect((await go(() => addNameCredit(slug, entry.id, form()))).params.error).toBe("Type the teammate's name.");
    expect((await go(() => addNameCredit(slug, entry.id, form({ name: "x".repeat(61) })))).params.error).toBe(
      "That name is too long.",
    );
  });
});

describe("setMemberRoles", () => {
  it("replaces a member's roles with the valid ones", async () => {
    const { slug, entry, captainMembership } = await captainWithEntry();
    const { params } = await go(() =>
      setMemberRoles(slug, entry.id, captainMembership.id, form({ roles: ["mix", "nonsense"] })),
    );
    expect(params).toEqual({ entry: entry.id, ok: "Roles updated." });
    expect((await rows("entryMembers"))[0].roles).toEqual(["mix"]);
  });
});

describe("removeMember", () => {
  it("lets the captain remove a teammate", async () => {
    const { slug, entry } = await captainWithEntry();
    const mate = await addMember(entry.id, (await makePerson()).id);
    expect((await go(() => removeMember(slug, entry.id, mate.id))).params).toEqual({
      entry: entry.id,
      ok: "Teammate removed.",
    });
    expect(await rows("entryMembers")).toHaveLength(1);
  });

  it("lets a teammate leave", async () => {
    const edition = await makeEdition("submissions");
    const entry = await makeEntry(edition.id, { captainUserId: (await makeUser()).id });
    const member = await signedIn();
    const membership = await addMember(entry.id, (await makePerson({ userId: member.id })).id);
    expect(await go(() => removeMember(edition.slug, entry.id, membership.id))).toEqual({
      path: `/editions/${edition.slug}/submit`,
      hash: "",
      params: { ok: "You left the team." },
    });
    expect(await rows("entryMembers")).toEqual([]);
  });

  it("stops teammates removing each other", async () => {
    const edition = await makeEdition("submissions");
    const entry = await makeEntry(edition.id, { captainUserId: (await makeUser()).id });
    const member = await signedIn();
    await addMember(entry.id, (await makePerson({ userId: member.id })).id);
    const other = await addMember(entry.id, (await makePerson()).id);
    expect((await go(() => removeMember(edition.slug, entry.id, other.id))).params.error).toBe(
      "Only the captain can remove other teammates.",
    );
  });

  it("stops the captain leaving", async () => {
    const { slug, entry, captainMembership } = await captainWithEntry();
    expect((await go(() => removeMember(slug, entry.id, captainMembership.id))).params.error).toBe(
      "The captain can't leave. Withdraw the entry instead.",
    );
  });

  it("says when the teammate is already gone", async () => {
    const { slug, entry } = await captainWithEntry();
    expect((await go(() => removeMember(slug, entry.id, "gone"))).params.error).toBe("That teammate is already gone.");
  });
});

describe("createInvite", () => {
  it("creates a two-week invite link", async () => {
    const { captain, slug, entry } = await captainWithEntry();
    const { params } = await go(() => createInvite(slug, entry.id));
    const [invite] = await rows("invites");
    expect(params).toEqual({ entry: entry.id, invite: invite.token });
    expect(invite).toMatchObject({ entryId: entry.id, createdBy: captain.id });
    const days = (invite.expiresAt.getTime() - Date.now()) / (24 * 3600 * 1000);
    expect(days).toBeGreaterThan(13.9);
    expect(days).toBeLessThanOrEqual(14);
  });
});

describe("withdrawEntry", () => {
  it("lets the captain withdraw the entry", async () => {
    const { slug, entry } = await captainWithEntry();
    expect((await go(() => withdrawEntry(slug, entry.id))).params).toEqual({ ok: "Entry withdrawn." });
    expect(await rows("entries")).toEqual([]);
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("stops other teammates withdrawing it", async () => {
    const edition = await makeEdition("submissions");
    const entry = await makeEntry(edition.id, { captainUserId: (await makeUser()).id });
    const member = await signedIn();
    await addMember(entry.id, (await makePerson({ userId: member.id })).id);
    expect((await go(() => withdrawEntry(edition.slug, entry.id))).params.error).toBe(
      "Only the captain can withdraw the entry.",
    );
    expect(await rows("entries")).toHaveLength(1);
  });
});
