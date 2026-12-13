import {
  addMember,
  makeBallot,
  makeCriterion,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  testDb,
} from "@test/db";
import { describe, expect, it } from "vitest";
import {
  getArchive,
  getComments,
  getCriteria,
  getCurrentEdition,
  getEditionById,
  getEditionBySlug,
  getEditionEntries,
  getEditionPosters,
  getEntry,
  getMyEntries,
  getPastEntries,
  getPerson,
  getPersonForUser,
  getPublishedResults,
  listEditions,
} from "./data";

describe("editions", () => {
  it("lists editions newest first, with their phase", async () => {
    await makeEdition("results", { number: 1 });
    await makeEdition("voting", { number: 3 });
    await makeEdition("draft", { number: 2 });
    expect((await listEditions()).map((e) => [e.number, e.phase])).toEqual([
      [3, "voting"],
      [2, "draft"],
      [1, "results"],
    ]);
  });

  it("finds an edition by slug or ID", async () => {
    const e = await makeEdition("review");
    expect(await getEditionBySlug(e.slug)).toMatchObject({ id: e.id, phase: "review" });
    expect(await getEditionById(e.id)).toMatchObject({ slug: e.slug, phase: "review" });
    expect(await getEditionBySlug("nope")).toBeNull();
    expect(await getEditionById("nope")).toBeNull();
  });

  it("makes the newest public, non-archive edition current", async () => {
    await makeEdition("results", { number: 1 });
    const live = await makeEdition("submissions", { number: 2 });
    await makeEdition("results", { number: 3, isArchiveImport: true });
    await makeEdition("draft", { number: 4 });
    expect((await getCurrentEdition())?.id).toBe(live.id);
  });

  it("falls back to an archive edition, then to nothing", async () => {
    expect(await getCurrentEdition()).toBeNull();
    await makeEdition("draft", { number: 2 });
    expect(await getCurrentEdition()).toBeNull();
    const archive = await makeEdition("results", { number: 1, isArchiveImport: true });
    expect((await getCurrentEdition())?.id).toBe(archive.id);
  });
});

describe("getCriteria", () => {
  it("orders by position, then name", async () => {
    const e = await makeEdition();
    await makeCriterion(e.id, { name: "Mix", position: 1 });
    await makeCriterion(e.id, { name: "Bass", position: 1 });
    await makeCriterion(e.id, { name: "Theme", position: 0 });
    await makeCriterion((await makeEdition()).id, { name: "Other edition" });
    expect((await getCriteria(e.id)).map((c) => c.name)).toEqual(["Theme", "Bass", "Mix"]);
  });
});

describe("entries and teams", () => {
  it("attaches team members in the order they joined, with Discord details when linked", async () => {
    const e = await makeEdition();
    const user = await makeUser({ avatar: "hash" });
    const entry = await makeEntry(e.id, { captainUserId: user.id });
    const linked = await makePerson({ userId: user.id, displayName: "Linked" });
    const plain = await makePerson({ displayName: "Plain" });
    const m1 = await addMember(entry.id, linked.id, { roles: ["guitar"], createdAt: new Date("2026-01-01") });
    const m2 = await addMember(entry.id, plain.id, { createdAt: new Date("2026-01-02") });
    const empty = await makeEntry(e.id);

    const [withTeam, noTeam] = await getEditionEntries(e.id);
    expect(withTeam.id).toBe(entry.id);
    expect(withTeam.members).toEqual([
      {
        membershipId: m1.id,
        personId: linked.id,
        displayName: "Linked",
        roles: ["guitar"],
        userId: user.id,
        discordId: user.discordId,
        avatar: "hash",
        conflictApprovedBy: null,
      },
      {
        membershipId: m2.id,
        personId: plain.id,
        displayName: "Plain",
        roles: [],
        userId: null,
        discordId: null,
        avatar: null,
        conflictApprovedBy: null,
      },
    ]);
    expect(noTeam).toMatchObject({ id: empty.id, members: [] });
  });

  it("hides inactive entries unless asked", async () => {
    const e = await makeEdition();
    const active = await makeEntry(e.id);
    const hidden = await makeEntry(e.id, { status: "hidden" });
    const dq = await makeEntry(e.id, { status: "disqualified" });
    expect((await getEditionEntries(e.id)).map((x) => x.id)).toEqual([active.id]);
    expect((await getEditionEntries(e.id, { includeInactive: true })).map((x) => x.id).sort()).toEqual(
      [active.id, hidden.id, dq.id].sort(),
    );
    expect(await getEditionEntries((await makeEdition()).id)).toEqual([]);
  });

  it("gets one entry with its team", async () => {
    const entry = await makeEntry((await makeEdition()).id);
    await addMember(entry.id, (await makePerson()).id);
    expect((await getEntry(entry.id))?.members).toHaveLength(1);
    expect(await getEntry("nope")).toBeNull();
  });
});

