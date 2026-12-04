import { makeEdition, makeEntry, makePerson, schema, testDb } from "@test/db";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import ExportPage, { metadata } from "./page";

describe("ExportPage", () => {
  it("lists full-site CSV downloads and shows an empty state when no editions exist", async () => {
    expect(metadata.title).toBe("Export");
    const { getByRole, getAllByRole, text } = await renderPage(ExportPage());
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Export data");
    expect(getAllByRole("link", { name: "Download CSV" }).map((a) => a.getAttribute("href"))).toEqual([
      "/organize/export/download?dataset=editions",
      "/organize/export/download?dataset=entries",
      "/organize/export/download?dataset=comments",
      "/organize/export/download?dataset=people",
    ]);
    expect(text).toContain("No editions yet.");
  });

  it("lists per-edition CSV exports with live-voting notice and singular/plural counts", async () => {
    const db = await testDb();
    const voting = await makeEdition("voting", { number: 4, theme: "Midnight" });
    const entry = await makeEntry(voting.id);
    await makePerson({ displayName: "Kaede" });
    await db.insert(schema.archiveComments).values({ entryId: entry.id, body: "Great!", author: null, position: 0 });

    const { getAllByRole, text } = await renderPage(ExportPage());
    expect(text).toContain("1 edition with schedules");
    expect(text).toContain("1 entry with teams");
    expect(text).toContain("1 comment across ballots");
    expect(text).toContain("1 person with Discord links");
    expect(text).toContain("Entries only while voting is open");
    const links = getAllByRole("link", { name: "Download CSV" });
    expect(links.at(-1)!.getAttribute("href")).toBe(`/organize/export/download?dataset=edition&editionId=${voting.id}`);

    const emptyEd = await makeEdition("results", { number: 2, theme: "Duality" });
    const second = await renderPage(ExportPage());
    expect(second.text).toContain("2 editions with schedules");
    expect(
      second.getAllByRole("link", { name: "Download CSV" }).some((a) => a.getAttribute("href")?.includes(emptyEd.id)),
    ).toBe(true);
  });
});
