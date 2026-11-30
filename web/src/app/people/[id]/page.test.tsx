import { addMember, makeEdition, makeEntry, makePerson, makeUser, schema, testDb } from "@test/db";
import { NotFoundError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import PersonPage, { generateMetadata } from "./page";

const params = (id: string) => ({ params: Promise.resolve({ id }) });
const profile = (id: string) => renderPage(PersonPage(params(id)));

describe("PersonPage", () => {
  it("is titled with the person's name", async () => {
    const p = await makePerson({ displayName: "Kaede" });
    expect(await generateMetadata(params(p.id))).toEqual({ title: "Kaede" });
    expect(await generateMetadata(params("nope"))).toEqual({ title: "Profile" });
  });

  it("404s for an unknown person", async () => {
    await expect(PersonPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("shows a name-only credit with nothing public", async () => {
    const p = await makePerson({ displayName: "Guest" });
    const { getByRole, body, text } = await profile(p.id);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Guest");
    expect(body.querySelector(".profile-head .muted")!.textContent).toBe(
      "No published entries yet. Credited by name, not linked to a Discord account",
    );
    expect(body.querySelector(".avatar-guest")).toBeTruthy();
    expect(text).toContain("Nothing to show yet.");
    expect(getByRole("link", { name: "Browse the archive →" }).getAttribute("href")).toBe("/archive");
  });

  it("lists public entries with roles, awards, placements and wins", async () => {
    const db = await testDb();
    const u = await makeUser({ avatar: "hash" });
    const p = await makePerson({ userId: u.id, displayName: "Kaede" });
    const won = await makeEdition("results", { number: 1, theme: "First" });
    const voting = await makeEdition("voting", { number: 2, theme: "Second" });
    const a = await makeEntry(won.id, { title: "Winner", teamName: "Team W" });
    const b = await makeEntry(voting.id, { title: "Pending", teamName: "Team P" });
    await addMember(a.id, p.id, { roles: ["guitar", "mix"] });
    await addMember(b.id, p.id);
    await db.insert(schema.results).values({ editionId: won.id, entryId: a.id, placement: 1, source: "computed" });
    await db.insert(schema.awards).values({ editionId: won.id, entryId: a.id, label: "Best mix" });

    const { body, getByRole } = await profile(p.id);
    expect(body.querySelector(".profile-head .muted")!.textContent).toBe("2 entries, 1 win");
    expect(body.querySelector(".avatar img")!.getAttribute("src")).toContain(
      `/avatars/${u.discordId}/hash.png?size=160`,
    );
    const rows = [...body.querySelectorAll("tbody tr")].map((tr) =>
      [...tr.querySelectorAll("td")].map((td) => td.textContent),
    );
    expect(rows).toEqual([
      ["Beatoff #2Second", "PendingTeam P", "", "–"],
      ["Beatoff #1First", "WinnerTeam WBest mix", "Guitar, mix", "1st"],
    ]);
    expect(getByRole("link", { name: "Winner" }).getAttribute("href")).toBe(`/entries/${a.id}`);
    expect(getByRole("link", { name: "Beatoff #1" }).getAttribute("href")).toBe(`/editions/${won.slug}`);
  });

  it("counts a single entry and several wins", async () => {
    const db = await testDb();
    const p = await makePerson({ userId: (await makeUser()).id });
    const one = await makeEdition("results");
    const e1 = await makeEntry(one.id);
    await addMember(e1.id, p.id);
    expect((await profile(p.id)).body.querySelector(".profile-head .muted")!.textContent).toBe("1 entry");

    const two = await makeEdition("results");
    const e2 = await makeEntry(two.id);
    await addMember(e2.id, p.id);
    await db.insert(schema.results).values([
      { editionId: one.id, entryId: e1.id, placement: 1, source: "manual" },
      { editionId: two.id, entryId: e2.id, placement: 1, source: "manual" },
    ]);
    expect((await profile(p.id)).body.querySelector(".profile-head .muted")!.textContent).toBe("2 entries, 2 wins");
  });
});
