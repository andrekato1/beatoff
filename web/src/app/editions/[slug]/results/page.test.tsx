import { makeBallot, makeCriterion, makeEdition, makeEntry, makeUser, schema, testDb } from "@test/db";
import { NotFoundError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import ResultsPage, { generateMetadata } from "./page";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const resultsPage = (slug: string) => renderPage(ResultsPage(params(slug)));
const facts = async (slug: string) => (await resultsPage(slug)).body.querySelector(".results-facts")!.textContent;

describe("ResultsPage", () => {
  it("is titled with the edition and includes poster Open Graph metadata when available", async () => {
    const e = await makeEdition("results", { number: 4 });
    expect(await generateMetadata(params(e.slug))).toEqual({ title: "Beatoff #4 results" });
    expect(await generateMetadata(params("nope"))).toEqual({ title: "Results" });

    const withPoster = await makeEdition("results", {
      number: 5,
      theme: "Afterglow",
      posterUrl: "/posters/beatoff-5.jpg",
    });
    expect(await generateMetadata(params(withPoster.slug))).toMatchObject({
      title: "Beatoff #5 results",
      openGraph: { images: [{ url: "/posters/beatoff-5.jpg" }] },
      twitter: { card: "summary_large_image", images: ["/posters/beatoff-5.jpg"] },
    });
  });

  it("404s for unknown and draft editions", async () => {
    await expect(ResultsPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
    const draft = await makeEdition("draft");
    await expect(ResultsPage(params(draft.slug))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("says results aren't out yet", async () => {
    const e = await makeEdition("tallying", { number: 4 });
    const { getByRole, text } = await resultsPage(e.slug);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Results aren’t out yet");
    expect(text).toContain("The results for Beatoff #4 will appear here");
    expect(getByRole("link", { name: "Back to Beatoff #4" }).getAttribute("href")).toBe(`/editions/${e.slug}`);
  });

  it("shows the published results, comments and voter count", async () => {
    const db = await testDb();
    const e = await makeEdition("results", { theme: "Rain" });
    const c = await makeCriterion(e.id, { name: "Mix" });
    const entry = await makeEntry(e.id, { teamName: "Band" });
    await db.insert(schema.results).values({
      editionId: e.id,
      entryId: entry.id,
      placement: 1,
      overall: 4,
      criterionScores: { [c.id]: 4 },
      source: "computed",
    });
    const ballot = await makeBallot(e.id, (await makeUser({ displayName: "Mio" })).id);
    await makeBallot(e.id, (await makeUser()).id, [], false);
    await db.insert(schema.comments).values({ ballotId: ballot.id, entryId: entry.id, body: "Great" });

    const { getByRole, body } = await resultsPage(e.slug);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Rain");
    expect(body.querySelector(".results-facts")!.textContent).toMatch(/^1 entry and 1 voter\./);
    expect(body.querySelector(".act-team")!.textContent).toBe("Band");
    expect(body.querySelector("blockquote")!.textContent).toBe("GreatMio");
  });

  it("leaves out the voter count for archive editions with no ballots", async () => {
    const archive = await makeEdition("results", { isArchiveImport: true });
    expect(await facts(archive.slug)).toMatch(/^0 entries\. /);

    const live = await makeEdition("results");
    expect(await facts(live.slug)).toMatch(/^0 entries and 0 voters\./);

    await makeBallot(archive.id, (await makeUser()).id);
    expect(await facts(archive.slug)).toMatch(/^0 entries and 1 voter\./);
  });
});
