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
} from "../../../test/db";
import { NotFoundError, redirectOf } from "../../../test/next";
import { renderPage } from "../../../test/render";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { audit } from "@/lib/audit";
import AuditPage, { metadata as auditMetadata } from "./audit/page";
import PreviewPage, { metadata as previewMetadata } from "./editions/[id]/preview/page";
import OrganizePage from "./page";
import PeoplePage, { metadata as peopleMetadata } from "./people/page";
import TeamPage, { metadata as teamMetadata } from "./team/page";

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

describe("AuditPage", () => {
  it("says when nothing has happened yet", async () => {
    expect(auditMetadata.title).toBe("Audit log");
    expect((await renderPage(AuditPage())).text).toContain("Nothing yet.");
  });

  it("lists actions newest first, with short summaries", async () => {
    const db = await testDb();
    const mio = await makeUser({ displayName: "Mio" });
    const gone = await makeUser();
    await audit(mio.id, "edition.create", "edition", "e1", null, { theme: "Rain" });
    await audit(gone.id, "edition.update", "edition", "e1", { notes: "x".repeat(200) }, undefined);
    await db.delete(schema.users).where(eq(schema.users.id, gone.id));
    const [older, newer] = await db.select().from(schema.auditLog).orderBy(schema.auditLog.action);
    await db.update(schema.auditLog).set({ at: new Date("2026-11-20T09:05:00Z") }).where(eq(schema.auditLog.id, older.id));
    await db.update(schema.auditLog).set({ at: new Date("2026-11-21T10:30:00Z") }).where(eq(schema.auditLog.id, newer.id));

    const { body } = await renderPage(AuditPage());
    const rows = [...body.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent));
    expect(rows[0].slice(0, 3)).toEqual(["21 Nov, 10:30 UTC", "Removed user", "edition.update"]);
    expect(rows[0][3]).toBe(`${JSON.stringify({ notes: "x".repeat(200) }).slice(0, 160)}…`);
    expect(rows[0][4]).toBe("");
    expect(rows[1]).toEqual(["20 Nov, 09:05 UTC", "Mio", "edition.create", "", '{"theme":"Rain"}']);
  });
});

describe("TeamPage", () => {
  it("is for owners only", async () => {
    expect(teamMetadata.title).toBe("Organizers");
    await signIn(await makeUser({ siteRole: "organizer" }));
    expect(await redirectOf(() => TeamPage(search()))).toBe("/organize");
  });

  it("lists owners, organizers and members with the right controls", async () => {
    const me = await makeUser({ siteRole: "owner", displayName: "Zed", username: "zed" });
    await makeUser({ siteRole: "owner", displayName: "Amy", username: "amy" });
    await makeUser({ siteRole: "organizer", displayName: "Mio", username: "mio" });
    await makeUser({ siteRole: "member", displayName: "Bo", username: "bo", isGuildMember: false });
    await signIn(me);

    const { body, getByRole } = await renderPage(TeamPage(search({ error: "Unknown role." })));
    expect(getByRole("alert").textContent).toBe("Unknown role.");
    const rows = [...body.querySelectorAll(".members li")].map((li) => [
      li.querySelector(".who")!.textContent,
      li.querySelector("button")?.textContent ?? li.querySelector(".tag")!.textContent,
      (li.querySelector('input[name="role"]') as HTMLInputElement | null)?.value ?? null,
    ]);
    expect(rows).toEqual([
      ["Amy@amy", "owner", null],
      ["Zed@zed", "owner", null],
      ["Mio@mio", "Remove organizer", "member"],
      ["Bo@bo, not in the server", "Make organizer", "organizer"],
    ]);
  });
});

describe("PeoplePage", () => {
  it("separates name-only credits from Discord accounts, with credit counts", async () => {
    expect(peopleMetadata.title).toBe("People");
    const u = await makeUser({ username: "kaede" });
    const kaede = await makePerson({ userId: u.id, displayName: "Kaede" });
    const guest = await makePerson({ displayName: "Guest" });
    const solo = await makePerson({ displayName: "Another" });
    const e = await makeEdition("results");
    for (const entry of [await makeEntry(e.id), await makeEntry(e.id)]) await addMember(entry.id, guest.id);
    await addMember((await makeEntry(e.id)).id, kaede.id);
    await addMember((await makeEntry(e.id)).id, solo.id);
    const quiet = await makePerson({ userId: (await makeUser({ username: "quiet" })).id, displayName: "Quiet" });

    const { body, getByRole, getAllByRole } = await renderPage(PeoplePage(search({ ok: "Name saved." })));
    expect(getByRole("status").textContent).toBe("Name saved.");
    const options = (id: string) => [...body.querySelectorAll(`#${id} option`)].map((o) => o.textContent);
    expect(options("from")).toEqual([
      "Pick a credit",
      "Another (name only)",
      "Guest (name only)",
      "Kaede (@kaede)",
      "Quiet (@quiet)",
    ]);
    expect(options("into")).toEqual([
      "Pick who it is",
      "Kaede (@kaede)",
      "Quiet (@quiet)",
      "Another (name only)",
      "Guest (name only)",
    ]);

    expect(getByRole("heading", { name: "Name-only credits (2)" })).toBeTruthy();
    expect(getByRole("heading", { name: "Discord accounts (2)" })).toBeTruthy();
    expect(getAllByRole("textbox", { name: "Name" }).map((i) => (i as HTMLInputElement).value)).toEqual(["Another", "Guest"]);
    const counts = getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")]);
    expect(counts).toEqual([
      ["1 credit", `/people/${solo.id}`],
      ["2 credits", `/people/${guest.id}`],
      ["1 credit", `/people/${kaede.id}`],
      ["0 credits", `/people/${quiet.id}`],
    ]);
  });
});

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
    await (await testDb()).insert(schema.comments).values({ ballotId: ballot.id, entryId: entry.id, body: "Good", anonymous: true });

    const { body, getByRole } = await renderPage(PreviewPage(params(e.id)));
    expect(body.querySelector(".notice")!.textContent).toMatch(/^Preview from 1 submitted ballot\. Nothing here is public/);
    expect(getByRole("link", { name: "Back to the edition" }).getAttribute("href")).toBe(`/organize/editions/${e.id}#results`);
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

