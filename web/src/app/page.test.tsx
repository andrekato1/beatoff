import { makeCriterion, makeEdition, makeEntry, schema, testDb } from "@test/db";
import { renderPage } from "@test/render";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Phase } from "@/lib/phase";
import HomePage, { generateMetadata } from "./page";

const home = (searchParams?: Promise<{ phase?: string }>) => renderPage(HomePage({ searchParams }));

/** Publishes manual or computed results for an edition, with the given titles in placement order. */
async function withRankedEntries(editionId: string, rows: { title: string; placement: number; overall?: number }[]) {
  const db = await testDb();
  const created = [];
  for (const [i, row] of rows.entries()) {
    const e = await makeEntry(editionId, {
      title: row.title,
      teamName: `${row.title} team`,
      youtubeId: `vid${i}xxxxxxx`.slice(0, 11),
    });
    await db.insert(schema.results).values({
      editionId,
      entryId: e.id,
      placement: row.placement,
      overall: row.overall ?? null,
      source: row.overall !== undefined ? "computed" : "manual",
    });
    created.push(e);
  }
  return created;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("HomePage", () => {
  it("waits for the next edition when there is none", async () => {
    expect(await generateMetadata()).toEqual({});
    const { getByRole, text } = await home();
    expect(getByRole("heading", { level: 1 }).textContent).toBe("The next Beatoff is on its way");
    expect(text).toContain("No results yet.Entries from past editions show up here once their results are published.");
    expect(getByRole("link", { name: "See the full archive" }).getAttribute("href")).toBe("/archive");
  });

  it("renders the edition poster as a hero backdrop and Open Graph image when configured", async () => {
    await makeEdition("submissions", {
      number: 4,
      theme: "Midnight",
      description: "",
      posterUrl: "/posters/beatoff-4.jpg",
    });
    expect(await generateMetadata()).toMatchObject({
      title: "Beatoff #4: Midnight",
      description: "Beatoff, the music-making event of the JoseLuRu Discord community.",
      openGraph: { images: [{ url: "/posters/beatoff-4.jpg" }] },
      twitter: { card: "summary_large_image", images: ["/posters/beatoff-4.jpg"] },
    });
    const { body } = await home();
    expect(body.querySelector('img[src="/posters/beatoff-4.jpg"]')).toBeTruthy();

    await makeEdition("results", {
      number: 5,
      theme: "Daybreak",
      description: "Write a sunrise opener.",
      posterUrl: "/posters/beatoff-5.jpg",
    });
    expect(await generateMetadata()).toMatchObject({
      title: "Beatoff #5: Daybreak",
      description: "Write a sunrise opener.",
    });
    const { body: resultsBody } = await home();
    expect(resultsBody.querySelector('img[src="/posters/beatoff-5.jpg"]')).toBeTruthy();
  });

  it.each<[Phase, string, string[]]>([
    ["announced", "Submissions open on", ["Read the rules"]],
    ["submissions", "Submissions close on", ["Submit your entry", "Read the rules"]],
    ["review", "Voting opens on", ["Read the rules"]],
    ["voting", "Voting closes on", ["Vote now", "Listen to the entries"]],
  ])(
    "shows the %s phase with its countdown, actions, and no redundant top header",
    async (phase, countdown, actions) => {
      const e = await makeEdition(phase, { theme: "Midnight", description: "Make it moody." });
      const { getByRole, getAllByRole, body, text } = await home();
      expect(getByRole("heading", { level: 1 }).textContent).toBe("Midnight");
      expect(text).toContain("Make it moody.");
      expect(text).not.toContain("A JLR community event");
      expect(getByRole("timer").textContent).toContain(countdown);
      expect(
        getAllByRole("link")
          .filter((a) => a.hasAttribute("data-action"))
          .map((a) => a.textContent),
      ).toEqual(actions);
      expect(body.querySelector("[data-live]") !== null).toBe(phase === "submissions" || phase === "voting");
      expect(getByRole("region", { name: `Beatoff #${e.number} schedule` })).toBeTruthy();
      expect(body.querySelector("#how-title") !== null).toBe(phase === "announced" || phase === "submissions");
    },
  );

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
      expect(body.querySelector("[data-brief]")).toBeNull();
    }
  });

  it("renders rules and judging criteria directly inside the announced hero", async () => {
    const e = await makeEdition("announced", { theme: "Midnight", rules: "One entry per team." });
    await makeCriterion(e.id, { name: "Originality", position: 0 });
    const { getByRole, text } = await home();
    expect(getByRole("region", { name: "Edition brief and rules" })).toBeTruthy();
    expect(text).toContain("One entry per team.");
    expect(text).toContain("Originality");
  });

  it("counts the teams that have submitted inside the submissions hero", async () => {
    const e = await makeEdition("submissions");
    expect((await home()).text).toContain("No teams have submitted yet. Entries go public when submissions close.");
    await makeEntry(e.id);
    expect((await home()).text).toContain("1 team has submitted so far.");
    await makeEntry(e.id);
    expect((await home()).text).toContain("2 teams have submitted so far.");
  });

  it("shows locked-in review counts without exposing entries during review", async () => {
    const e = await makeEdition("review");
    await makeEntry(e.id, { title: "Secret Track" });
    const first = await home();
    expect(first.getByRole("region", { name: "Review status" })).toBeTruthy();
    expect(first.text).toContain("Entry in review");
    expect(first.text).not.toContain("Secret Track");
    expect(first.text).not.toContain("Listen to the entries");

    await makeEntry(e.id, { title: "Second Secret" });
    expect((await home()).text).toContain("Entries in review");
  });

  it("features a playable entry in the voting hero and lists all tracks below", async () => {
    const e = await makeEdition("voting");
    await makeEntry(e.id, { title: "Sakura Protocol", teamName: "Velvet Capo" });
    const one = await home();
    expect(one.getByRole("region", { name: "Featured track in voting" })).toBeTruthy();
    expect(one.getByRole("region", { name: "Entries in voting" })).toBeTruthy();
    expect(one.text).toContain("1 track on the ballot");
    expect(one.text).toContain("Sakura Protocol");

    await makeEntry(e.id, { title: "Mecha Heartbeat", teamName: "Mochi" });
    expect((await home()).text).toContain("2 tracks on the ballot");
  });

  it("says the results are being prepared after voting closes", async () => {
    const e = await makeEdition("tallying");
    await makeEntry(e.id);
    const { text, queryByRole, getByRole } = await home();
    expect(getByRole("region", { name: "Tallying status" })).toBeTruthy();
    expect(text).toContain("Voting is closed. The organizers are getting the results ready.");
    expect(text).toContain("Entry in the running");
    expect(queryByRole("timer")).toBeNull();

    await makeEntry(e.id);
    expect((await home()).text).toContain("Entries in the running");
  });

  it("features the #1 winner in the hero, shows podium standings below, and excludes current edition from the archive reel", async () => {
    const older = await makeEdition("results", { number: 3, theme: "Last Train" });
    await withRankedEntries(older.id, [{ title: "Older Song", placement: 1 }]);

    const e = await makeEdition("results", {
      number: 5,
      theme: "Credits",
      resultsPublishedAt: new Date("2026-11-20T00:00:00Z"),
    });
    const [a] = await withRankedEntries(e.id, [
      { title: "Song A", placement: 1, overall: 4.75 },
      { title: "Song B", placement: 1 },
      { title: "Song C", placement: 3, overall: 3.5 },
    ]);
    await (await testDb()).insert(schema.awards).values({ editionId: e.id, entryId: a.id, label: "Best originality" });

    const { getByRole, queryByRole, text } = await home();
    expect(getByRole("link", { name: "See the results" }).getAttribute("href")).toBe(`/editions/${e.slug}/results`);
    expect(queryByRole("region", { name: /schedule/ })).toBeNull();
    expect(getByRole("region", { name: "Winning entry" })).toBeTruthy();
    expect(getByRole("region", { name: "Results podium" })).toBeTruthy();
    expect(text).toContain("Overall 4.75 / 5");
    expect(text).toContain("#1 Joint winner");
    expect(text).toContain("#3");
    expect(text).toContain("Song C");
    expect(text).toContain("Best originality");
    const reel = getByRole("region", { name: "Past entries video feed" });
    expect(reel.textContent).toContain("Older Song");
    expect(reel.textContent).not.toContain("Song A");
  });

  it("handles a results edition with a single uncomputed winner or no ranked rows yet", async () => {
    const e = await makeEdition("results", { number: 2, theme: "Empty" });
    expect((await home()).text).toContain("Results are live on the edition results page.");

    await withRankedEntries(e.id, [{ title: "Solo Winner", placement: 1 }]);
    const { getByRole, queryByRole, text } = await home();
    expect(getByRole("region", { name: "Winning entry" })).toBeTruthy();
    expect(text).toContain("Solo Winner");
    // No tied winners, runners-up, or awards -> omits the redundant podium band below the marquee.
    expect(queryByRole("region", { name: "Results podium" })).toBeNull();
  });

  it("supports the dev-only phase preview bar and synthetic results podium", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const e = await makeEdition("voting", { number: 4, theme: "Midnight" });
    await makeEntry(e.id, { title: "Preview Track", teamName: "Dev Team" });

    const { getByRole, text } = await home(Promise.resolve({ phase: "results" }));
    expect(getByRole("complementary", { name: "Phase preview" })).toBeTruthy();
    expect(getByRole("region", { name: "Winning entry" })).toBeTruthy();
    expect(text).toContain("Preview Track");

    // Without ?phase=, dev mode renders the live phase and still shows the preview bar.
    const live = await home();
    expect(live.getByRole("complementary", { name: "Phase preview" })).toBeTruthy();
    expect(live.getByRole("region", { name: "Featured track in voting" })).toBeTruthy();
  });
});
