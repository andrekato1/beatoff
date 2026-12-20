import {
  addMember,
  auditRows,
  makeBallot,
  makeCriterion,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  signIn,
  testDb,
} from "@test/db";
import { form } from "@test/form";
import { parseRedirect, redirectOf, revalidatePath } from "@test/next";
import { stubOEmbed } from "@test/youtube";
import { asc, eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addArchiveEntry,
  addCriterion,
  addEntryCredit,
  addManualAward,
  approveConflict,
  createEdition,
  deleteEdition,
  fixEntryLink,
  mergePeople,
  publishResults,
  removeAward,
  removeCriterion,
  removeEntryCredit,
  renamePerson,
  setCommentHidden,
  setEntryStatus,
  setManualPlacement,
  setSiteRole,
  undoOrganizerAction,
  unpublishResults,
  updateCriterion,
  updateEdition,
} from "./actions";

/** Runs an action that should redirect, and returns where it went. */
const go = async (run: () => unknown) => parseRedirect(await redirectOf(run));

const page = (id: string) => `/organize/editions/${id}`;

async function organizer(role: "organizer" | "owner" = "organizer") {
  const user = await makeUser({ siteRole: role });
  await signIn(user);
  return user;
}

const db = testDb;
const lastAudit = async () => (await auditRows()).at(-1);

beforeEach(() => {
  stubOEmbed();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("guards", () => {
  it("keeps members out of organizer actions", async () => {
    await signIn(await makeUser({ siteRole: "member" }));
    expect((await go(() => createEdition(form({ number: "1", theme: "x" })))).path).toBe("/");
    expect(await auditRows()).toEqual([]);
  });

  it("keeps organizers out of owner actions", async () => {
    await organizer();
    const e = await makeEdition();
    expect((await go(() => deleteEdition(e.id, form({ confirm: `Beatoff #${e.number}` })))).path).toBe("/organize");
    expect((await go(() => setSiteRole("u", form({ role: "member" })))).path).toBe("/organize");
  });
});

describe("createEdition", () => {
  it("creates a draft edition with custom editable rubric criteria and weights, or defaults", async () => {
    const user = await organizer();
    const { path, params } = await go(() =>
      createEdition(
        form({
          number: "7",
          theme: " Ending credits ",
          customRubric: "1",
          criterionName: ["Theme Expression", "Production"],
          criterionDescription: ["Duality fit"],
          criterionWeight: ["1.4"],
        }),
      ),
    );
    const [edition] = await (await db()).select().from(schema.editions);
    expect(edition).toMatchObject({ number: 7, slug: "beatoff-7", theme: "Ending credits", isArchiveImport: false });
    expect(path).toBe(page(edition.id));
    expect(params).toEqual({});
    const criteria = await (await db()).select().from(schema.criteria).orderBy(asc(schema.criteria.position));
    expect(criteria.map((c) => [c.name, c.description, c.position, c.weight])).toEqual([
      ["Theme Expression", "Duality fit", 0, 1.4],
      ["Production", "", 1, 1],
    ]);
    expect(await lastAudit()).toMatchObject({
      actorUserId: user.id,
      action: "edition.create",
      targetId: edition.id,
      after: {
        number: 7,
        theme: "Ending credits",
        archive: false,
        criteria: [
          { name: "Theme Expression", description: "Duality fit", weight: 1.4 },
          { name: "Production", description: "", weight: 1 },
        ],
      },
    });

    await go(() => createEdition(form({ number: "8", theme: "Default" })));
    const ed8 = (await (await db()).select().from(schema.editions)).find((e) => e.number === 8)!;
    const c8 = await (
      await db()
    )
      .select()
      .from(schema.criteria)
      .where(eq(schema.criteria.editionId, ed8.id))
      .orderBy(asc(schema.criteria.position));
    expect(c8.map((c) => [c.name, c.weight])).toEqual([
      ["Originality", 1],
      ["Execution", 1],
      ["Use of the theme", 1],
    ]);

    await go(() => createEdition(form({ number: "9", theme: "Empty rubric", customRubric: "1" })));
    const ed9 = (await (await db()).select().from(schema.editions)).find((e) => e.number === 9)!;
    expect(await (await db()).select().from(schema.criteria).where(eq(schema.criteria.editionId, ed9.id))).toEqual([]);
  });

  it("creates an archive edition with no rubric", async () => {
    await organizer();
    await go(() => createEdition(form({ number: "1", theme: "Old", community: " Rat Cave ", archive: "on" })));
    const [edition] = await (await db()).select().from(schema.editions);
    expect(edition.isArchiveImport).toBe(true);
    expect(edition.community).toBe("Rat Cave");
    expect(await (await db()).select().from(schema.criteria)).toEqual([]);
  });

  it("rejects bad input, invalid custom criteria/weights, and duplicate numbers", async () => {
    await organizer();
    expect(await go(() => createEdition(form({ number: "0", theme: "x" })))).toMatchObject({
      path: "/organize",
      params: { error: "Edition number must be 1 or more." },
    });
    expect((await go(() => createEdition(form({ number: "2", theme: " " })))).params.error).toBe("Add the theme.");
    expect(
      (await go(() => createEdition(form({ number: "2", theme: "x", customRubric: "1", criterionName: [" "] })))).params
        .error,
    ).toBe("Give every criterion a name.");
    expect(
      (
        await go(() =>
          createEdition(
            form({ number: "2", theme: "x", customRubric: "1", criterionName: ["Mix"], criterionWeight: ["0"] }),
          ),
        )
      ).params.error,
    ).toBe("Weight must be between 0.1 and 100.");
    await makeEdition("draft", { number: 3, slug: "beatoff-3" });
    expect((await go(() => createEdition(form({ number: "3", theme: "x" })))).params.error).toBe(
      "Beatoff #3 already exists.",
    );
    expect(
      (await go(() => createEdition(form({ number: "9", theme: "x", community: "x".repeat(41) })))).params.error,
    ).toBe("Community label is 40 characters max.");
  });
});

describe("updateEdition", () => {
  const dates = {
    announcedAt: "2026-11-01T00:00",
    submissionsOpenAt: "2026-11-02T00:00",
    submissionsCloseAt: "2026-12-14T23:59",
    votingOpenAt: "2026-12-18T00:00",
    votingCloseAt: "",
  };

  it("saves the settings and records the change", async () => {
    const user = await organizer();
    const e = await makeEdition("draft", { theme: "Old" });
    const res = await go(() =>
      updateEdition(
        e.id,
        form({
          theme: " New ",
          community: " Rat Cave ",
          description: " About ",
          rules: " Rules ",
          posterUrl: " /posters/beatoff-7.jpg ",
          posterTitle: " Greenhouse ",
          posterArtist: " @kienleese ",
          posterArtistUrl: " https://instagram.com/kienleese ",
          exemptRoles: ["vocals", "bogus", "keys"],
          ...dates,
        }),
      ),
    );
    expect(res).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { ok: "Edition saved.", undo: expect.any(String) },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");

    const [saved] = await (await db()).select().from(schema.editions);
    expect(saved).toMatchObject({
      theme: "New",
      community: "Rat Cave",
      description: "About",
      rules: "Rules",
      posterUrl: "/posters/beatoff-7.jpg",
      posterTitle: "Greenhouse",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
      exemptRoles: ["vocals", "keys"],
      announcedAt: new Date("2026-11-01T00:00:00Z"),
      submissionsCloseAt: new Date("2026-12-14T23:59:00Z"),
      votingCloseAt: null,
    });
    expect(await lastAudit()).toMatchObject({
      actorUserId: user.id,
      action: "edition.update",
      before: {
        theme: "Old",
        posterUrl: null,
        posterTitle: null,
        posterArtist: null,
        posterArtistUrl: null,
        exemptRoles: ["vocals", "drums"],
      },
      after: {
        theme: "New",
        posterUrl: "/posters/beatoff-7.jpg",
        posterTitle: "Greenhouse",
        posterArtist: "@kienleese",
        posterArtistUrl: "https://instagram.com/kienleese",
        exemptRoles: ["vocals", "keys"],
        votingCloseAt: null,
      },
    });
  });

  it("defaults missing text fields to empty and clears exempt roles", async () => {
    await organizer();
    const e = await makeEdition("draft", {
      description: "x",
      rules: "y",
      posterUrl: "/posters/old.jpg",
      posterTitle: "Old",
      posterArtist: "@old",
      posterArtistUrl: "https://instagram.com/old",
    });
    await go(() => updateEdition(e.id, form({ theme: "T" })));
    const [saved] = await (await db()).select().from(schema.editions);
    expect(saved).toMatchObject({
      description: "",
      rules: "",
      posterUrl: null,
      posterTitle: null,
      posterArtist: null,
      posterArtistUrl: null,
      exemptRoles: [],
      announcedAt: null,
    });
  });

  it("rejects a missing edition, an empty theme, an invalid poster URL and dates out of order", async () => {
    await organizer();
    expect(await go(() => updateEdition("nope", form({ theme: "x" })))).toMatchObject({
      path: "/organize",
      params: { error: "That edition no longer exists." },
    });
    const e = await makeEdition("draft");
    expect(await go(() => updateEdition(e.id, form()))).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { error: "The theme can't be empty." },
    });
    expect(await go(() => updateEdition(e.id, form({ theme: "x", community: "x".repeat(41) })))).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { error: "Community label is 40 characters max." },
    });
    expect(
      await go(() => updateEdition(e.id, form({ theme: "x", posterUrl: "http://insecure.example/a.png" }))),
    ).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { error: "Use an https:// image URL or a site path starting with /." },
    });
    expect(
      await go(() => updateEdition(e.id, form({ theme: "x", posterArtistUrl: "http://instagram.com/kienleese" }))),
    ).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { error: "Use an https:// URL for the artist link." },
    });
    expect(
      (await go(() => updateEdition(e.id, form({ theme: "x", ...dates, votingOpenAt: "2026-11-05T00:00" })))).params
        .error,
    ).toBe("Voting opens can't be earlier than submissions close.");
  });

  it("refuses a date that isn't a real date and time, and saves nothing", async () => {
    await organizer();
    const e = await makeEdition("draft", { theme: "Old" });
    for (const [field, value, label] of [
      ["submissionsCloseAt", "tomorrow", "submissions close"],
      ["votingOpenAt", "2026-02-30T18:00", "voting opens"],
    ]) {
      expect(await go(() => updateEdition(e.id, form({ theme: "New", ...dates, [field]: value })))).toEqual({
        path: page(e.id),
        hash: "settings",
        params: { error: `Pick a real date and time for ${label}.` },
      });
    }
    const [saved] = await (await db()).select().from(schema.editions);
    expect(saved.theme).toBe("Old");
    expect(await auditRows()).toEqual([]);
  });
});

