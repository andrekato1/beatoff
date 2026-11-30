import { makeEdition, makeEntry, schema, testDb } from "@test/db";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import ArchivePage, { metadata } from "./page";

describe("ArchivePage", () => {
  it("says when nothing is published yet", async () => {
    expect(metadata.title).toBe("Archive");
    await makeEdition("voting");
    const { text, getByRole } = await renderPage(ArchivePage());
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Every Beatoff");
    expect(text).toContain("Nothing here yet.Editions appear once their results are published.");
  });

  it("lists every edition with results, with winners and thumbnails", async () => {
    const db = await testDb();
    const one = await makeEdition("results", {
      number: 1,
      theme: "First",
      resultsPublishedAt: new Date("2025-06-02T00:00:00Z"),
    });
    await makeEdition("results", { number: 2, theme: "Second" });
    for (const title of ["Alpha", "Beta"]) {
      const e = await makeEntry(one.id, { title, teamName: `${title} team`, youtubeId: "dQw4w9WgXcQ" });
      await db.insert(schema.results).values({ editionId: one.id, entryId: e.id, placement: 1, source: "manual" });
    }

    const { getAllByRole } = await renderPage(ArchivePage());
    const rows = getAllByRole("link");
    expect(rows.map((r) => r.querySelector(".edition-theme")!.textContent)).toEqual(["Second", "First"]);
    expect(rows[1].getAttribute("href")).toBe(`/editions/${one.slug}/results`);
    expect(rows[1].querySelector(".edition-meta")!.textContent).toBe("Beatoff #1, June 2025. 2 entries");
    expect(rows[1].querySelector(".edition-winner")!.textContent).toBe(
      "Won by Alpha team with “Alpha” and Beta team with “Beta”",
    );
    expect(rows[1].querySelector("img")!.getAttribute("src")).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
    expect(rows[0].querySelector("img")).toBeNull();
    expect(rows[0].querySelector(".edition-winner")).toBeNull();
  });

  it("prefers an edition's poster artwork over the winner video thumbnail and lists posters in the gallery", async () => {
    const withPoster = await makeEdition("results", {
      number: 3,
      theme: "Last Train",
      posterUrl: "/posters/beatoff-3.jpg",
      posterTitle: "After Hours",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
    });
    const { getAllByRole, getByRole, body, text } = await renderPage(ArchivePage());
    const imgs = getAllByRole("img", { name: `Beatoff #${withPoster.number}: Last Train poster` });
    expect(imgs[0].getAttribute("src")).toBe("/posters/beatoff-3.jpg");
    expect(body.querySelector(".thumb-play")).toBeNull();
    expect(getByRole("heading", { name: "Posters" })).toBeTruthy();
    expect(text).toContain("After Hours");
    expect(text).toContain("@kienleese");
  });
});
