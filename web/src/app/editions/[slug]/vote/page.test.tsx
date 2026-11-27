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
} from "../../../../../test/db";
import { NotFoundError, parseRedirect, redirectOf } from "../../../../../test/next";
import { renderPage } from "../../../../../test/render";
import { describe, expect, it } from "vitest";
import VotePage, { metadata } from "./page";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const votePage = (slug: string) => renderPage(VotePage(params(slug)));

async function voter(over: Parameters<typeof makeUser>[0] = {}) {
  const u = await makeUser(over);
  await signIn(u);
  return u;
}

describe("VotePage", () => {
  it("asks visitors to sign in first", async () => {
    expect(metadata.title).toBe("Vote");
    expect(parseRedirect(await redirectOf(() => VotePage(params("beatoff-7"))))).toMatchObject({
      path: "/signin",
      params: { next: "/editions/beatoff-7/vote" },
    });
  });

  it("404s for unknown and draft editions", async () => {
    await voter();
    await expect(VotePage(params("nope"))).rejects.toBeInstanceOf(NotFoundError);
    const draft = await makeEdition("draft");
    await expect(VotePage(params(draft.slug))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("says when voting opens during review", async () => {
    await voter();
    const e = await makeEdition("review", { number: 7, theme: "Rain", votingOpenAt: new Date("2099-01-02T18:00:00Z") });
    const { getByRole, body } = await votePage(e.slug);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Vote: Rain");
    expect(getByRole("link", { name: "Beatoff #7" }).getAttribute("href")).toBe(`/editions/${e.slug}`);
    expect(body.querySelector(".page-lede")!.textContent).toBe("Voting isn’t open for this edition.");
    expect(body.querySelector(".muted")!.textContent).toBe("Voting opens on 2 January, 18:00 UTC.");
  });

  it("explains other blockers without a date", async () => {
    await voter({ isGuildMember: false });
    const e = await makeEdition("voting");
    const { body } = await votePage(e.slug);
    expect(body.querySelector(".page-lede")!.textContent).toMatch(/members of the JLR Discord server/);
    expect(body.querySelector(".muted")).toBeNull();
  });

  it("says when there's no rubric or nothing else to score", async () => {
    const u = await voter();
    const e = await makeEdition("voting");
    await makeEntry(e.id);
    expect((await votePage(e.slug)).text).toContain("Nothing to score yet.The organizers haven’t set the rubric.");

    const other = await makeEdition("voting");
    await makeCriterion(other.id);
    await makeEntry(other.id, { captainUserId: u.id });
    const { text } = await votePage(other.slug);
    expect(text).toContain("Nothing to score yet.There are no other entries to score.");
    expect(text).toContain("Your own team’s entry is left out.");
  });

  it("shows the ballot, filled in from what the voter saved", async () => {
    const u = await voter();
    const e = await makeEdition("voting", { votingCloseAt: new Date("2099-01-09T12:00:00Z") });
    const c = await makeCriterion(e.id, { name: "Mix" });
    const a = await makeEntry(e.id, { title: "Song A", teamName: "Team A" });
    await addMember(a.id, (await makePerson({ displayName: "Kaede" })).id);
    const b = await makeEntry(e.id, { title: "Song B" });
    const ballot = await makeBallot(e.id, u.id, [{ entryId: a.id, criterionId: c.id, value: 4 }], false);
    await (
      await testDb()
    )
      .insert(schema.comments)
      .values({ ballotId: ballot.id, entryId: b.id, body: "Hmm", anonymous: true });

    const { body, getByRole, text } = await votePage(e.slug);
    expect(text).toContain("until voting closes on 9 January, 12:00 UTC.");
    expect(text).not.toContain("Your own team’s entry is left out.");
    expect(body.querySelectorAll("article")).toHaveLength(2);
    expect(getByRole("img", { name: "Team A: Kaede" })).toBeTruthy();
    expect(body.querySelector(`input[name="${a.id}|${c.id}"][value="4"]`)!.hasAttribute("checked")).toBe(true);
    expect(body.querySelector(`#c-${b.id}`)!.textContent).toBe("Hmm");
    expect(body.querySelector(".ballot-progress b")!.textContent).toBe("1 of 2");
    expect(text).not.toContain("Ballot submitted");
  });

  it("marks a submitted ballot", async () => {
    const u = await voter();
    const e = await makeEdition("voting");
    const c = await makeCriterion(e.id);
    const a = await makeEntry(e.id);
    await makeBallot(e.id, u.id, [{ entryId: a.id, criterionId: c.id, value: 2 }]);
    expect((await votePage(e.slug)).text).toContain("Ballot submitted");
  });

  it("starts an empty ballot for a first-time voter", async () => {
    await voter();
    const e = await makeEdition("voting");
    await makeCriterion(e.id);
    await makeEntry(e.id);
    const { body } = await votePage(e.slug);
    expect(body.querySelector(".ballot-progress b")!.textContent).toBe("0 of 1");
  });
});
