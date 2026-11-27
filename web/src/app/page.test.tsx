import { makeEdition, makeEntry, schema, testDb } from "../../test/db";
import { renderPage } from "../../test/render";
import { describe, expect, it } from "vitest";
import type { Phase } from "@/lib/phase";
import HomePage from "./page";

const home = () => renderPage(HomePage());

/** Publishes manual results for an edition, with the given winners. */
async function withWinners(editionId: string, ...titles: string[]) {
  const db = await testDb();
  for (const [i, title] of titles.entries()) {
    const e = await makeEntry(editionId, {
      title,
      teamName: `${title} team`,
      youtubeId: `vid${i}xxxxxxx`.slice(0, 11),
    });
    await db.insert(schema.results).values({ editionId, entryId: e.id, placement: 1, source: "manual" });
  }
}

describe("HomePage", () => {
  it("waits for the next edition when there is none", async () => {
    const { getByRole, text } = await home();
    expect(getByRole("heading", { level: 1 }).textContent).toBe("The next Beatoff is on its way");
    expect(text).toContain("No results yet.Editions show up here once their results are published.");
    expect(getByRole("link", { name: "See the full archive" }).getAttribute("href")).toBe("/archive");
  });

  it.each<[Phase, string, string[]]>([
    ["announced", "Submissions open on", ["Read the rules"]],
    ["submissions", "Submissions close on", ["Submit your entry", "Read the rules"]],
    ["review", "Voting opens on", ["Listen to the entries"]],
    ["voting", "Voting closes on", ["Vote now", "Listen to the entries"]],
  ])("shows the %s phase with its countdown and actions", async (phase, countdown, actions) => {
    const e = await makeEdition(phase, { theme: "Night drive", description: "Make it moody." });
    const { getByRole, getAllByRole, body, text } = await home();
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Night drive");
    expect(text).toContain("Make it moody.");
    expect(getByRole("timer").textContent).toContain(countdown);
    expect(
      getAllByRole("link")
        .filter((a) => a.className.startsWith("btn"))
        .map((a) => a.textContent),
    ).toEqual(actions);
    expect(body.querySelector(".hero-edition span")!.className).toBe(
      phase === "submissions" || phase === "voting" ? "live-dot" : "tag",
    );
    expect(getByRole("region", { name: `Beatoff #${e.number} schedule` })).toBeTruthy();
  });

  it("leaves out countdowns whose date isn't set", async () => {
    const cases: [Phase, Partial<typeof schema.editions.$inferInsert>][] = [
      ["announced", { submissionsOpenAt: null }],
      ["submissions", { submissionsCloseAt: null }],
      ["review", { votingOpenAt: null }],
      ["voting", { votingCloseAt: null }],
    ];
    for (const [phase, over] of cases) {
      await (await testDb()).delete(schema.editions);
      await makeEdition(phase, over);
      const { queryByRole, body } = await home();
      expect(queryByRole("timer")).toBeNull();
      expect(body.querySelector(".hero-brief")).toBeNull();
    }
  });

  it("counts the teams that have submitted", async () => {
    const e = await makeEdition("submissions");
    expect((await home()).text).toContain("No teams have submitted yet. Entries go public when submissions close.");
    await makeEntry(e.id);
    expect((await home()).text).toContain("1 team has submitted so far.");
    await makeEntry(e.id);
    expect((await home()).text).toContain("2 teams have submitted so far.");
  });

  it("says the results are being prepared after voting closes", async () => {
    await makeEdition("tallying");
    const { text, queryByRole } = await home();
    expect(text).toContain("Voting is closed. The organizers are getting the results ready.");
    expect(queryByRole("timer")).toBeNull();
  });

  it("features a finished edition and lists it with the past ones", async () => {
    const e = await makeEdition("results", {
      number: 5,
      theme: "Credits",
      resultsPublishedAt: new Date("2026-11-20T00:00:00Z"),
    });
    await withWinners(e.id, "Song A", "Song B");
    const { getByRole, getAllByRole, queryByRole, body } = await home();
    expect(getByRole("link", { name: "See the results" }).getAttribute("href")).toBe(`/editions/${e.slug}/results`);
    expect(queryByRole("region", { name: /schedule/ })).toBeNull();
    const rows = getAllByRole("listitem");
    expect(rows).toHaveLength(1);
    expect(rows[0].querySelector(".edition-meta")!.textContent).toBe("Beatoff #5, November 2026. 2 entries");
    expect(rows[0].querySelector(".edition-winner")!.textContent).toBe(
      "Won by Song A team with “Song A” and Song B team with “Song B”",
    );
    expect(body.querySelector(".thumb img")!.getAttribute("src")).toBe(
      "https://i.ytimg.com/vi/vid0xxxxxxx/hqdefault.jpg",
    );
  });

  it("lists the four newest past editions, without the live one", async () => {
    for (const n of [1, 2, 3, 4, 5]) await makeEdition("results", { number: n });
    await withWinners((await makeEdition("results", { number: 6, isArchiveImport: true })).id, "Old");
    await makeEdition("voting", { number: 9 });
    const { body } = await home();
    const metas = [...body.querySelectorAll(".edition-meta")].map((m) => m.textContent!.split(",")[0]);
    expect(metas).toEqual(["Beatoff #6", "Beatoff #5", "Beatoff #4", "Beatoff #3"]);
    // An edition with no winners has no thumbnail or winner line.
    const noWinner = body.querySelectorAll(".edition-row")[1];
    expect(noWinner.querySelector("img")).toBeNull();
    expect(noWinner.querySelector(".edition-winner")).toBeNull();
  });
});
