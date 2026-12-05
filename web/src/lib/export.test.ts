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
import { exportDataset, toCsv } from "./export";

describe("toCsv", () => {
  it("prepends UTF-8 BOM and quotes commas, quotes, and newlines", () => {
    const csv = toCsv(
      ["Title", "Note", "Extra"],
      [
        ["風を切る日々", 'Said "hi", yes\nnow', undefined],
        [null, 42, "ok"],
      ],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toBe('\uFEFFTitle,Note,Extra\r\n風を切る日々,"Said ""hi"", yes\nnow",\r\n,42,ok\r\n');
  });
});

describe("exportDataset", () => {
  it("exports editions, entries, comments, and people while omitting mid-voting scores and comments", async () => {
    const db = await testDb();
    const published = await makeEdition("results", {
      number: 2,
      slug: "beatoff-2",
      theme: "Duality",
      community: "Rat Cave",
      isArchiveImport: true,
      posterUrl: "/posters/beatoff-2.jpg",
      posterTitle: "JamLuRu #2",
      posterArtist: "Omega",
      posterArtistUrl: "https://x.com/omegafumo_",
    });
    const voting = await makeEdition("voting", { number: 4, slug: "beatoff-4", theme: "Midnight" });
    await makeEdition("draft", { number: 5, slug: "beatoff-5", theme: "Empty Draft" });
    const cTheme = await makeCriterion(published.id, { name: "Theme", weight: 1.4, position: 0 });
    await makeCriterion(published.id, { name: "Mix", weight: 1, position: 1 });

    const u = await makeUser({ displayName: "Erikk", username: "erikk" });
    const pLinked = await makePerson({ displayName: "Erikk", userId: u.id });
    const pGuest = await makePerson({ displayName: "Xavier" });
    await makePerson({ displayName: "Uncredited" });

    const eWin = await makeEntry(published.id, { title: "Acting", teamName: "Erikk", ytChannel: "Erikk" });
    const eSecond = await makeEntry(published.id, { title: "Second", teamName: "Xavier", embeddable: false });
    const eVote = await makeEntry(voting.id, { title: "Live Track", teamName: "Live Team" });
    await makeEntry(voting.id, { title: "Live Track 2", teamName: "Live Team 2" });
    await addMember(eWin.id, pLinked.id);
    await addMember(eWin.id, pGuest.id);
    await addMember(eSecond.id, pGuest.id);

    await db.insert(schema.results).values([
      {
        editionId: published.id,
        entryId: eWin.id,
        placement: 1,
        overall: 4.5,
        criterionScores: { [cTheme.id]: 4.8 },
        source: "manual",
      },
      {
        editionId: published.id,
        entryId: eSecond.id,
        placement: 2,
        overall: 4.0,
        criterionScores: {},
        source: "manual",
      },
    ]);
    await db.insert(schema.awards).values([
      { editionId: published.id, entryId: eWin.id, label: "Best theme" },
      { editionId: published.id, entryId: eWin.id, label: "Best mix" },
    ]);

    const ballotPub = await makeBallot(published.id, u.id);
    const ballotVote = await makeBallot(voting.id, u.id);
    await db.insert(schema.comments).values([
      { ballotId: ballotPub.id, entryId: eWin.id, body: "Signed praise", anonymous: false },
      { ballotId: ballotPub.id, entryId: eSecond.id, body: "Hidden anon", anonymous: true, hiddenBy: u.id },
      { ballotId: ballotVote.id, entryId: eVote.id, body: "Secret mid-vote", anonymous: true },
    ]);
    await db.insert(schema.archiveComments).values([
      { entryId: eWin.id, body: "Jose comment", author: "JoseLuRu", position: 0 },
      { entryId: eSecond.id, body: "Anon archive", author: null, position: 1, hiddenBy: u.id },
    ]);

    const eds = (await exportDataset("editions"))!;
    expect(eds.filename).toBe("beatoff-editions.csv");
    expect(eds.csv).toContain("Theme (1.4×); Mix");
    expect(eds.csv).toContain("/posters/beatoff-2.jpg");

    const ents = (await exportDataset("entries"))!;
    expect(ents.filename).toBe("beatoff-entries.csv");
    expect(ents.csv).toContain('Beatoff #2,Duality,active,1,4.5,Acting,Erikk,"Erikk, Xavier"');
    expect(ents.csv).toContain("Best theme; Best mix");
    expect(ents.csv).toContain("Beatoff #4,Midnight,active,,,Live Track,Live Team");

    const comms = (await exportDataset("comments"))!;
    expect(comms.csv).toContain("Signed praise");
    expect(comms.csv).toContain("Jose comment");
    expect(comms.csv).toContain("Anon archive");
    expect(comms.csv).not.toContain("Secret mid-vote");

    const ppl = (await exportDataset("people"))!;
    expect(ppl.csv).toContain("Erikk,Yes,erikk,1,1,#2");
    expect(ppl.csv).toContain("Xavier,No,,2,1,#2");
    expect(ppl.csv).toContain("Uncredited,No,,0,0,");

    // Per-edition export: published shows criterion columns (with weights), voting hides scores.
    const edPub = (await exportDataset("edition", published.id))!;
    expect(edPub.filename).toBe("beatoff-2-data.csv");
    expect(edPub.csv).toContain("Theme (1.4×),Mix (1×),Overall");
    expect(edPub.csv).toContain("4.8,,4.5,Best theme; Best mix");

    const edVote = (await exportDataset("edition", voting.id))!;
    expect(edVote.filename).toBe("beatoff-4-data.csv");
    expect(edVote.csv).not.toContain("Overall");
    expect(edVote.csv).toContain("Live Track,Live Team");

    expect(await exportDataset("edition")).toBeNull();
    expect(await exportDataset("edition", "missing")).toBeNull();
  });

  it("uses plain criterion headers on an edition with equal weights", async () => {
    const ed = await makeEdition("results", { number: 1, slug: "beatoff-1" });
    await makeCriterion(ed.id, { name: "Mix", weight: 1 });
    await makeEntry(ed.id, { title: "Unranked A", teamName: "Solo" });
    await makeEntry(ed.id, { title: "Unranked B", teamName: "Solo 2" });
    const res = (await exportDataset("edition", ed.id))!;
    expect(res.csv).toContain("Mix,Overall");
    expect(res.csv).not.toContain("(1×)");
  });
});
