import { makeUser, signIn } from "@test/db";
import { redirectOf } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import OrganizeLayout, { metadata as organizeMetadata } from "./layout";

const page = <main>Page body</main>;

describe("OrganizeLayout", () => {
  it("is for organizers only", async () => {
    expect(organizeMetadata.title.default).toBe("Organize");
    await signIn(await makeUser());
    expect(await redirectOf(() => OrganizeLayout({ children: page }))).toBe("/");
  });

  it("shows the Organizers tab only to owners", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    const org = await renderPage(OrganizeLayout({ children: page }));
    expect(org.getAllByRole("link").map((a) => a.textContent)).toEqual(["Editions", "People", "Export", "Audit log"]);
    expect(org.text).toContain("Page body");

    await signIn(await makeUser({ siteRole: "owner" }));
    const owner = await renderPage(OrganizeLayout({ children: page }));
    expect(owner.getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Editions",
      "People",
      "Organizers",
      "Export",
      "Audit log",
    ]);
  });
});