describe("deleteEdition", () => {
  it("deletes once the owner types the edition's name", async () => {
    const owner = await organizer("owner");
    const e = await makeEdition("draft", { number: 9, slug: "beatoff-9", theme: "Gone" });
    expect(await go(() => deleteEdition(e.id, form({ confirm: " Beatoff #9 " })))).toMatchObject({
      path: "/organize",
      params: { ok: "Beatoff #9 deleted." },
    });
    expect(await (await db()).select().from(schema.editions)).toEqual([]);
    expect(await lastAudit()).toMatchObject({
      actorUserId: owner.id,
      action: "edition.delete",
      before: { number: 9, theme: "Gone" },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("asks for the confirmation text", async () => {
    await organizer("owner");
    const e = await makeEdition("draft", { number: 9, slug: "beatoff-9" });
    for (const fd of [form({ confirm: "Beatoff 9" }), form()]) {
      expect(await go(() => deleteEdition(e.id, fd))).toEqual({
        path: page(e.id),
        hash: "danger",
        params: { error: "Type “Beatoff #9” to confirm." },
      });
    }
    expect(await (await db()).select().from(schema.editions)).toHaveLength(1);
  });

  it("says when the edition is already gone", async () => {
    await organizer("owner");
    expect((await go(() => deleteEdition("nope", form()))).params.error).toBe("That edition no longer exists.");
  });
});

describe("rubric", () => {
  it("adds criteria at the end with optional weight", async () => {
    await organizer();
    const e = await makeEdition("draft");
    await makeCriterion(e.id, { position: 0 });
    const res = await go(() => addCriterion(e.id, form({ name: " Groove ", description: " Feel ", weight: "1.5" })));
    expect(res).toEqual({
      path: page(e.id),
      hash: "rubric",
      params: { ok: "Added “Groove”.", undo: expect.any(String) },
    });
    const [, added] = await (await db()).select().from(schema.criteria).orderBy(asc(schema.criteria.position));
    expect(added).toMatchObject({ name: "Groove", description: "Feel", position: 1, weight: 1.5 });
    expect(await lastAudit()).toMatchObject({
      action: "criterion.add",
      after: { id: added.id, name: "Groove", weight: 1.5 },
    });
  });

  it("needs a criterion name and a valid weight", async () => {
    await organizer();
    const e = await makeEdition("draft");
    expect((await go(() => addCriterion(e.id, form()))).params.error).toBe("Give the criterion a name.");
    expect((await go(() => addCriterion(e.id, form({ name: "Mix", weight: "-1" })))).params.error).toBe(
      "Weight must be between 0.1 and 100.",
    );
    const c = await makeCriterion(e.id);
    expect((await go(() => updateCriterion(e.id, c.id, form({ name: "" })))).params.error).toBe(
      "A criterion needs a name.",
    );
    expect((await go(() => updateCriterion(e.id, c.id, form()))).params.error).toBe("A criterion needs a name.");
    expect((await go(() => updateCriterion(e.id, c.id, form({ name: "Mix", weight: "0" })))).params.error).toBe(
      "Weight must be between 0.1 and 100.",
    );
  });

  it("updates and removes criteria", async () => {
    await organizer();
    const e = await makeEdition("submissions");
    const c = await makeCriterion(e.id, { name: "Old", description: "d" });
    expect((await go(() => updateCriterion(e.id, c.id, form({ name: "New", weight: "2" })))).params.ok).toBe(
      "Criterion saved.",
    );
    const [saved] = await (await db()).select().from(schema.criteria);
    expect(saved).toMatchObject({ name: "New", description: "", weight: 2 });

    expect((await go(() => removeCriterion(e.id, c.id))).params.ok).toBe("Criterion removed.");
    expect(await (await db()).select().from(schema.criteria)).toEqual([]);
    expect((await auditRows()).map((r) => r.action)).toEqual(["criterion.update", "criterion.remove"]);
  });

  it("only touches criteria of the given edition", async () => {
    await organizer();
    const e = await makeEdition("draft");
    const other = await makeCriterion((await makeEdition("draft")).id, { name: "Keep" });
    await go(() => updateCriterion(e.id, other.id, form({ name: "Changed" })));
    await go(() => removeCriterion(e.id, other.id));
    expect(await (await db()).select().from(schema.criteria)).toEqual([expect.objectContaining({ name: "Keep" })]);
  });

  it("locks the rubric once voting opens, except for archive editions", async () => {
    await organizer();
    const voting = await makeEdition("voting");
    expect(await go(() => addCriterion(voting.id, form({ name: "Late" })))).toEqual({
      path: page(voting.id),
      hash: "rubric",
      params: { error: "The rubric is locked once voting opens." },
    });
    const archive = await makeEdition("results", { isArchiveImport: true });
    expect((await go(() => addCriterion(archive.id, form({ name: "Old" })))).params.ok).toBe("Added “Old”.");
  });

  it("says when the edition is gone", async () => {
    await organizer();
    expect((await go(() => removeCriterion("nope", "c"))).params.error).toBe("That edition no longer exists.");
  });
});

describe("entries", () => {
  it("changes an entry's status", async () => {
    await organizer();
    const e = await makeEdition("review");
    const entry = await makeEntry(e.id, { title: "Song" });
    const res = await go(() => setEntryStatus(e.id, entry.id, form({ status: "disqualified" })));
    expect(res).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "“Song” is now disqualified.", undo: expect.any(String) },
    });
    const [saved] = await (await db()).select().from(schema.entries);
    expect(saved.status).toBe("disqualified");
    expect(await lastAudit()).toMatchObject({
      action: "entry.status",
      before: { status: "active" },
      after: { status: "disqualified" },
    });
  });

  it("rejects unknown statuses", async () => {
    await organizer();
    const e = await makeEdition("review");
    expect((await go(() => setEntryStatus(e.id, "x", form({ status: "deleted" })))).params.error).toBe(
      "Unknown status.",
    );
  });

  it("refuses entries that are gone or belong to another edition", async () => {
    await organizer();
    const e = await makeEdition("review");
    const elsewhere = await makeEntry((await makeEdition("review")).id);
    for (const id of ["gone", elsewhere.id]) {
      expect(await go(() => setEntryStatus(e.id, id, form({ status: "hidden" })))).toEqual({
        path: page(e.id),
        hash: "entries",
        params: { error: "That entry no longer exists." },
      });
    }
    expect((await (await db()).select().from(schema.entries))[0].status).toBe("active");
    expect(await auditRows()).toEqual([]);
  });

  it("fixes an entry's YouTube link", async () => {
    await organizer();
    const e = await makeEdition("review");
    const entry = await makeEntry(e.id, { youtubeId: "dQw4w9WgXcQ" });
    stubOEmbed(200, { title: "Fixed", author_name: "Chan", thumbnail_url: "https://img/t.jpg" });
    const res = await go(() => fixEntryLink(e.id, entry.id, form({ youtube: "https://youtu.be/aqz-KE-bpKQ" })));
    expect(res.params.ok).toBe("Link updated.");
    const [saved] = await (await db()).select().from(schema.entries);
    expect(saved).toMatchObject({
      youtubeId: "aqz-KE-bpKQ",
      ytTitle: "Fixed",
      ytChannel: "Chan",
      ytThumbnail: "https://img/t.jpg",
      embeddable: true,
    });
    expect(await lastAudit()).toMatchObject({
      action: "entry.link",
      before: { youtubeId: "dQw4w9WgXcQ" },
      after: { youtubeId: "aqz-KE-bpKQ" },
    });
  });

  it("warns when YouTube can't find the new video, and rejects non-YouTube links", async () => {
    await organizer();
    const e = await makeEdition("review");
    const entry = await makeEntry(e.id);
    stubOEmbed(404);
    expect((await go(() => fixEntryLink(e.id, entry.id, form({ youtube: "aqz-KE-bpKQ" })))).params.ok).toBe(
      "Link updated, but YouTube can't find that video.",
    );
    expect((await go(() => fixEntryLink(e.id, "x", form()))).params.error).toBe("That isn't a YouTube link.");
  });

  it("won't fix the link of an entry that's gone or in another edition", async () => {
    await organizer();
    const e = await makeEdition("review");
    const elsewhere = await makeEntry((await makeEdition("review")).id, { youtubeId: "dQw4w9WgXcQ" });
    const fetchMock = stubOEmbed();
    for (const id of ["gone", elsewhere.id]) {
      expect((await go(() => fixEntryLink(e.id, id, form({ youtube: "aqz-KE-bpKQ" })))).params.error).toBe(
        "That entry no longer exists.",
      );
    }
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await (await db()).select().from(schema.entries))[0].youtubeId).toBe("dQw4w9WgXcQ");
    expect(await auditRows()).toEqual([]);
  });

  it("approves a conflict exception", async () => {
    const user = await organizer();
    const e = await makeEdition("review");
    const m = await addMember((await makeEntry(e.id)).id, (await makePerson()).id);
    expect(await go(() => approveConflict(e.id, m.id))).toEqual({
      path: page(e.id),
      hash: "conflicts",
      params: { ok: "Exception approved." },
    });
    const [saved] = await (await db()).select().from(schema.entryMembers);
    expect(saved.conflictApprovedBy).toBe(user.id);
    expect(await lastAudit()).toMatchObject({ action: "member.approve-exception", targetId: m.id });
  });

  it("only approves memberships on this edition's entries", async () => {
    await organizer();
    const e = await makeEdition("review");
    const elsewhere = await addMember((await makeEntry((await makeEdition("review")).id)).id, (await makePerson()).id);
    for (const id of ["gone", elsewhere.id]) {
      expect(await go(() => approveConflict(e.id, id))).toEqual({
        path: page(e.id),
        hash: "conflicts",
        params: { error: "That person is no longer on a team in this edition." },
      });
    }
    const [untouched] = await (await db()).select().from(schema.entryMembers);
    expect(untouched.conflictApprovedBy).toBeNull();
    expect(await auditRows()).toEqual([]);
  });

  it("adds existing and new credits to an entry, merges duplicate roles, and removes credits", async () => {
    await organizer();
    const e = await makeEdition("results", { isArchiveImport: true });
    const entry = await makeEntry(e.id, { title: "Sloppers" });
    const existing = await makePerson({ displayName: "Xavier" });

    // Add existing person with comma-separated roles (duplicates normalized).
    expect(
      await go(() => addEntryCredit(e.id, entry.id, form({ personId: existing.id, roles: "Guitar, mix, guitar" }))),
    ).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "Added Xavier to “Sloppers”.", undo: expect.any(String) },
    });

    // Adding the same person again merges new roles instead of duplicating.
    expect(
      await go(() => addEntryCredit(e.id, entry.id, form({ personId: existing.id, roles: "mix, vocals" }))),
    ).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "Updated credit for Xavier on “Sloppers”.", undo: expect.any(String) },
    });

    // Add a brand-new name-only credit without roles.
    expect(await go(() => addEntryCredit(e.id, entry.id, form({ name: " New Guest " })))).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "Added New Guest to “Sloppers”.", undo: expect.any(String) },
    });

    const memberships = await (
      await db()
    )
      .select({
        id: schema.entryMembers.id,
        name: schema.people.displayName,
        roles: schema.entryMembers.roles,
      })
      .from(schema.entryMembers)
      .innerJoin(schema.people, eq(schema.people.id, schema.entryMembers.personId))
      .orderBy(asc(schema.people.displayName));
    expect(memberships.map((m) => [m.name, m.roles])).toEqual([
      ["New Guest", []],
      ["Xavier", ["guitar", "mix", "vocals"]],
    ]);

    // Remove the guest credit.
    expect(await go(() => removeEntryCredit(e.id, entry.id, memberships[0].id))).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "Removed credit from “Sloppers”.", undo: expect.any(String) },
    });
    expect(await (await db()).select().from(schema.entryMembers)).toHaveLength(1);
    expect((await auditRows()).map((r) => r.action)).toEqual([
      "entry.credit-add",
      "entry.credit-update",
      "entry.credit-add",
      "entry.credit-remove",
    ]);
  });

  it("refuses invalid credit inputs and missing or out-of-edition targets", async () => {
    await organizer();
    const e = await makeEdition("review");
    const entry = await makeEntry(e.id);
    const otherEntry = await makeEntry(e.id);
    const otherMember = await addMember(otherEntry.id, (await makePerson()).id);
    const elsewhere = await makeEntry((await makeEdition("review")).id);

    expect(await go(() => addEntryCredit(e.id, "gone", form({ name: "A" })))).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { error: "That entry no longer exists." },
    });
    expect(await go(() => addEntryCredit(e.id, elsewhere.id, form({ name: "A" })))).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { error: "That entry no longer exists." },
    });
    expect((await go(() => addEntryCredit(e.id, entry.id, form()))).params.error).toBe(
      "Pick a person or type a new name.",
    );
    expect((await go(() => addEntryCredit(e.id, entry.id, form({ personId: "p", name: "N" })))).params.error).toBe(
      "Pick an existing person or type a new name, not both.",
    );
    expect((await go(() => addEntryCredit(e.id, entry.id, form({ personId: "gone" })))).params.error).toBe(
      "That person no longer exists.",
    );

    expect(await go(() => removeEntryCredit(e.id, elsewhere.id, otherMember.id))).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { error: "That entry no longer exists." },
    });
    for (const mid of ["gone", otherMember.id]) {
      expect(await go(() => removeEntryCredit(e.id, entry.id, mid))).toEqual({
        path: page(e.id),
        hash: "entries",
        params: { error: "That credit is no longer on this entry." },
      });
    }
    expect(await (await db()).select().from(schema.entryMembers)).toHaveLength(1);
    expect(await auditRows()).toEqual([]);
  });
});