describe("people", () => {
  it("finds the credit linked to a user", async () => {
    const u = await makeUser();
    const p = await makePerson({ userId: u.id });
    expect((await getPersonForUser(u.id))?.id).toBe(p.id);
    expect(await getPersonForUser((await makeUser()).id)).toBeNull();
  });

  it("finds the entries a user captains or plays on, in one edition", async () => {
    const e = await makeEdition();
    const u = await makeUser();
    const captained = await makeEntry(e.id, { captainUserId: u.id });
    const playsOn = await makeEntry(e.id);
    await makeEntry(e.id);
    await addMember(playsOn.id, (await makePerson({ userId: u.id })).id);
    const elsewhere = await makeEntry((await makeEdition()).id, { captainUserId: u.id });

    expect((await getMyEntries(e.id, u.id)).map((x) => x.id).sort()).toEqual([captained.id, playsOn.id].sort());
    expect((await getMyEntries(elsewhere.editionId, u.id)).map((x) => x.id)).toEqual([elsewhere.id]);
  });

  it("finds captained entries for a user with no credit or no team", async () => {
    const e = await makeEdition();
    const noCredit = await makeUser();
    const entry = await makeEntry(e.id, { captainUserId: noCredit.id });
    expect((await getMyEntries(e.id, noCredit.id)).map((x) => x.id)).toEqual([entry.id]);

    const creditOnly = await makeUser();
    await makePerson({ userId: creditOnly.id });
    expect(await getMyEntries(e.id, creditOnly.id)).toEqual([]);
  });
});

describe("getPublishedResults", () => {
  it("ranks by placement, then team name, with awards by label", async () => {
    const e = await makeEdition("results");
    const db = await testDb();
    const zeta = await makeEntry(e.id, { teamName: "Zeta" });
    const alpha = await makeEntry(e.id, { teamName: "Alpha" });
    const third = await makeEntry(e.id, { teamName: "Beta" });
    await addMember(alpha.id, (await makePerson()).id);
    await db.insert(schema.results).values([
      { editionId: e.id, entryId: third.id, placement: 3, overall: 2, source: "computed" },
      {
        editionId: e.id,
        entryId: zeta.id,
        placement: 1,
        overall: 4.5,
        criterionScores: { c: 4.5 },
        source: "computed",
      },
      { editionId: e.id, entryId: alpha.id, placement: 1, overall: 4.5, source: "computed" },
    ]);
    await db.insert(schema.awards).values([
      { editionId: e.id, entryId: zeta.id, label: "Best mix" },
      { editionId: e.id, entryId: alpha.id, label: "Best bass" },
    ]);

    const { ranked, awards } = await getPublishedResults(e.id);
    expect(ranked.map((r) => [r.teamName, r.placement, r.overall, r.members.length])).toEqual([
      ["Alpha", 1, 4.5, 1],
      ["Zeta", 1, 4.5, 0],
      ["Beta", 3, 2, 0],
    ]);
    expect(ranked[1].criterionScores).toEqual({ c: 4.5 });
    expect(awards.map((a) => a.label)).toEqual(["Best bass", "Best mix"]);
  });

  it("is empty before anything is published", async () => {
    expect(await getPublishedResults((await makeEdition()).id)).toEqual({ ranked: [], awards: [] });
  });
});

