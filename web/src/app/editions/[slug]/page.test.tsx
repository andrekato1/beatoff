import { addMember, makeCriterion, makeEdition, makeEntry, makePerson, makeUser, signIn } from "@test/db";
import { NotFoundError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import type { Phase } from "@/lib/phase";
import EditionPage, { generateMetadata } from "./page";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const editionPage = (slug: string) => renderPage(EditionPage(params(slug)));
const actions = async (slug: string) =>
  (await editionPage(slug))
    .queryAllByRole("link")
    .filter((a) => a.className.includes("btn"))
    .map((a) => a.textContent);

describe("EditionPage", () => {
  it("is titled with the number and theme, and attaches poster Open Graph metadata when set", async () => {
    const e = await makeEdition("voting", { number: 3, theme: "Rain", description: "Rainy tracks." });
    expect(await generateMetadata(params(e.slug))).toEqual({ title: "Beatoff #3: Rain" });
    expect(await generateMetadata(params("nope"))).toEqual({ title: "Edition" });

    const withPoster = await makeEdition("voting", {
      number: 4,
      theme: "Midnight",
      description: "",
      posterUrl: "/posters/beatoff-4.jpg",
    });
    expect(await generateMetadata(params(withPoster.slug))).toMatchObject({
      title: "Beatoff #4: Midnight",
      description: "Beatoff #4 — Midnight.",
      openGraph: { images: [{ url: "/posters/beatoff-4.jpg" }] },
      twitter: { card: "summary_large_image", images: ["/posters/beatoff-4.jpg"] },
    });
    const { getByRole } = await editionPage(withPoster.slug);
    expect(getByRole("button", { name: "View full poster for Beatoff #4" })).toBeTruthy();
  });

  it("404s for unknown editions, and for drafts unless you organize", async () => {
    await expect(EditionPage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
    const draft = await makeEdition("draft", { theme: "Secret" });
    await expect(EditionPage(params(draft.slug))).rejects.toBeInstanceOf(NotFoundError);
    await signIn(await makeUser());
    await expect(EditionPage(params(draft.slug))).rejects.toBeInstanceOf(NotFoundError);
    await signIn(await makeUser({ siteRole: "organizer" }));
    const { getByRole, body } = await editionPage(draft.slug);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Secret");
    expect(body.querySelector(".hero-edition .tag")!.textContent).toBe("Draft");
  });

  it.each<[Phase, string[]]>([
    ["announced", []],
    ["submissions", ["Submit your entry"]],
    ["review", []],
    ["voting", ["Vote now"]],
    ["tallying", []],
    ["results", ["See the results"]],
  ])("offers the right action while %s", async (phase, expected) => {
    const e = await makeEdition(phase);
    expect(await actions(e.slug)).toEqual(expected);
  });

  it("shows the description, schedule, rules and rubric", async () => {
    const e = await makeEdition("announced", { description: "About", rules: "Be nice." });
    await makeCriterion(e.id, { name: "Mix", description: "How it sounds", position: 0 });
    await makeCriterion(e.id, { name: "Vibe", position: 1 });
    const { body, getByRole, text } = await editionPage(e.slug);
    expect(body.querySelector(".page-lede")!.textContent).toBe("About");
    expect(body.querySelector(".timeline")).toBeTruthy();
    expect(getByRole("heading", { name: "Rules" })).toBeTruthy();
    expect(text).toContain("Be nice.");
    expect([...body.querySelectorAll("ul.prose li")].map((li) => li.textContent)).toEqual([
      "Mix: How it sounds",
      "Vibe",
    ]);
    expect(text).toContain("Entries go public when voting opens.");
  });

  it("shows rules without a rubric, or a rubric without rules", async () => {
    const rulesOnly = await makeEdition("announced", { rules: "Be nice." });
    const a = await editionPage(rulesOnly.slug);
    expect(a.getByRole("heading", { name: "Rules" })).toBeTruthy();
    expect(a.text).not.toContain("Every entry is scored");

    const rubricOnly = await makeEdition("announced");
    await makeCriterion(rubricOnly.id);
    const b = await editionPage(rubricOnly.slug);
    expect(b.text).toContain("Every entry is scored from 0 to 5 on:");
    expect(b.body.querySelectorAll("p.prose")).toHaveLength(1);

    const weighted = await makeEdition("announced");
    await makeCriterion(weighted.id, { name: "Theme", weight: 1.4, position: 0 });
    await makeCriterion(weighted.id, { name: "Mix", weight: 0.9, position: 1 });
    const w = await editionPage(weighted.slug);
    expect(w.text).toContain("Every entry is scored from 0 to 5 on (overall is weighted):");
    expect([...w.body.querySelectorAll("ul.prose li")].map((li) => li.textContent)).toEqual([
      "Theme (1.4×)",
      "Mix (0.9×)",
    ]);
  });

  it("drops the rules section and the schedule when there's nothing to show", async () => {
    const e = await makeEdition("results", { isArchiveImport: true });
    const { queryByRole, body } = await editionPage(e.slug);
    expect(queryByRole("heading", { name: "Rules" })).toBeNull();
    expect(body.querySelector(".timeline")).toBeNull();
    expect(body.querySelector(".page-lede")).toBeNull();
  });

  it("lists active entries once voting opens", async () => {
    const e = await makeEdition("voting");
    expect((await editionPage(e.slug)).text).toContain("No entries.This edition has no entries yet.");

    const entry = await makeEntry(e.id, { title: "Song", teamName: "Band" });
    await addMember(entry.id, (await makePerson({ displayName: "Kaede" })).id);
    await makeEntry(e.id, { status: "hidden" });
    const { getByRole, body } = await editionPage(e.slug);
    expect(body.querySelectorAll(".entry-grid article")).toHaveLength(1);
    expect(getByRole("link", { name: /Song/ }).getAttribute("href")).toBe(`/entries/${entry.id}`);
    expect(getByRole("img", { name: "Band: Kaede" })).toBeTruthy();
  });
});
