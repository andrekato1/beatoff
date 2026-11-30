import { addMember, makeEdition, makeEntry, makePerson, makeUser, signIn } from "@test/db";
import { NotFoundError, parseRedirect, redirectOf } from "@test/next";
import { renderPage } from "@test/render";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Phase } from "@/lib/phase";
import SubmitPage, { metadata } from "./page";

type Search = { entry?: string; new?: string; ok?: string; error?: string; invite?: string };

const submitPage = (slug: string, sp: Search = {}) =>
  renderPage(SubmitPage({ params: Promise.resolve({ slug }), searchParams: Promise.resolve(sp) }));

/** A signed-in captain with one entry (and a credit on its team) in an edition in this phase. */
async function captainWithEntry(phase: Phase = "submissions", over: Parameters<typeof makeEntry>[1] = {}) {
  const captain = await makeUser({ displayName: "Kaede" });
  await signIn(captain);
  const edition = await makeEdition(phase, { exemptRoles: ["vocals", "drums"] });
  const entry = await makeEntry(edition.id, {
    captainUserId: captain.id,
    title: "Our Song",
    teamName: "The Band",
    description: "About it",
    youtubeId: "dQw4w9WgXcQ",
    ...over,
  });
  const membership = await addMember(entry.id, (await makePerson({ userId: captain.id, displayName: "Kaede" })).id, {
    roles: ["guitar"],
  });
  return { captain, edition, entry, membership };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SubmitPage", () => {
  it("asks visitors to sign in", async () => {
    expect(metadata.title).toBe("Your entry");
    const res = parseRedirect(
      await redirectOf(() => SubmitPage({ params: Promise.resolve({ slug: "x" }), searchParams: Promise.resolve({}) })),
    );
    expect(res).toMatchObject({ path: "/signin", params: { next: "/editions/x/submit" } });
  });

  it("404s for unknown and draft editions", async () => {
    await signIn(await makeUser());
    await expect(submitPage("nope")).rejects.toBeInstanceOf(NotFoundError);
    const draft = await makeEdition("draft");
    await expect(submitPage(draft.slug)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("offers the entry form while submissions are open", async () => {
    await signIn(await makeUser());
    const e = await makeEdition("submissions", {
      number: 7,
      theme: "Rain",
      submissionsCloseAt: new Date("2099-01-02T18:00:00Z"),
    });
    const { getByRole, body, text } = await submitPage(e.slug, { error: "Add the song title." });
    expect(getByRole("link", { name: "Beatoff #7" }).getAttribute("href")).toBe(`/editions/${e.slug}`);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Submit your entry");
    expect(body.querySelector(".page-lede")!.textContent).toBe(
      "Theme: Rain. Submissions close on 2 January, 18:00 UTC. You can edit everything until then.",
    );
    expect(getByRole("alert").textContent).toBe("Add the song title.");
    expect(getByRole("button", { name: "Submit entry" })).toBeTruthy();
    expect((getByRole("textbox", { name: "YouTube link" }) as HTMLInputElement).value).toBe("");
    expect(getByRole("group", { name: "What did you do on this track?" })).toBeTruthy();
    expect(text).not.toContain("Playing on another team too?");
  });

  it("says when submissions aren't open yet, or are over, with helpful links", async () => {
    await signIn(await makeUser());
    const soon = await makeEdition("announced", { number: 8, submissionsOpenAt: new Date("2099-01-01T09:00:00Z") });
    const a = await submitPage(soon.slug);
    expect(a.body.querySelector(".page-lede")!.textContent).toBe(`Theme: ${soon.theme}.`);
    expect(a.text).toContain("Submissions aren’t open.They open on 1 January, 09:00 UTC.");
    expect(a.getByRole("link", { name: "Back to Beatoff #8" }).getAttribute("href")).toBe(`/editions/${soon.slug}`);
    expect(a.queryByRole("button")).toBeNull();

    const voting = await makeEdition("voting");
    const v = await submitPage(voting.slug);
    expect(v.text).toContain("This edition is past the submission window.");
    expect(v.getByRole("link", { name: "Vote now →" }).getAttribute("href")).toBe(`/editions/${voting.slug}/vote`);

    const results = await makeEdition("results");
    const r = await submitPage(results.slug);
    expect(r.getByRole("link", { name: "See the results →" }).getAttribute("href")).toBe(
      `/editions/${results.slug}/results`,
    );
  });

  it("lets the captain manage the team and details", async () => {
    vi.stubEnv("APP_URL", "https://beatoff.example");
    const { edition, entry } = await captainWithEntry("submissions", { embeddable: false });
    const mate = await makeUser();
    await addMember(entry.id, (await makePerson({ userId: mate.id, displayName: "Ruu" })).id);
    await addMember(entry.id, (await makePerson({ displayName: "Guest" })).id, { roles: ["vocals", "keys"] });

    const { getByRole, getAllByRole, queryByRole, body, text } = await submitPage(edition.slug, {
      ok: "Changes saved.",
    });
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Your entry");
    expect(getByRole("status").textContent).toBe("Changes saved.");
    expect([...body.querySelectorAll(".who")].map((w) => w.textContent)).toEqual([
      "Kaede (captain)Guitar",
      "RuuNo role set",
      "GuestVocals, keys",
    ]);
    // The captain can remove everyone but themself.
    expect(getAllByRole("button", { name: "Remove" })).toHaveLength(2);
    expect(queryByRole("button", { name: "Leave team" })).toBeNull();
    expect(getAllByRole("button", { name: /^Save roles for / }).map((b) => b.textContent)).toEqual([
      "Save roles for Kaede",
      "Save roles for Ruu",
      "Save roles for Guest",
    ]);
    expect(getByRole("button", { name: "Create invite link" })).toBeTruthy();
    expect(getByRole("textbox", { name: "Teammate's name" })).toBeTruthy();
    expect((getByRole("textbox", { name: "YouTube link" }) as HTMLInputElement).value).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect((getByRole("textbox", { name: "Song title" }) as HTMLInputElement).value).toBe("Our Song");
    expect(text).toContain("This video can’t be embedded");
    expect(getByRole("button", { name: "Yes, withdraw it" })).toBeTruthy();
    expect(text).toContain("People can join more than one team only as vocals or drums.");
    expect(getByRole("link", { name: "Start another entry" }).getAttribute("href")).toBe("?new=1");
  });

  it("shows a fresh invite link to copy", async () => {
    vi.stubEnv("APP_URL", "https://beatoff.example");
    const { edition } = await captainWithEntry();
    const { getByRole, queryByRole } = await submitPage(edition.slug, { invite: "tok123" });
    expect((getByRole("textbox", { name: "Invite link" }) as HTMLInputElement).value).toBe(
      "https://beatoff.example/invite/tok123",
    );
    expect(queryByRole("button", { name: "Create invite link" })).toBeNull();

    vi.stubEnv("APP_URL", "https://beatoff.example/");
    expect(
      (
        (await submitPage(edition.slug, { invite: "tok123" })).getByRole("textbox", {
          name: "Invite link",
        }) as HTMLInputElement
      ).value,
    ).toBe("https://beatoff.example/invite/tok123");

    vi.stubEnv("APP_URL", undefined);
    expect(
      (
        (await submitPage(edition.slug, { invite: "tok123" })).getByRole("textbox", {
          name: "Invite link",
        }) as HTMLInputElement
      ).value,
    ).toBe("/invite/tok123");
  });

  it("lets a teammate leave but not remove others or withdraw", async () => {
    const edition = await makeEdition("submissions");
    const captain = await makeUser({ displayName: "Cap" });
    const entry = await makeEntry(edition.id, { captainUserId: captain.id });
    await addMember(entry.id, (await makePerson({ userId: captain.id, displayName: "Cap" })).id);
    const me = await makeUser();
    await addMember(entry.id, (await makePerson({ userId: me.id, displayName: "Me" })).id);
    await signIn(me);

    const { getAllByRole, queryByRole } = await submitPage(edition.slug);
    expect(getAllByRole("button", { name: "Leave team" })).toHaveLength(1);
    expect(queryByRole("button", { name: "Remove" })).toBeNull();
    expect(queryByRole("button", { name: "Yes, withdraw it" })).toBeNull();
  });

  it("shows the entry read-only once submissions close", async () => {
    const { edition } = await captainWithEntry("review");
    const { getByRole, queryByRole, queryAllByRole, body, text } = await submitPage(edition.slug);
    expect(body.querySelector(".page-lede")!.textContent).toBe(`Theme: ${edition.theme}. Submissions are closed.`);
    expect(text).toContain("Our Song by The Band");
    expect(text).toContain("About it");
    expect(getByRole("link", { name: "Watch on YouTube" }).getAttribute("href")).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect(queryAllByRole("button")).toEqual([]);
    expect(queryByRole("link", { name: "Start another entry" })).toBeNull();
    expect(text).not.toContain("Submissions aren’t open.");
  });

  it("switches between several entries, or starts a new one", async () => {
    const { edition, entry, captain } = await captainWithEntry();
    const second = await makeEntry(edition.id, { captainUserId: captain.id, title: "Second Song" });

    const first = await submitPage(edition.slug);
    const nav = first.getByRole("navigation", { name: "Your entries" });
    expect([...nav.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("aria-current")])).toEqual([
      ["Our Song", "page"],
      ["Second Song", null],
    ]);

    const picked = await submitPage(edition.slug, { entry: second.id });
    expect((picked.getByRole("textbox", { name: "Song title" }) as HTMLInputElement).value).toBe("Second Song");

    const fresh = await submitPage(edition.slug, { new: "1" });
    expect(fresh.getByRole("heading", { level: 1 }).textContent).toBe("Submit your entry");
    expect(fresh.getByRole("button", { name: "Submit entry" })).toBeTruthy();
    expect(fresh.getByRole("navigation", { name: "Your entries" }).querySelector("[aria-current]")).toBeNull();

    // An unknown entry ID falls back to the first entry.
    const fallback = await submitPage(edition.slug, { entry: "nope" });
    expect((fallback.getByRole("textbox", { name: "Song title" }) as HTMLInputElement).value).toBe(entry.title);
  });
});