describe("addArchiveEntry", () => {
  const archiveForm = (over: Record<string, string | undefined> = {}) =>
    form({
      youtube: "https://youtu.be/dQw4w9WgXcQ",
      teamName: " Old Team ",
      title: " Old Song ",
      description: " Back then ",
      placement: "2",
      members: "Kaede: Guitar, vocals\n\n  Solo  \n: bass\nRuu:",
      ...over,
    });

  it("adds a past entry with its credits and placement", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const res = await go(() => addArchiveEntry(e.id, archiveForm()));
    expect(res).toEqual({
      path: page(e.id),
      hash: "entries",
      params: { ok: "Added “Old Song”. Link the credits to Discord accounts under People." },
    });

    const [entry] = await (await db()).select().from(schema.entries);
    expect(entry).toMatchObject({
      editionId: e.id,
      teamName: "Old Team",
      title: "Old Song",
      description: "Back then",
      ytTitle: "Song",
      captainUserId: null,
    });
    const team = await (
      await db()
    )
      .select({ name: schema.people.displayName, roles: schema.entryMembers.roles, userId: schema.people.userId })
      .from(schema.entryMembers)
      .innerJoin(schema.people, eq(schema.people.id, schema.entryMembers.personId))
      .orderBy(asc(schema.entryMembers.createdAt), asc(schema.people.displayName));
    expect(team.map((t) => [t.name, t.roles, t.userId]).sort()).toEqual([
      ["Kaede", ["guitar", "vocals"], null],
      ["Ruu", [], null],
      ["Solo", [], null],
    ]);
    const [result] = await (await db()).select().from(schema.results);
    expect(result).toMatchObject({ entryId: entry.id, placement: 2, source: "manual" });
    expect(await lastAudit()).toMatchObject({
      action: "archive.add-entry",
      after: { teamName: "Old Team", title: "Old Song", placement: 2 },
    });
  });

  it("allows an entry with no placement, credits or description", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    await go(() => addArchiveEntry(e.id, archiveForm({ placement: " ", members: undefined, description: undefined })));
    expect(await (await db()).select().from(schema.results)).toEqual([]);
    expect(await (await db()).select().from(schema.entryMembers)).toEqual([]);
    expect((await (await db()).select().from(schema.entries))[0].description).toBe("");
  });

  it("only works on archive editions", async () => {
    await organizer();
    const live = await makeEdition("draft");
    for (const id of [live.id, "nope"]) {
      expect(await go(() => addArchiveEntry(id, archiveForm()))).toEqual({
        path: page(id),
        hash: "",
        params: { error: "Only archive editions take typed-in entries." },
      });
    }
  });

  it("checks the link, names and placement", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const err = async (over: Record<string, string | undefined>) =>
      (await go(() => addArchiveEntry(e.id, archiveForm(over)))).params.error;
    expect(await err({ youtube: "nope" })).toBe("Add the entry's YouTube link.");
    expect(await err({ youtube: undefined })).toBe("Add the entry's YouTube link.");
    expect(await err({ teamName: " " })).toBe("Add the team name and song title.");
    expect(await err({ title: undefined })).toBe("Add the team name and song title.");
    expect(await err({ teamName: undefined })).toBe("Add the team name and song title.");
    for (const placement of ["0", "1.5", "first"])
      expect(await err({ placement })).toBe("Placement must be 1 or more.");
    expect(await (await db()).select().from(schema.entries)).toEqual([]);
  });

  it("treats a missing placement field as no placement", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    await go(() => addArchiveEntry(e.id, archiveForm({ placement: undefined })));
    expect(await (await db()).select().from(schema.results)).toEqual([]);
  });
});

