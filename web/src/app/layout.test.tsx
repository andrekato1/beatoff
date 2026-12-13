import { makeEdition, makeUser, signIn } from "@test/db";
import { renderPage } from "@test/render";
import { describe, expect, it, vi } from "vitest";
import RootLayout, { dynamic, metadata } from "./layout";

// next/font needs the Next compiler; in tests each font is just a CSS variable name.
vi.mock("next/font/google", () => ({
  Dela_Gothic_One: () => ({ variable: "font-display" }),
  Permanent_Marker: () => ({ variable: "font-script" }),
  Inter: () => ({ variable: "font-sans" }),
  JetBrains_Mono: () => ({ variable: "font-mono" }),
}));

// The page transition reads the App Router, which only exists inside a running Next app.
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

const page = <main>Page body</main>;

describe("RootLayout", () => {
  it("sets the site title, fonts and live rendering", async () => {
    expect(metadata.title).toEqual({ default: "Beatoff", template: "%s · Beatoff" });
    expect(dynamic).toBe("force-dynamic");
    const { html } = await renderPage(RootLayout({ children: page }));
    expect(html).toMatch(/<html lang="en" class="dark antialiased font-display font-script font-sans font-mono">/);
  });

  it("offers sign-in to visitors, with no current edition", async () => {
    const { getByRole, queryByRole, text } = await renderPage(RootLayout({ children: page }));
    expect(getByRole("link", { name: "Sign in with Discord" }).getAttribute("href")).toBe("/signin");
    expect(queryByRole("link", { name: "Organize" })).toBeNull();
    expect(queryByRole("link", { name: /^Beatoff #/ })).toBeNull();
    expect(text).toContain("Page body");
    expect(text).toContain("Beatoff is run by the JoseLuRu Discord community.");
    expect(getByRole("link", { name: "Join Discord ↗" }).getAttribute("href")).toBe("https://discord.gg/xFaE2pFsKU");
    expect(getByRole("link", { name: "Credits" }).getAttribute("href")).toBe("/credits");
  });

  it("links the current edition and the signed-in member", async () => {
    await makeEdition("voting", { number: 7, slug: "beatoff-7", theme: "Last Stand" });
    await signIn(await makeUser({ displayName: "Kaede" }));
    const { getByRole, queryByRole } = await renderPage(RootLayout({ children: page }));
    expect(getByRole("link", { name: "Last Stand Beatoff #7" }).getAttribute("href")).toBe("/editions/beatoff-7");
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
