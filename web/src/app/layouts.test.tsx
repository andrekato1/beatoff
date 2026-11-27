import { makeEdition, makeUser, signIn } from "../../test/db";
import { redirectOf } from "../../test/next";
import { renderPage } from "../../test/render";
import { describe, expect, it, vi } from "vitest";
import RootLayout, { dynamic, metadata } from "./layout";
import OrganizeLayout, { metadata as organizeMetadata } from "./organize/layout";

// next/font needs the Next compiler; in tests each font is just a CSS variable name.
vi.mock("next/font/google", () => ({
  Big_Shoulders: () => ({ variable: "font-display" }),
  Schibsted_Grotesk: () => ({ variable: "font-body" }),
}));

const page = <main>Page body</main>;

describe("RootLayout", () => {
  it("sets the site title, fonts and live rendering", async () => {
    expect(metadata.title).toEqual({ default: "Beatoff", template: "%s · Beatoff" });
    expect(dynamic).toBe("force-dynamic");
    const { html } = await renderPage(RootLayout({ children: page }));
    expect(html).toMatch(/<html lang="en" class="font-display font-body">/);
  });

  it("offers sign-in to visitors, with no current edition", async () => {
    const { getByRole, queryByRole, text } = await renderPage(RootLayout({ children: page }));
    expect(getByRole("link", { name: "Sign in with Discord" }).getAttribute("href")).toBe("/signin");
    expect(queryByRole("link", { name: "Organize" })).toBeNull();
    expect(queryByRole("link", { name: /^Beatoff #/ })).toBeNull();
    expect(text).toContain("Page body");
    expect(text).toContain("Beatoff is run by the JoseLuRu Discord community.");
  });

  it("links the current edition and the signed-in member", async () => {
    await makeEdition("voting", { number: 7, slug: "beatoff-7" });
    await signIn(await makeUser({ displayName: "Kaede" }));
    const { getByRole, queryByRole } = await renderPage(RootLayout({ children: page }));
    expect(getByRole("link", { name: "Beatoff #7" }).getAttribute("href")).toBe("/editions/beatoff-7");
    expect(getByRole("link", { name: "Kaede" }).getAttribute("href")).toBe("/me");
    expect(getByRole("button", { name: "Sign out" }).closest("form")!.getAttribute("action")).toBe("/auth/signout");
    expect(queryByRole("link", { name: "Organize" })).toBeNull();
    expect(queryByRole("link", { name: "Sign in with Discord" })).toBeNull();
  });

  it("shows organizers the Organize link", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    const { getByRole } = await renderPage(RootLayout({ children: page }));
    expect(getByRole("link", { name: "Organize" }).getAttribute("href")).toBe("/organize");
  });
});

describe("OrganizeLayout", () => {
  it("is for organizers only", async () => {
    expect(organizeMetadata.title.default).toBe("Organize");
    await signIn(await makeUser());
    expect(await redirectOf(() => OrganizeLayout({ children: page }))).toBe("/");
  });

  it("shows the Organizers tab only to owners", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    const org = await renderPage(OrganizeLayout({ children: page }));
    expect(org.getAllByRole("link").map((a) => a.textContent)).toEqual(["Editions", "People", "Audit log"]);
    expect(org.text).toContain("Page body");

    await signIn(await makeUser({ siteRole: "owner" }));
    const owner = await renderPage(OrganizeLayout({ children: page }));
    expect(owner.getAllByRole("link").map((a) => a.textContent)).toEqual(["Editions", "People", "Organizers", "Audit log"]);
  });
});