describe("manual results", () => {
  it("sets, updates and clears placement and scores, auto-computing weighted overall when blank", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const c1 = await makeCriterion(e.id, { name: "Creativity", weight: 1, position: 0 });
    const c2 = await makeCriterion(e.id, { name: "Theme", weight: 2, position: 1 });
    const entry = await makeEntry(e.id);
    const saved = async () => await (await db()).select().from(schema.results);

    expect(await go(() => setManualPlacement(e.id, entry.id, form({ placement: "3" })))).toEqual({
      path: page(e.id),
      hash: "results",
      params: { ok: "Results saved.", undo: expect.any(String) },
    });
    expect(await saved()).toEqual([
      expect.objectContaining({ placement: 3, overall: null, criterionScores: {}, source: "manual" }),
    ]);

    // Filling every criterion leaves overall blank -> auto-computes weighted average (3*1 + 4.5*2) / 3 = 4.
    await go(() =>
      setManualPlacement(
        e.id,
        entry.id,
        form({ placement: " 1 ", [`score_${c1.id}`]: "3", [`score_${c2.id}`]: "4.5" }),
      ),
    );
    expect(await saved()).toEqual([
      expect.objectContaining({
        placement: 1,
        overall: 4,
        criterionScores: { [c1.id]: 3, [c2.id]: 4.5 },
        source: "manual",
      }),
    ]);

    // Typing an explicit overall preserves it even with partial criterion scores.
    await go(() =>
      setManualPlacement(e.id, entry.id, form({ placement: "2", overall: "4.13", [`score_${c1.id}`]: "3.31" })),
    );
    expect(await saved()).toEqual([
      expect.objectContaining({ placement: 2, overall: 4.13, criterionScores: { [c1.id]: 3.31 } }),
    ]);

    // Clearing placement and scores removes the result row.
    await go(() => setManualPlacement(e.id, entry.id, form()));
    expect(await saved()).toEqual([]);
    expect((await auditRows()).map((r) => r.after)).toEqual([
      { placement: 3, overall: null, criterionScores: {} },
      { placement: 1, overall: 4, criterionScores: { [c1.id]: 3, [c2.id]: 4.5 } },
      { placement: 2, overall: 4.13, criterionScores: { [c1.id]: 3.31 } },
      { placement: null, overall: null, criterionScores: {} },
    ]);
  });

  it("rejects bad placements, invalid scores, and scores without a placement", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const c = await makeCriterion(e.id, { name: "Mix" });
    const entry = await makeEntry(e.id);
    expect((await go(() => setManualPlacement(e.id, entry.id, form({ placement: "-1" })))).params.error).toBe(
      "Placement must be 1 or more.",
    );
    expect(
      (await go(() => setManualPlacement(e.id, entry.id, form({ placement: "1", overall: "6" })))).params.error,
    ).toBe("Scores must be between 0 and 5.");
    expect(
      (await go(() => setManualPlacement(e.id, entry.id, form({ placement: "1", [`score_${c.id}`]: "-1" })))).params
        .error,
    ).toBe("Scores must be between 0 and 5.");
    expect((await go(() => setManualPlacement(e.id, entry.id, form({ overall: "4" })))).params.error).toBe(
      "Add a placement to save scores.",
    );
    expect((await go(() => setManualPlacement(e.id, entry.id, form({ [`score_${c.id}`]: "4" })))).params.error).toBe(
      "Add a placement to save scores.",
    );
    expect(await (await db()).select().from(schema.results)).toEqual([]);
    expect(await auditRows()).toEqual([]);
  });

  it("only places entries of this edition", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const elsewhere = await makeEntry((await makeEdition("draft", { isArchiveImport: true })).id);
    for (const [id, placement] of [
      ["gone", "1"],
      [elsewhere.id, "1"],
      [elsewhere.id, ""],
    ]) {
      expect(await go(() => setManualPlacement(e.id, id, form({ placement })))).toEqual({
        path: page(e.id),
        hash: "results",
        params: { error: "That entry no longer exists." },
      });
    }
    expect(await (await db()).select().from(schema.results)).toEqual([]);
    expect(await auditRows()).toEqual([]);
  });

  it("adds and removes awards with optional category and score", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const c = await makeCriterion(e.id, { name: "Mix" });
    const entry = await makeEntry(e.id);
    expect(
      (
        await go(() =>
          addManualAward(e.id, form({ label: " Best vibes ", entryId: entry.id, criterionId: c.id, score: "4.64" })),
        )
      ).params.ok,
    ).toBe("Added “Best vibes”.");
    const [award] = await (await db()).select().from(schema.awards);
    expect(award).toMatchObject({
      editionId: e.id,
      entryId: entry.id,
      label: "Best vibes",
      criterionId: c.id,
      score: 4.64,
    });

    // Awards without category or score work too.
    await go(() => addManualAward(e.id, form({ label: "Crowd favorite", entryId: entry.id })));
    const allAwards = await (await db()).select().from(schema.awards).orderBy(asc(schema.awards.label));
    expect(allAwards[1]).toMatchObject({ label: "Crowd favorite", criterionId: null, score: null });

    // Awards from other editions are left alone.
    const otherEdition = await makeEdition("draft");
    await go(() => removeAward(otherEdition.id, award.id));
    expect(await (await db()).select().from(schema.awards)).toHaveLength(2);

    expect((await go(() => removeAward(e.id, award.id))).params.ok).toBe("Award removed.");
    expect(await (await db()).select().from(schema.awards)).toHaveLength(1);
  });

  it("validates award label, entry, score and criterion", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const entry = await makeEntry(e.id);
    const otherCrit = await makeCriterion((await makeEdition("draft", { isArchiveImport: true })).id);
    for (const fd of [form({ label: "x" }), form({ entryId: "e" }), form()]) {
      expect((await go(() => addManualAward(e.id, fd))).params.error).toBe("Pick an entry and name the award.");
    }
    expect(
      (await go(() => addManualAward(e.id, form({ label: "Best", entryId: entry.id, score: "9" })))).params.error,
    ).toBe("Scores must be between 0 and 5.");
    for (const criterionId of ["gone", otherCrit.id]) {
      expect(
        (await go(() => addManualAward(e.id, form({ label: "Best", entryId: entry.id, criterionId })))).params.error,
      ).toBe("That criterion no longer exists.");
    }
    expect(await (await db()).select().from(schema.awards)).toEqual([]);
    expect(await auditRows()).toEqual([]);
  });

  it("only gives awards to entries of this edition", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    const elsewhere = await makeEntry((await makeEdition("draft", { isArchiveImport: true })).id);
    for (const entryId of ["gone", elsewhere.id]) {
      expect(await go(() => addManualAward(e.id, form({ label: "Best", entryId })))).toEqual({
        path: page(e.id),
        hash: "results",
        params: { error: "That entry no longer exists." },
      });
    }
    expect(await (await db()).select().from(schema.awards)).toEqual([]);
    expect(await auditRows()).toEqual([]);
  });
});