describe("getComments", () => {
  it("shows visible comments from submitted ballots, without names when anonymous", async () => {
    const e = await makeEdition("results");
    const entry = await makeEntry(e.id);
    const other = await makeEntry(e.id);
    const db = await testDb();
    const named = await makeBallot(e.id, (await makeUser({ displayName: "Mio" })).id);
    const anon = await makeBallot(e.id, (await makeUser()).id);
    const draft = await makeBallot(e.id, (await makeUser()).id, [], false);
    const mod = await makeUser();
    await db.insert(schema.comments).values([
      { ballotId: named.id, entryId: entry.id, body: "Great bass" },
      { ballotId: anon.id, entryId: entry.id, body: "Loved it", anonymous: true },
      { ballotId: anon.id, entryId: other.id, body: "Rude", hiddenBy: mod.id },
      { ballotId: draft.id, entryId: entry.id, body: "Not submitted" },
    ]);
    await db.insert(schema.archiveComments).values([
      { entryId: entry.id, body: "Absolute cinema", author: "JoseLuRu", position: 1 },
      { entryId: entry.id, body: "Banger track", author: null, position: 0 },
      { entryId: other.id, body: "Hidden archive", author: null, position: 0, hiddenBy: mod.id },
    ]);

    const comments = await getComments([entry.id, other.id]);
    expect(comments).toHaveLength(4);
    expect(comments).toEqual(
      expect.arrayContaining([
        { entryId: entry.id, body: "Great bass", author: "Mio" },
        { entryId: entry.id, body: "Loved it", author: null },
        { entryId: entry.id, body: "Banger track", author: null },
        { entryId: entry.id, body: "Absolute cinema", author: "JoseLuRu" },
      ]),
    );
  });

  it("skips the query with no entries", async () => {
    expect(await getComments([])).toEqual([]);
  });
});

describe("getArchive", () => {
  it("lists editions with results, newest first, with winners and active entry counts", async () => {
    const db = await testDb();
    const old = await makeEdition("results", { number: 1 });
    const recent = await makeEdition("results", { number: 2 });
    await makeEdition("voting", { number: 3 });

    const w1 = await makeEntry(old.id, { teamName: "Old winner" });
    const w2 = await makeEntry(old.id, { teamName: "Tied winner" });
    const second = await makeEntry(old.id);
    await makeEntry(old.id, { status: "hidden" });
    await db.insert(schema.results).values([
      { editionId: old.id, entryId: w1.id, placement: 1, source: "manual" },
      { editionId: old.id, entryId: w2.id, placement: 1, source: "manual" },
      { editionId: old.id, entryId: second.id, placement: 2, source: "manual" },
    ]);

    const archive = await getArchive();
    expect(archive.map((a) => a.edition.number)).toEqual([2, 1]);
    expect(archive[0]).toMatchObject({ edition: { id: recent.id }, winners: [], entryCount: 0 });
    expect(archive[1].winners.map((w) => w.teamName).sort()).toEqual(["Old winner", "Tied winner"]);
    expect(archive[1].entryCount).toBe(3);
  });
});

describe("getEditionPosters", () => {
  it("returns public editions with posters newest first and excludes drafts or posterless editions", async () => {
    await makeEdition("draft", { number: 5, posterUrl: "/posters/secret.jpg" });
    await makeEdition("voting", {
      number: 4,
      theme: "Midnight",
      posterUrl: "/posters/beatoff-4.jpg",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
    });
    await makeEdition("results", {
      number: 3,
      theme: "Last Train",
      posterUrl: "/posters/beatoff-3.jpg",
      posterTitle: "After Hours",
    });
    await makeEdition("results", { number: 1, theme: "Free theme" });

    const posters = await getEditionPosters();
    expect(posters.map((p) => p.number)).toEqual([4, 3]);
    expect(posters[0]).toMatchObject({
      posterUrl: "/posters/beatoff-4.jpg",
      posterTitle: null,
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
    });
    expect(posters[1]).toMatchObject({ posterTitle: "After Hours" });
  });
});

