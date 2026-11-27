import { makeEdition } from "../../../test/db";
import { renderPage } from "../../../test/render";
import { describe, expect, it } from "vitest";
import OrganizePage from "./page";

const search = (sp: { ok?: string; error?: string } = {}) => ({ searchParams: Promise.resolve(sp) });

describe("OrganizePage", () => {
  it("starts with no editions, numbering the first one 1", async () => {
    const { getByRole, text } = await renderPage(OrganizePage(search({ ok: "Beatoff #2 deleted." })));
    expect(getByRole("status").textContent).toBe("Beatoff #2 deleted.");
    expect(text).toContain("No editions yet.");
    expect((getByRole("spinbutton", { name: "Number" }) as HTMLInputElement).value).toBe("1");
    expect(getByRole("button", { name: "Create edition" })).toBeTruthy();
  });

  it("lists editions with their status, suggesting the next number", async () => {
    const live = await makeEdition("voting", { number: 3, theme: "Rain" });
    await makeEdition("submissions", { number: 2 });
    await makeEdition("draft", { number: 1, isArchiveImport: true });
    await makeEdition("results", { number: 4, isArchiveImport: true });
    await makeEdition("review", { number: 5 });

    const { getByRole, body } = await renderPage(OrganizePage(search()));
    const rows = [...body.querySelectorAll("tbody tr")].map((tr) => {
      const tag = tr.querySelector(".tag")!;
      return [tr.querySelector("a")!.textContent, tag.textContent, tag.className];
    });
    expect(rows).toEqual([
      ["Beatoff #5", "Organizers reviewing", "tag"],
      ["Beatoff #4", "Results are out", "tag"],
      ["Beatoff #3", "Voting open", "tag tag-live"],
      ["Beatoff #2", "Submissions open", "tag tag-live"],
      ["Beatoff #1", "Archive, unpublished", "tag"],
    ]);
    expect(getByRole("link", { name: "Beatoff #3" }).getAttribute("href")).toBe(`/organize/editions/${live.id}`);
    expect((getByRole("spinbutton", { name: "Number" }) as HTMLInputElement).value).toBe("6");
  });
});