describe("publishResults", () => {
  it("freezes the computed results and awards, then shows them", async () => {
    const user = await organizer();
    const e = await makeEdition("tallying");
    const c = await makeCriterion(e.id, { name: "Mix" });
    const a = await makeEntry(e.id, { teamName: "A" });
    const b = await makeEntry(e.id, { teamName: "B" });
    await makeBallot(e.id, (await makeUser()).id, [
      { entryId: a.id, criterionId: c.id, value: 5 },
      { entryId: b.id, criterionId: c.id, value: 3 },
    ]);
    // A stale snapshot from an earlier publish is replaced.
    await (
      await db()
    )
      .insert(schema.results)
      .values({ editionId: e.id, entryId: b.id, placement: 1, source: "manual" });
    await (await db()).insert(schema.awards).values({ editionId: e.id, entryId: b.id, label: "Old" });

    expect(await go(() => publishResults(e.id, form()))).toEqual({
      path: `/editions/${e.slug}/results`,
      hash: "",
      params: {},
    });
    const results = await (await db()).select().from(schema.results).orderBy(asc(schema.results.placement));
    expect(results.map((r) => [r.entryId, r.placement, r.overall, r.source])).toEqual([
      [a.id, 1, 5, "computed"],
      [b.id, 2, 3, "computed"],
    ]);
    expect(results[0].criterionScores).toEqual({ [c.id]: 5 });
    const awards = await (await db()).select().from(schema.awards);
    expect(awards).toEqual([
      expect.objectContaining({ entryId: a.id, criterionId: c.id, label: "Best mix", score: 5 }),
    ]);
    const [edition] = await (await db()).select().from(schema.editions);
    expect(edition.resultsPublishedAt).toBeInstanceOf(Date);
    expect(await lastAudit()).toMatchObject({
      actorUserId: user.id,
      action: "results.publish",
      after: { voters: 1, winner: ["A"] },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("publishes with no awards when nobody voted", async () => {
    await organizer();
    const e = await makeEdition("tallying");
    await makeCriterion(e.id);
    await makeEntry(e.id);
    await go(() => publishResults(e.id, form()));
    expect(await (await db()).select().from(schema.results)).toHaveLength(1);
    expect(await (await db()).select().from(schema.awards)).toEqual([]);
  });

  it("waits until voting has closed, and needs entries", async () => {
    await organizer();
    const voting = await makeEdition("voting");
    expect(await go(() => publishResults(voting.id, form()))).toEqual({
      path: page(voting.id),
      hash: "results",
      params: { error: "Results can be published once voting has closed." },
    });
    const empty = await makeEdition("tallying");
    expect((await go(() => publishResults(empty.id, form()))).params.error).toBe(
      "There are no active entries to rank.",
    );
    expect((await go(() => publishResults("nope", form()))).params.error).toBe("That edition no longer exists.");
  });

  it("publishes archive editions as typed in, at the given date or now", async () => {
    await organizer();
    const dated = await makeEdition("draft", { isArchiveImport: true });
    expect(await go(() => publishResults(dated.id, form({ publishedAt: "2021-06-01T12:00" })))).toEqual({
      path: page(dated.id),
      hash: "results",
      params: { ok: "Archive edition published." },
    });
    const now = await makeEdition("draft", { isArchiveImport: true });
    const before = Date.now();
    await go(() => publishResults(now.id, form()));

    const get = async (id: string) =>
      (await (await db()).select().from(schema.editions).where(eq(schema.editions.id, id)))[0];
    expect((await get(dated.id)).resultsPublishedAt).toEqual(new Date("2021-06-01T12:00:00Z"));
    expect((await get(now.id)).resultsPublishedAt!.getTime()).toBeGreaterThanOrEqual(before);
    expect(await (await db()).select().from(schema.results)).toEqual([]);
  });

  it("won't publish an archive edition with an original results date that isn't real", async () => {
    await organizer();
    const e = await makeEdition("draft", { isArchiveImport: true });
    for (const publishedAt of ["last June", "2021-02-30T12:00"]) {
      expect(await go(() => publishResults(e.id, form({ publishedAt })))).toEqual({
        path: page(e.id),
        hash: "results",
        params: { error: "Pick a real date and time for the original results date, or leave it empty." },
      });
    }
    const [edition] = await (await db()).select().from(schema.editions);
    expect(edition.resultsPublishedAt).toBeNull();
    expect(await auditRows()).toEqual([]);
  });

  it("can hide published results again", async () => {
    await organizer();
    const e = await makeEdition("results");
    expect((await go(() => unpublishResults(e.id))).params.ok).toBe(
      "Results are hidden again. Publishing recomputes them.",
    );
    const [edition] = await (await db()).select().from(schema.editions);
    expect(edition.resultsPublishedAt).toBeNull();
    expect(await lastAudit()).toMatchObject({ action: "results.unpublish" });
  });
});

describe("setCommentHidden", () => {
  it("hides and shows a comment", async () => {
    const user = await organizer();
    const e = await makeEdition("tallying");
    const entry = await makeEntry(e.id);
    const ballot = await makeBallot(e.id, (await makeUser()).id);
    await (await db()).insert(schema.comments).values({ ballotId: ballot.id, entryId: entry.id, body: "Hm" });
    const hidden = async () => (await (await db()).select().from(schema.comments))[0].hiddenBy;

    expect(await go(() => setCommentHidden(e.id, ballot.id, entry.id, true))).toEqual({
      path: page(e.id),
      hash: "comments",
      params: { ok: "Comment hidden.", undo: expect.any(String) },
    });
    expect(await hidden()).toBe(user.id);
    expect((await go(() => setCommentHidden(e.id, ballot.id, entry.id, false))).params.ok).toBe(
      "Comment visible again.",
    );
    expect(await hidden()).toBeNull();
    expect((await auditRows()).map((r) => [r.action, r.targetId])).toEqual([
      ["comment.hide", `${ballot.id}:${entry.id}`],
      ["comment.show", `${ballot.id}:${entry.id}`],
    ]);
  });

  it("only moderates comments on this edition's entries", async () => {
    await organizer();
    const e = await makeEdition("tallying");
    const other = await makeEdition("tallying");
    const elsewhere = await makeEntry(other.id);
    const ballot = await makeBallot(other.id, (await makeUser()).id);
    await (await db()).insert(schema.comments).values({ ballotId: ballot.id, entryId: elsewhere.id, body: "Hm" });

    expect(await go(() => setCommentHidden(e.id, ballot.id, elsewhere.id, true))).toEqual({
      path: page(e.id),
      hash: "comments",
      params: { error: "That entry no longer exists." },
    });
    expect((await (await db()).select().from(schema.comments))[0].hiddenBy).toBeNull();
    expect(await auditRows()).toEqual([]);
  });

  it("says when the comment no longer exists", async () => {
    await organizer();
    const e = await makeEdition("tallying");
    const entry = await makeEntry(e.id);
    expect(await go(() => setCommentHidden(e.id, "gone", entry.id, true))).toEqual({
      path: page(e.id),
      hash: "comments",
      params: { error: "That comment no longer exists." },
    });
    expect(await auditRows()).toEqual([]);
  });
});

describe("mergePeople", () => {
  it("moves team credits over, combining roles on shared teams", async () => {
    await organizer();
    const e = await makeEdition("results");
    const shared = await makeEntry(e.id);
    const onlyFrom = await makeEntry(e.id);
    const from = await makePerson({ displayName: "kaede (typed)" });
    const into = await makePerson({ displayName: "Kaede" });
    await addMember(shared.id, from.id, { roles: ["guitar", "vocals"] });
    await addMember(shared.id, into.id, { roles: ["vocals", "mix"] });
    await addMember(onlyFrom.id, from.id, { roles: ["bass"] });

    expect(await go(() => mergePeople(form({ from: from.id, into: into.id })))).toEqual({
      path: "/organize/people",
      hash: "",
      params: { ok: "Merged “kaede (typed)” into “Kaede”." },
    });
    const members = await (await db()).select().from(schema.entryMembers);
    expect(members.map((m) => [m.entryId, m.personId, [...m.roles].sort()]).sort()).toEqual(
      [
        [shared.id, into.id, ["guitar", "mix", "vocals"]],
        [onlyFrom.id, into.id, ["bass"]],
      ].sort(),
    );
    expect((await (await db()).select().from(schema.people)).map((p) => p.id)).toEqual([into.id]);
    expect(await lastAudit()).toMatchObject({
      action: "people.merge",
      targetId: into.id,
      before: { from: "kaede (typed)" },
      after: { into: "Kaede" },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("keeps the Discord link when only the merged credit had one", async () => {
    await organizer();
    const u = await makeUser();
    const from = await makePerson({ userId: u.id });
    const into = await makePerson();
    await go(() => mergePeople(form({ from: from.id, into: into.id })));
    const [kept] = await (await db()).select().from(schema.people);
    expect(kept).toMatchObject({ id: into.id, userId: u.id });
  });

  it("keeps the target's own Discord link", async () => {
    await organizer();
    const u = await makeUser();
    const from = await makePerson();
    const into = await makePerson({ userId: u.id });
    await go(() => mergePeople(form({ from: from.id, into: into.id })));
    const [kept] = await (await db()).select().from(schema.people);
    expect(kept).toMatchObject({ id: into.id, userId: u.id });
  });

  it("refuses bad picks", async () => {
    await organizer();
    const a = await makePerson({ userId: (await makeUser()).id });
    const b = await makePerson({ userId: (await makeUser()).id });
    const err = async (fd: FormData) => (await go(() => mergePeople(fd))).params.error;
    expect(await err(form())).toBe("Pick two different people.");
    expect(await err(form({ from: a.id }))).toBe("Pick two different people.");
    expect(await err(form({ from: a.id, into: a.id }))).toBe("Pick two different people.");
    expect(await err(form({ from: a.id, into: "gone" }))).toBe("One of those people no longer exists.");
    expect(await err(form({ from: "gone", into: a.id }))).toBe("One of those people no longer exists.");
    expect(await err(form({ from: a.id, into: b.id }))).toBe(
      "Both are linked to Discord accounts, so they're different people.",
    );
    expect(await (await db()).select().from(schema.people)).toHaveLength(2);
  });
});

describe("renamePerson", () => {
  it("renames a credit", async () => {
    await organizer();
    const p = await makePerson({ displayName: "Old" });
    expect(await go(() => renamePerson(p.id, form({ name: " New " })))).toEqual({
      path: "/organize/people",
      hash: "",
      params: { ok: "Name saved." },
    });
    expect((await (await db()).select().from(schema.people))[0].displayName).toBe("New");
    expect(await lastAudit()).toMatchObject({
      action: "people.rename",
      before: { name: "Old" },
      after: { name: "New" },
    });
  });

  it("needs a name", async () => {
    await organizer();
    expect((await go(() => renamePerson("p", form()))).params.error).toBe("A name can't be empty.");
  });

  it("says when the credit no longer exists", async () => {
    await organizer();
    expect((await go(() => renamePerson("gone", form({ name: "x" })))).params.error).toBe(
      "That person no longer exists.",
    );
    expect(await auditRows()).toEqual([]);
  });
});

describe("setSiteRole", () => {
  it("makes members organizers and back", async () => {
    const owner = await organizer("owner");
    const u = await makeUser({ displayName: "Mio" });
    expect(await go(() => setSiteRole(u.id, form({ role: "organizer" })))).toEqual({
      path: "/organize/team",
      hash: "",
      params: { ok: "Mio is now an organizer." },
    });
    expect((await go(() => setSiteRole(u.id, form({ role: "member" })))).params.ok).toBe("Mio is now a member.");
    const [saved] = await (await db()).select().from(schema.users).where(eq(schema.users.id, u.id));
    expect(saved.siteRole).toBe("member");
    expect((await auditRows()).map((r) => [r.actorUserId, r.before, r.after])).toEqual([
      [owner.id, { role: "member" }, { role: "organizer" }],
      [owner.id, { role: "organizer" }, { role: "member" }],
    ]);
  });

  it("refuses unknown roles, self-changes and other owners", async () => {
    const owner = await organizer("owner");
    const other = await makeUser({ siteRole: "owner" });
    const err = async (id: string, role?: string) => (await go(() => setSiteRole(id, form({ role })))).params.error;
    expect(await err(other.id, "owner")).toBe("Unknown role.");
    expect(await err(other.id)).toBe("Unknown role.");
    expect(await err(owner.id, "member")).toBe("You can't change your own role.");
    expect(await err(other.id, "member")).toBe("Owners are set in OWNER_DISCORD_IDS.");
  });

  it("says when the account no longer exists", async () => {
    await organizer("owner");
    expect((await go(() => setSiteRole("gone", form({ role: "member" })))).params.error).toBe(
      "That account no longer exists.",
    );
    expect(await auditRows()).toEqual([]);
  });
});

describe("undoOrganizerAction", () => {
  it("undoes edition settings, rubric, entry, credit, result, award and comment changes", async () => {
    await organizer();
    const e = await makeEdition("draft", {
      theme: "Original",
      description: "Old brief",
      rules: "Old rules",
      isArchiveImport: true,
      announcedAt: new Date("2026-01-01T00:00:00Z"),
    });
    const entry = await makeEntry(e.id, { title: "Song", youtubeId: "dQw4w9WgXcQ", status: "active" });
    const person = await makePerson({ displayName: "Xavier" });

    // 1. edition.update
    const edRes = await go(() => updateEdition(e.id, form({ theme: "Changed", description: "New", rules: "New" })));
    expect(await go(() => undoOrganizerAction(e.id, edRes.params.undo))).toEqual({
      path: page(e.id),
      hash: "settings",
      params: { ok: "Change undone." },
    });
    expect((await (await db()).select().from(schema.editions).where(eq(schema.editions.id, e.id)))[0]).toMatchObject({
      theme: "Original",
      description: "Old brief",
      rules: "Old rules",
      announcedAt: new Date("2026-01-01T00:00:00Z"),
    });

    // 2. criterion.add -> undo deletes it
    const addCritRes = await go(() => addCriterion(e.id, form({ name: "Mix", weight: "1.2" })));
    await go(() => undoOrganizerAction(e.id, addCritRes.params.undo));
    expect(await (await db()).select().from(schema.criteria)).toEqual([]);

    // 3. criterion.update -> undo restores name/description/weight
    const crit = await makeCriterion(e.id, { name: "Vibe", description: "Old desc", weight: 1 });
    const updCritRes = await go(() =>
      updateCriterion(e.id, crit.id, form({ name: "New Vibe", description: "New desc", weight: "2" })),
    );
    await go(() => undoOrganizerAction(e.id, updCritRes.params.undo));
    expect((await (await db()).select().from(schema.criteria))[0]).toMatchObject({
      name: "Vibe",
      description: "Old desc",
      weight: 1,
    });

    // 4. criterion.remove -> undo re-inserts it
    const remCritRes = await go(() => removeCriterion(e.id, crit.id));
    expect(await (await db()).select().from(schema.criteria)).toEqual([]);
    await go(() => undoOrganizerAction(e.id, remCritRes.params.undo));
    expect((await (await db()).select().from(schema.criteria))[0]).toMatchObject({ id: crit.id, name: "Vibe" });

    // 5. entry.status
    const stRes = await go(() => setEntryStatus(e.id, entry.id, form({ status: "hidden" })));
    await go(() => undoOrganizerAction(e.id, stRes.params.undo));
    expect((await (await db()).select().from(schema.entries))[0].status).toBe("active");

    // 6. entry.link
    stubOEmbed(200, { title: "New", author_name: "C", thumbnail_url: "https://img/n.jpg" });
    const linkRes = await go(() => fixEntryLink(e.id, entry.id, form({ youtube: "aqz-KE-bpKQ" })));
    await go(() => undoOrganizerAction(e.id, linkRes.params.undo));
    expect((await (await db()).select().from(schema.entries))[0].youtubeId).toBe("dQw4w9WgXcQ");

    // 7. entry.credit-add, entry.credit-update, entry.credit-remove
    const addCrRes = await go(() => addEntryCredit(e.id, entry.id, form({ personId: person.id, roles: "guitar" })));
    await go(() => undoOrganizerAction(e.id, addCrRes.params.undo));
    expect(await (await db()).select().from(schema.entryMembers)).toEqual([]);

    const member = await addMember(entry.id, person.id, { roles: ["guitar"] });
    const updCrRes = await go(() => addEntryCredit(e.id, entry.id, form({ personId: person.id, roles: "vocals" })));
    await go(() => undoOrganizerAction(e.id, updCrRes.params.undo));
    expect((await (await db()).select().from(schema.entryMembers))[0].roles).toEqual(["guitar"]);

    const remCrRes = await go(() => removeEntryCredit(e.id, entry.id, member.id));
    expect(await (await db()).select().from(schema.entryMembers)).toEqual([]);
    await go(() => undoOrganizerAction(e.id, remCrRes.params.undo));
    expect((await (await db()).select().from(schema.entryMembers))[0]).toMatchObject({
      id: member.id,
      personId: person.id,
      roles: ["guitar"],
    });

    // 8. archive.placement (from null -> undo deletes; from existing -> undo restores)
    const pl1 = await go(() => setManualPlacement(e.id, entry.id, form({ placement: "1", overall: "4.5" })));
    await go(() => undoOrganizerAction(e.id, pl1.params.undo));
    expect(await (await db()).select().from(schema.results)).toEqual([]);

    await go(() => setManualPlacement(e.id, entry.id, form({ placement: "2", overall: "3.9" })));
    const pl2 = await go(() => setManualPlacement(e.id, entry.id, form({ placement: "1", overall: "4.8" })));
    await go(() => undoOrganizerAction(e.id, pl2.params.undo));
    expect((await (await db()).select().from(schema.results))[0]).toMatchObject({ placement: 2, overall: 3.9 });

    // 9. archive.award & award.remove
    const awAdd = await go(() => addManualAward(e.id, form({ label: "Best mix", entryId: entry.id, score: "4.5" })));
    await go(() => undoOrganizerAction(e.id, awAdd.params.undo));
    expect(await (await db()).select().from(schema.awards)).toEqual([]);

    await go(() => addManualAward(e.id, form({ label: "Best mix", entryId: entry.id, score: "4.5" })));
    const [award] = await (await db()).select().from(schema.awards);
    const awRem = await go(() => removeAward(e.id, award.id));
    await go(() => undoOrganizerAction(e.id, awRem.params.undo));
    expect((await (await db()).select().from(schema.awards))[0]).toMatchObject({ id: award.id, score: 4.5 });

    // 10. comment.hide / comment.show
    const ballot = await makeBallot(e.id, (await makeUser()).id);
    await (await db()).insert(schema.comments).values({ ballotId: ballot.id, entryId: entry.id, body: "Nice" });
    const hideRes = await go(() => setCommentHidden(e.id, ballot.id, entry.id, true));
    await go(() => undoOrganizerAction(e.id, hideRes.params.undo));
    expect((await (await db()).select().from(schema.comments))[0].hiddenBy).toBeNull();
  });

  it("refuses missing, already-undone, non-reversible, and cross-edition audit rows", async () => {
    await organizer();
    const e1 = await makeEdition("draft", { isArchiveImport: true });
    const e2 = await makeEdition("draft", { isArchiveImport: true });
    const c2 = await makeCriterion(e2.id, { name: "Mix" });
    const entry2 = await makeEntry(e2.id);

    expect((await go(() => undoOrganizerAction(e1.id, "missing"))).params.error).toBe(
      "That change can no longer be undone.",
    );

    // Already undone.
    const ed1 = await go(() => updateEdition(e1.id, form({ theme: "New" })));
    await go(() => undoOrganizerAction(e1.id, ed1.params.undo));
    expect((await go(() => undoOrganizerAction(e1.id, ed1.params.undo))).params.error).toBe(
      "That change has already been undone.",
    );

    // Cross-edition targets on edition-scoped actions.
    const ed2 = await go(() => updateEdition(e2.id, form({ theme: "Other" })));
    const critAdd2 = await go(() => addCriterion(e2.id, form({ name: "Vibe" })));
    const critUpd2 = await go(() => updateCriterion(e2.id, c2.id, form({ name: "Mix 2" })));
    const critRem2 = await go(() => removeCriterion(e2.id, c2.id));
    const awAdd2 = await go(() => addManualAward(e2.id, form({ label: "Best", entryId: entry2.id })));
    const [aw2] = await (await db()).select().from(schema.awards);
    const awRem2 = await go(() => removeAward(e2.id, aw2.id));

    for (const undoId of [
      ed2.params.undo,
      critAdd2.params.undo,
      critUpd2.params.undo,
      critRem2.params.undo,
      awAdd2.params.undo,
      awRem2.params.undo,
    ]) {
      expect((await go(() => undoOrganizerAction(e1.id, undoId))).params.error).toBe(
        "That change can no longer be undone.",
      );
    }

    // Non-reversible audit row (e.g. results.unpublish).
    await go(() => unpublishResults(e1.id));
    const unpubRow = (await auditRows()).find((r) => r.action === "results.unpublish")!;
    expect((await go(() => undoOrganizerAction(e1.id, unpubRow.id))).params.error).toBe(
      "That change can no longer be undone.",
    );
  });
});
