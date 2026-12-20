import {
  addMember,
  makeBallot,
  makeCriterion,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  signIn,
  testDb,
} from "@test/db";
import { NotFoundError } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import type { Phase } from "@/lib/phase";
import EditionAdminPage from "./page";

const adminPage = (id: string, sp: { ok?: string; error?: string; undo?: string } = {}) =>
  renderPage(EditionAdminPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve(sp) }));

const section = (body: HTMLElement, id: string) => body.querySelector<HTMLElement>(`#${id}`);
const buttons = (el: HTMLElement | null) => [...(el?.querySelectorAll("button") ?? [])].map((b) => b.textContent);

describe("EditionAdminPage", () => {
  it("404s for an unknown edition", async () => {
    await expect(adminPage("nope")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("shows a fresh draft with its settings and an empty rubric", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    const e = await makeEdition("draft", {
      number: 7,
      theme: "Rain",
      description: "Brief",
      rules: "Rules",
      posterUrl: "/posters/beatoff-7.jpg",
      posterTitle: "After Hours",
      posterArtist: "@kienleese",
      posterArtistUrl: "https://instagram.com/kienleese",
      exemptRoles: [],
    });
    const { getByRole, queryByRole, body, text } = await adminPage(e.id, { ok: "Edition saved.", undo: "audit-1" });

    expect(getByRole("heading", { level: 1 }).textContent).toBe("Beatoff #7: Rain");
    expect(body.querySelector(".hero-edition .tag")!.className).toBe("tag");
    expect(text).toContain("0 active entries");
    expect(text).toContain("0 submitted ballots, 0 in progress");
    expect(queryByRole("link", { name: "View public page" })).toBeNull();
    expect(getByRole("status").textContent).toBe("Edition saved.");
    expect(getByRole("button", { name: "Undo", hidden: true })).toBeTruthy();

    expect((getByRole("textbox", { name: "Theme" }) as HTMLInputElement).value).toBe("Rain");
    expect((getByRole("textbox", { name: "Brief" }) as HTMLTextAreaElement).value).toBe("Brief");
    expect((getByRole("textbox", { name: "Rules" }) as HTMLTextAreaElement).value).toBe("Rules");
    expect((getByRole("textbox", { name: "Poster artwork URL" }) as HTMLInputElement).value).toBe(
      "/posters/beatoff-7.jpg",
    );
    expect((getByRole("textbox", { name: "Poster title" }) as HTMLInputElement).value).toBe("After Hours");
    expect((getByRole("textbox", { name: "Artist credit" }) as HTMLInputElement).value).toBe("@kienleese");
    expect((getByRole("textbox", { name: "Artist link" }) as HTMLInputElement).value).toBe(
      "https://instagram.com/kienleese",
    );
    expect(getByRole("group", { name: "Schedule (all times UTC)" })).toBeTruthy();
    expect((body.querySelector("#announcedAt") as HTMLInputElement).value).toBe("");
    expect([...body.querySelectorAll<HTMLInputElement>('input[name="exemptRoles"]')].filter((i) => i.checked)).toEqual(
      [],
    );

    const rubric = section(body, "rubric")!;
    expect(rubric.textContent).toContain("Each criterion is scored 0 to 5.");
    expect(rubric.textContent).toContain("No criteria yet.");
    expect(buttons(rubric)).toEqual(["Add"]);

    expect(section(body, "conflicts")!.textContent).toContain("outside the exempt roles (none)");
    expect(section(body, "entries")!.textContent).toContain("No entries yet.");
    expect(section(body, "entries")!.querySelector("details")).toBeNull();
    const results = section(body, "results")!;
    expect(results.textContent).toContain("Nobody sees any scores while voting is open, organizers included.");
    expect(results.querySelector('a[href$="/preview"]')).toBeNull();
    expect(buttons(results)).toEqual([]);
    expect(section(body, "comments")!.textContent).toContain("No comments yet.");
    expect(section(body, "danger")).toBeNull();
  });

  it("lets owners delete, and fills in the schedule", async () => {
    await signIn(await makeUser({ siteRole: "owner" }));
    const e = await makeEdition("submissions", { number: 9, submissionsCloseAt: new Date("2099-01-02T18:30:00Z") });
    const { body, getByRole } = await adminPage(e.id);
    expect(body.querySelector(".hero-edition .tag")!.className).toBe("tag tag-live");
    expect(getByRole("link", { name: "View public page" }).getAttribute("href")).toBe(`/editions/${e.slug}`);
    expect((body.querySelector("#submissionsCloseAt") as HTMLInputElement).value).toBe("2099-01-02T18:30");
    const checked = [...body.querySelectorAll<HTMLInputElement>('input[name="exemptRoles"]')].filter((i) => i.checked);
    expect(checked.map((i) => i.value)).toEqual(["drums", "vocals"]);
    expect(section(body, "conflicts")!.textContent).toContain("outside the exempt roles (vocals, drums)");
    expect(getByRole("textbox", { name: "Confirm the edition name" }).getAttribute("placeholder")).toBe(
      "Type “Beatoff #9”",
    );
    expect(getByRole("button", { name: "Delete edition" })).toBeTruthy();
  });

  it("edits criteria until voting opens, then locks them", async () => {
    const open = await makeEdition("review");
    await makeCriterion(open.id, { name: "Mix", description: "Sound", position: 0 });
    const a = await adminPage(open.id);
    expect((a.body.querySelector('#rubric input[name="name"]') as HTMLInputElement).value).toBe("Mix");
    expect(buttons(section(a.body, "rubric"))).toEqual(["Save", "Remove", "Add"]);

    const locked = await makeEdition("voting");
    await makeCriterion(locked.id, { name: "Mix", description: "Sound", position: 0, weight: 1.5 });
    await makeCriterion(locked.id, { name: "Vibe", position: 1 });
    const b = await adminPage(locked.id);
    const rubric = section(b.body, "rubric")!;
    expect(rubric.textContent).toContain("Locked: voting has opened");
    expect([...rubric.querySelectorAll(".stack p")].map((p) => p.textContent)).toEqual(["Mix (1.5×): Sound", "Vibe"]);
    expect(buttons(rubric)).toEqual([]);
  });

  it("flags people on two teams, and shows approved exceptions", async () => {
    const e = await makeEdition("review");
    const kaede = await makePerson({ userId: (await makeUser()).id, displayName: "Kaede" });
    const one = await makeEntry(e.id, { teamName: "One" });
    const two = await makeEntry(e.id, { teamName: "Two" });
    const three = await makeEntry(e.id, { teamName: "Three" });
    const approver = await makeUser();
    await addMember(one.id, kaede.id, { roles: ["guitar"] });
    await addMember(two.id, kaede.id, { conflictApprovedBy: approver.id });
    await addMember(three.id, kaede.id, { roles: ["vocals", "keys"] });
    const ruu = await makePerson({ displayName: "Ruu" });
    await addMember(one.id, ruu.id, { roles: ["bass"] });
    await addMember(two.id, ruu.id, { roles: ["keys"] });

    const conflicts = section((await adminPage(e.id)).body, "conflicts")!;
    expect([...conflicts.querySelectorAll(".stack > div > p")].map((p) => p.textContent)).toEqual([
      "Kaede is on 3 teams:",
      "Ruu is on 2 teams:",
    ]);
    const rows = [...conflicts.querySelectorAll("li")].map((li) => [
      li.querySelector(".who")!.textContent,
      li.querySelector("button, .tag")!.textContent,
    ]);
    expect(rows).toEqual([
      ["OneGuitar", "Approve this one"],
      ["TwoNo role set", "Approved"],
      ["ThreeVocals, keys", "Approve this one"],
      ["OneBass", "Approve this one"],
      ["TwoKeys", "Approve this one"],
    ]);
  });

  it("lists every entry with its team, credits manager, status and link tools", async () => {
    const e = await makeEdition("review");
    const a = await makeEntry(e.id, {
      title: "Song A",
      teamName: "Team A",
      youtubeId: "dQw4w9WgXcQ",
      embeddable: false,
    });
    const linkedUser = await makeUser({ username: "kaede_u" });
    await addMember(a.id, (await makePerson({ displayName: "Kaede", userId: linkedUser.id })).id, {
      roles: ["guitar", "mix"],
    });
    await addMember(a.id, (await makePerson({ displayName: "Ruu" })).id);
    await makeEntry(e.id, { title: "Song B", status: "hidden" });

    const { body, getByRole, text } = await adminPage(e.id);
    expect(text).toContain("1 active entries");
    const rows = [...section(body, "entries")!.querySelectorAll("tbody tr")];
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("Can’t embed");
    expect(rows[1].textContent).not.toContain("Can’t embed");
    expect(rows[0].querySelector(".muted.small")!.textContent).toBe("Kaede (guitar, mix), Ruu");
    expect(getByRole("button", { name: "Remove Kaede from Song A" })).toBeTruthy();
    expect(getByRole("button", { name: "Remove Ruu from Song A" })).toBeTruthy();
    expect((rows[0].querySelector('input[name="youtube"]') as HTMLInputElement).value).toBe(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    expect(getByRole("combobox", { name: "Status of Song B" }).textContent).toContain("Hidden");
    expect((rows[1].querySelector('input[name="status"]') as HTMLInputElement).value).toBe("hidden");
    expect(getByRole("link", { name: "Song A" }).getAttribute("href")).toBe(`/entries/${a.id}`);
  });

  it.each<[Phase, string, boolean]>([
    ["voting", "Once voting closes, you can preview the results and publish them.", false],
    ["tallying", "Voting is closed with 1 submitted ballot.", true],
  ])("explains publishing while %s", async (phase, message, canPreview) => {
    const e = await makeEdition(phase);
    await makeBallot(e.id, (await makeUser()).id);
    await makeBallot(e.id, (await makeUser()).id, [], false);
    const { body, queryByRole, text } = await adminPage(e.id);
    expect(text).toContain("1 submitted ballot, 1 in progress");
    const results = section(body, "results")!;
    expect(results.textContent).toContain(message);
    expect(queryByRole("link", { name: "Preview results" })?.getAttribute("href") ?? null).toBe(
      canPreview ? `/organize/editions/${e.id}/preview` : null,
    );
    expect(queryByRole("button", { name: "Publish results" }) !== null).toBe(canPreview);
  });

  it("counts several submitted ballots when voting has closed", async () => {
    const e = await makeEdition("tallying");
    await makeBallot(e.id, (await makeUser()).id);
    await makeBallot(e.id, (await makeUser()).id);
    expect(section((await adminPage(e.id)).body, "results")!.textContent).toContain(
      "Voting is closed with 2 submitted ballots.",
    );
  });

  it("shows when results went out, with a way to unpublish", async () => {
    const e = await makeEdition("results", { resultsPublishedAt: new Date("2026-11-20T21:00:00Z") });
    const { body, getByRole } = await adminPage(e.id);
    expect(section(body, "results")!.textContent).toContain(
      "Published 20 November, 21:00 UTC. The results are a frozen snapshot.",
    );
    expect(getByRole("link", { name: "View results page" }).getAttribute("href")).toBe(`/editions/${e.slug}/results`);
    expect(getByRole("button", { name: "Unpublish" })).toBeTruthy();
  });

  it("lists comments for moderation", async () => {
    const db = await testDb();
    const e = await makeEdition("tallying");
    const entry = await makeEntry(e.id, { teamName: "Band" });
    const elsewhere = await makeEntry((await makeEdition("tallying")).id);
    const shown = await makeBallot(e.id, (await makeUser({ displayName: "Mio" })).id);
    const hidden = await makeBallot(e.id, (await makeUser({ displayName: "Ruu" })).id);
    const mod = await makeUser();
    await db.insert(schema.comments).values([
      { ballotId: shown.id, entryId: entry.id, body: "Great", anonymous: true },
      { ballotId: hidden.id, entryId: entry.id, body: "Rude", hiddenBy: mod.id },
      // A comment on an entry outside this edition still shows, without a team name.
      { ballotId: hidden.id, entryId: elsewhere.id, body: "Stray" },
    ]);

    const comments = section((await adminPage(e.id)).body, "comments")!;
    const rows = [...comments.querySelectorAll(".spread")].map((r) => [
      r.querySelector("p")!.textContent,
      r.querySelector("cite")!.textContent,
      r.querySelector("button")!.textContent,
      (r.querySelector("blockquote") as HTMLElement).style.opacity,
    ]);
    expect(rows).toEqual(
      expect.arrayContaining([
        ["Great", "Mio (posting anonymously) on Band", "Hide", "1"],
        ["Rude", "Ruu on Band", "Show", "0.5"],
        ["Stray", "Ruu on ", "Hide", "1"],
      ]),
    );
    expect(rows).toHaveLength(3);
  });

  describe("archive editions", () => {
    it("starts with the add-entry form open and nothing to rank", async () => {
      const e = await makeEdition("draft", { isArchiveImport: true });
      const { body, getByRole, queryByRole, text } = await adminPage(e.id);
      expect([...body.querySelectorAll(".hero-edition .tag")].map((t) => t.textContent)).toEqual([
        "Draft",
        "Archive edition",
      ]);
      expect(text).not.toContain("submitted ballots");
      expect(queryByRole("group", { name: "Schedule (all times UTC)" })).toBeNull();
      expect(section(body, "conflicts")).toBeNull();
      expect(section(body, "comments")).toBeNull();
      expect((section(body, "entries")!.querySelector("details") as HTMLDetailsElement).open).toBe(true);
      expect(getByRole("button", { name: "Add entry" })).toBeTruthy();
      expect(queryByRole("button", { name: "Add award" })).toBeNull();
      expect(getByRole("button", { name: "Publish to the archive" })).toBeTruthy();
    });

    it("takes placements, scores and awards for past entries", async () => {
      const db = await testDb();
      const e = await makeEdition("draft", { isArchiveImport: true });
      const mix = await makeCriterion(e.id, { name: "Mix", position: 0 });
      const ranked = await makeEntry(e.id, { title: "Ranked", teamName: "Team R" });
      await makeEntry(e.id, { title: "Unranked", teamName: "Team U" });
      await db.insert(schema.results).values({
        editionId: e.id,
        entryId: ranked.id,
        placement: 2,
        overall: 4.13,
        criterionScores: { [mix.id]: 4.29 },
        source: "manual",
      });
      const stray = await makeEntry((await makeEdition("draft")).id);
      await db.insert(schema.awards).values([
        { editionId: e.id, entryId: ranked.id, label: "Best vibes", score: 4.64 },
        { editionId: e.id, entryId: stray.id, label: "Odd one" },
      ]);

      const { body, getByRole } = await adminPage(e.id);
      expect((section(body, "entries")!.querySelector("details") as HTMLDetailsElement).open).toBe(false);
      expect((getByRole("spinbutton", { name: "Placement of Ranked" }) as HTMLInputElement).value).toBe("2");
      expect((getByRole("spinbutton", { name: "Overall score of Ranked" }) as HTMLInputElement).value).toBe("4.13");
      expect((getByRole("spinbutton", { name: "Mix score of Ranked" }) as HTMLInputElement).value).toBe("4.29");
      expect((getByRole("spinbutton", { name: "Placement of Unranked" }) as HTMLInputElement).value).toBe("");
      expect((getByRole("spinbutton", { name: "Overall score of Unranked" }) as HTMLInputElement).value).toBe("");
      expect((getByRole("spinbutton", { name: "Mix score of Unranked" }) as HTMLInputElement).value).toBe("");
      const awardRows = [...section(body, "results")!.querySelectorAll("form")]
        .filter((f) => f.textContent!.includes("Remove"))
        .map((f) => f.querySelector("span")!.textContent);
      expect(awardRows).toEqual(["Best vibes: Team R (4.64)", "Odd one: "]);
      expect(getByRole("combobox", { name: "Entry" }).getAttribute("placeholder")).toBe("Search an entry…");
      expect(getByRole("combobox", { name: "Category (optional)" }).getAttribute("placeholder")).toBe("Custom award");
      expect(getByRole("button", { name: "Add award" })).toBeTruthy();
    });

    it("links to the published archive results", async () => {
      const e = await makeEdition("results", { isArchiveImport: true });
      await makeEntry(e.id, { title: "No Rubric Song" });
      const { getByRole, queryByRole } = await adminPage(e.id);
      expect(getByRole("spinbutton", { name: "Overall score of No Rubric Song" }).getAttribute("placeholder")).toBe(
        "Optional",
      );
      expect(queryByRole("combobox", { name: "Category (optional)" })).toBeNull();
      expect(getByRole("link", { name: "View results page" }).getAttribute("href")).toBe(`/editions/${e.slug}/results`);
      expect(getByRole("button", { name: "Unpublish" })).toBeTruthy();
      expect(queryByRole("button", { name: "Publish to the archive" })).toBeNull();
    });
  });
});
