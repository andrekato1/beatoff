import {
  addMember,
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
import { NotFoundError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it, vi } from "vitest";
import { getEditionById } from "@/lib/data";
import EntryPage, { generateMetadata } from "./page";

// Real data functions; getEditionById can be made to miss, which the database alone can't do.
vi.mock("@/lib/data", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/data")>();
  return { ...mod, getEditionById: vi.fn(mod.getEditionById) };
});

const params = (id: string) => ({ params: Promise.resolve({ id }) });
const entryPage = (id: string) => renderPage(EntryPage(params(id)));

describe("EntryPage", () => {
  it("is titled with the song and team", async () => {
    const e = await makeEntry((await makeEdition("voting")).id, { title: "Song", teamName: "Band" });
    expect(await generateMetadata(params(e.id))).toEqual({ title: "Song by Band" });
    expect(await generateMetadata(params("nope"))).toEqual({ title: "Entry" });
  });

  it("404s for a missing entry or edition", async () => {
    await expect(EntryPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
    const e = await makeEntry((await makeEdition("voting")).id);
    vi.mocked(getEditionById).mockResolvedValueOnce(null);
    await expect(EntryPage(params(e.id))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("keeps entries private before voting opens, except from the team and organizers", async () => {
    const e = await makeEntry((await makeEdition("review")).id, { captainUserId: (await makeUser()).id });
    await expect(EntryPage(params(e.id))).rejects.toBeInstanceOf(NotFoundError);
    await signIn(await makeUser());
    await expect(EntryPage(params(e.id))).rejects.toBeInstanceOf(NotFoundError);

    const member = await makeUser();
    await addMember(e.id, (await makePerson({ userId: member.id })).id);
    await signIn(member);
    expect((await entryPage(e.id)).getByRole("heading", { level: 1 })).toBeTruthy();

    await signIn(await makeUser({ siteRole: "organizer" }));
    expect((await entryPage(e.id)).getByRole("heading", { level: 1 })).toBeTruthy();
  });

  it("lets the captain see their entry, and hides disqualified entries from the public", async () => {
    const captain = await makeUser();
    const e = await makeEntry((await makeEdition("voting")).id, { captainUserId: captain.id, status: "disqualified" });
    await expect(EntryPage(params(e.id))).rejects.toBeInstanceOf(NotFoundError);
    await signIn(captain);
    const { body } = await entryPage(e.id);
    expect(body.querySelector(".tag-warn")!.textContent).toBe("disqualified");
  });

  it("shows a public entry with its team, description and notes", async () => {
    const edition = await makeEdition("voting", { number: 4 });
    const e = await makeEntry(edition.id, {
      title: "Song",
      teamName: "Band",
      description: "About it",
      notes: "Thanks",
      ytChannel: "Band Channel",
      youtubeId: "dQw4w9WgXcQ",
    });
    const p = await makePerson({ displayName: "Kaede" });
    await addMember(e.id, p.id, { roles: ["guitar", "vocals"] });
    await addMember(e.id, (await makePerson({ displayName: "Ruu" })).id);

    const { getByRole, body, queryByRole } = await entryPage(e.id);
    expect(getByRole("link", { name: "Beatoff #4" }).getAttribute("href")).toBe(`/editions/${edition.slug}`);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Song");
    expect(body.querySelector(".page-lede")!.textContent).toBe("by Band");
    expect(getByRole("link", { name: "Watch on YouTube (Band Channel)" }).getAttribute("href")).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect([...body.querySelectorAll(".sr-member")].map((m) => m.textContent)).toEqual([
      "Kaede (guitar, vocals)",
      "Ruu",
    ]);
    expect(getByRole("link", { name: "Kaede" }).getAttribute("href")).toBe(`/people/${p.id}`);
    expect([...body.querySelectorAll(".prose")].map((m) => m.textContent)).toEqual(["About it", "Thanks"]);
    expect(getByRole("heading", { name: "From the team" })).toBeTruthy();
    expect(body.querySelector(".tag")).toBeNull();
    expect(queryByRole("heading", { name: "Scores" })).toBeNull();
  });

  it("leaves out empty extras", async () => {
    const e = await makeEntry((await makeEdition("voting")).id);
    const { getByRole, body, queryByRole } = await entryPage(e.id);
    expect(getByRole("link", { name: "Watch on YouTube" })).toBeTruthy();
    expect(body.querySelector(".prose")).toBeNull();
    expect(queryByRole("heading", { name: "From the team" })).toBeNull();
  });

  it("shows placement, scores and comments once results are out", async () => {
    const db = await testDb();
    const edition = await makeEdition("results");
    const mix = await makeCriterion(edition.id, { name: "Mix", position: 0 });
    await makeCriterion(edition.id, { name: "Vibe", position: 1 });
    const e = await makeEntry(edition.id);
    await db.insert(schema.results).values({
      editionId: edition.id,
      entryId: e.id,
      placement: 2,
      overall: 3.5,
      criterionScores: { [mix.id]: 4 },
      source: "computed",
    });
    const ballot = await makeBallot(edition.id, (await makeUser({ displayName: "Mio" })).id);
    const anon = await makeBallot(edition.id, (await makeUser()).id);
    await db.insert(schema.comments).values([
      { ballotId: ballot.id, entryId: e.id, body: "Nice" },
      { ballotId: anon.id, entryId: e.id, body: "Wow", anonymous: true },
    ]);

    const { body, getByRole } = await entryPage(e.id);
    expect(body.querySelector(".tag-ok")!.textContent).toBe("2nd place");
    expect(getByRole("link", { name: "Edition results" }).getAttribute("href")).toBe(
      `/editions/${edition.slug}/results`,
    );
    expect(getByRole("heading", { name: "Scores" })).toBeTruthy();
    expect([...body.querySelectorAll("tbody tr")].map((tr) => tr.textContent)).toEqual([
      "Mix4.00",
      "Vibe–",
      "Overall3.50",
    ]);
    expect([...body.querySelectorAll("blockquote")].map((q) => q.textContent)).toEqual(
      expect.arrayContaining(["NiceMio", "WowAnonymous"]),
    );
  });

  it("skips the score table without a rubric, and the place without a result", async () => {
    const db = await testDb();
    const edition = await makeEdition("results");
    const ranked = await makeEntry(edition.id);
    const unranked = await makeEntry(edition.id);
    await db
      .insert(schema.results)
      .values({ editionId: edition.id, entryId: ranked.id, placement: 1, source: "manual" });

    const r = await entryPage(ranked.id);
    expect(r.body.querySelector(".tag-ok")!.textContent).toBe("1st place");
    expect(r.queryByRole("heading", { name: "Scores" })).toBeNull();
    expect(r.queryByRole("heading", { name: "Comments from voters" })).toBeNull();

    await makeCriterion(edition.id, { name: "Theme", weight: 1.4, position: 0 });
    const u = await entryPage(unranked.id);
    expect(u.body.querySelector(".tag-ok")).toBeNull();
    expect(u.queryByRole("heading", { name: "Scores" })).toBeNull();

    const weightedEntry = await makeEntry(edition.id, { notes: "Notes only" });
    await db.insert(schema.results).values({
      editionId: edition.id,
      entryId: weightedEntry.id,
      placement: 1,
      overall: 4.5,
      source: "computed",
    });
    const w = await entryPage(weightedEntry.id);
    expect(w.text).toContain("Theme");
    expect(w.text).not.toContain("1.4×");
    expect(w.text).toContain("Notes only");
  });
});
