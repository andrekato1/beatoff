import { makeBallot, makeCriterion, makeEdition, makeEntry, makeUser, schema, testDb } from "../../../../../../test/db";
import { NotFoundError } from "../../../../../../test/next";
import { renderPage } from "../../../../../../test/render";
import { describe, expect, it } from "vitest";
import PreviewPage, { metadata as previewMetadata } from "./page";

describe("PreviewPage", () => {
  const params = (id: string) => ({ params: Promise.resolve({ id }) });

  it("404s for an unknown edition", async () => {
    expect(previewMetadata.title).toBe("Results preview");
    await expect(PreviewPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("previews live results from the ballots so far", async () => {
    const e = await makeEdition("voting", { theme: "Rain" });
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
    const e = await makeEdition("voting");
    expect((await renderPage(PreviewPage(params(e.id)))).body.querySelector(".notice")!.textContent).toMatch(
      /^Preview from 0 submitted ballots\./,
    );
  });
});
