import { makeBallot, makeCriterion, makeEdition, makeEntry, makeUser, schema, testDb } from "@test/db";
import { NotFoundError, RedirectError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import PreviewPage, { metadata as previewMetadata } from "./page";

describe("PreviewPage", () => {
  const params = (id: string) => ({ params: Promise.resolve({ id }) });

  it("404s for an unknown edition", async () => {
    expect(previewMetadata.title).toBe("Results preview");
    await expect(PreviewPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["submissions", "voting"] as const)("sends organizers back while the edition is %s", async (phase) => {
    const e = await makeEdition(phase);
    await expect(PreviewPage(params(e.id))).rejects.toEqual(
      new RedirectError(
        `/organize/editions/${e.id}?error=${encodeURIComponent(
          "Results stay hidden until voting closes, organizers included. Preview them then.",
        )}#results`,
      ),
    );
  });

  it("previews the results computed from the ballots once voting has closed", async () => {
    const e = await makeEdition("tallying", { theme: "Rain" });
    const c = await makeCriterion(e.id, { name: "Mix" });
    const entry = await makeEntry(e.id, { teamName: "Band" });
    const ballot = await makeBallot(e.id, (await makeUser()).id, [{ entryId: entry.id, criterionId: c.id, value: 4 }]);
    await (
      await testDb()
    )
      .insert(schema.comments)
      .values({ ballotId: ballot.id, entryId: entry.id, body: "Good", anonymous: true });

    const { body, getByRole } = await renderPage(PreviewPage(params(e.id)));
    expect(body.querySelector(".notice")!.textContent).toMatch(
      /^Preview from 1 submitted ballot\. Nothing here is public/,
    );
    expect(getByRole("link", { name: "Back to the edition" }).getAttribute("href")).toBe(
      `/organize/editions/${e.id}#results`,
    );
    expect(body.querySelector(".results-facts")!.textContent).toMatch(/Preview: only organizers can see this/);
    expect(body.querySelector(".act-team")!.textContent).toBe("Band");
    expect(body.querySelector("blockquote")!.textContent).toBe("GoodAnonymous");
  });

  it("counts ballots in the plural", async () => {
    const e = await makeEdition("results");
    expect((await renderPage(PreviewPage(params(e.id)))).body.querySelector(".notice")!.textContent).toMatch(
      /^Preview from 0 submitted ballots\./,
    );
  });
});
