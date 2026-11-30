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
import { NotFoundError, parseRedirect, redirectOf } from "@test/next";
import { renderPage } from "@test/render";
import { describe, expect, it } from "vitest";
import VoteSessionPage, { metadata } from "./page";

const args = (slug: string, entry?: string) => ({
  params: Promise.resolve({ slug }),
  searchParams: entry ? Promise.resolve({ entry }) : undefined,
});

async function voter(over: Parameters<typeof makeUser>[0] = {}) {
  const u = await makeUser(over);
  await signIn(u);
  return u;
}

describe("VoteSessionPage", () => {
  it("asks visitors to sign in and 404s for unknown or draft editions", async () => {
    expect(metadata.title).toBe("Voting session");
    expect(parseRedirect(await redirectOf(() => VoteSessionPage(args("beatoff-7"))))).toMatchObject({
      path: "/signin",
      params: { next: "/editions/beatoff-7/vote/session" },
    });

    await voter();
    await expect(VoteSessionPage(args("nope"))).rejects.toBeInstanceOf(NotFoundError);
    const draft = await makeEdition("draft");
    await expect(VoteSessionPage(args(draft.slug))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("redirects back to the ballot summary when voting is blocked or nothing is scorable", async () => {
    await voter();
    const closed = await makeEdition("review");
    expect(parseRedirect(await redirectOf(() => VoteSessionPage(args(closed.slug)))).path).toBe(
      `/editions/${closed.slug}/vote`,
    );

    const open = await makeEdition("voting");
    await makeEntry(open.id);
    expect(parseRedirect(await redirectOf(() => VoteSessionPage(args(open.slug)))).path).toBe(
      `/editions/${open.slug}/vote`,
    );
  });

  it("renders the dedicated full-screen voting session with saved scores, comments, and requested entry", async () => {
    const u = await voter();
    const e = await makeEdition("voting", { number: 4, theme: "Midnight" });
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

    const { body, getByRole } = await renderPage(VoteSessionPage(args(e.slug, b.id)));
    expect(getByRole("button", { name: "All entries shortcut" }).textContent).toContain("2 / 2");
    expect(body.querySelector(`input[name="${a.id}|${c.id}"][value="4"]`)!.hasAttribute("checked")).toBe(true);
    expect(body.querySelector(`#c-${b.id}`)!.textContent).toBe("Hmm");
  });
});