describe("getPastEntries", () => {
  it("returns active entries from published editions with team members and placements", async () => {
    expect(await getPastEntries()).toEqual([]);

    const db = await testDb();
    const done = await makeEdition("results", { number: 2, theme: "Last Train" });
    const live = await makeEdition("voting", { number: 3 });

    const first = await makeEntry(done.id, { title: "Track 1", teamName: "Alpha" });
    const unranked = await makeEntry(done.id, { title: "Track 2", teamName: "Beta" });
    await makeEntry(done.id, { title: "Private Track", embeddable: false });
    await makeEntry(done.id, { status: "hidden" });
    await makeEntry(live.id, { title: "Live Track" });

    await addMember(first.id, (await makePerson({ displayName: "Kaede" })).id, { roles: ["guitar"] });
    await db.insert(schema.results).values({ editionId: done.id, entryId: first.id, placement: 1, source: "manual" });

    const past = await getPastEntries();
    expect(past).toHaveLength(2);
    expect(past[0]).toMatchObject({
      id: first.id,
      title: "Track 1",
      teamName: "Alpha",
      editionNumber: 2,
      editionSlug: done.slug,
      editionTheme: "Last Train",
      placement: 1,
    });
    expect(past[0].members.map((m) => m.displayName)).toEqual(["Kaede"]);
    expect(past[1]).toMatchObject({ id: unranked.id, title: "Track 2", placement: null, members: [] });
    // Excluding the edition filters out all of its entries.
    expect(await getPastEntries(done.id)).toEqual([]);
  });
});

describe("getPerson", () => {
  it("returns null for an unknown person", async () => {
    expect(await getPerson("nope")).toBeNull();
  });

  it("shows credits only from public editions, with placements once results are out", async () => {
    const db = await testDb();
    const u = await makeUser();
    const p = await makePerson({ userId: u.id });

    const done = await makeEdition("results", { number: 1 });
    const voting = await makeEdition("voting", { number: 2 });
    const tallying = await makeEdition("tallying", { number: 3 });
    const open = await makeEdition("submissions", { number: 4 });

    const won = await makeEntry(done.id);
    const voted = await makeEntry(voting.id);
    const counted = await makeEntry(tallying.id);
    const secret = await makeEntry(open.id);
    const hidden = await makeEntry(done.id, { status: "hidden" });
    for (const entry of [won, voted, counted, secret, hidden]) await addMember(entry.id, p.id, { roles: ["keys"] });

    await db.insert(schema.results).values([
      { editionId: done.id, entryId: won.id, placement: 1, source: "computed" },
      // A stale placement on an edition that isn't showing results must stay hidden.
      { editionId: tallying.id, entryId: counted.id, placement: 2, source: "computed" },
    ]);
    await db.insert(schema.awards).values({ editionId: done.id, entryId: won.id, label: "Best keys" });

    const result = await getPerson(p.id);
    expect(result?.person.id).toBe(p.id);
    expect(result?.user?.id).toBe(u.id);
    expect(result?.credits.map((c) => [c.edition.number, c.placement, c.roles, c.awards.map((a) => a.label)])).toEqual([
      [3, null, ["keys"], []],
      [2, null, ["keys"], []],
      [1, 1, ["keys"], ["Best keys"]],
    ]);
  });

  it("works for a name-only credit with nothing public", async () => {
    const p = await makePerson();
    await addMember((await makeEntry((await makeEdition("submissions")).id)).id, p.id);
    expect(await getPerson(p.id)).toEqual({ person: p, user: null, credits: [] });
  });
});
