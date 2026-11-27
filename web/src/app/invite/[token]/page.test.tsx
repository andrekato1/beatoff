import {
  addMember,
  datesFor,
  makeEdition,
  makeEntry,
  makePerson,
  makeUser,
  schema,
  signIn,
  testDb,
} from "../../../../test/db";
import { form } from "../../../../test/form";
import { cookieJar, parseRedirect, redirectOf } from "../../../../test/next";
import { formActions, renderPage } from "../../../../test/render";
import { asc, eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import type { Phase } from "@/lib/phase";
import { getEditionById, getEntry } from "@/lib/data";
import InvitePage, { metadata } from "./page";

// Real data functions; these can be made to miss, which the database alone can't do
// (an invite is deleted with its entry, and an entry with its edition).
vi.mock("@/lib/data", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/data")>();
  return { ...mod, getEntry: vi.fn(mod.getEntry), getEditionById: vi.fn(mod.getEditionById) };
});

const params = (token: string) => ({ params: Promise.resolve({ token }) });
const invitePage = (token: string) => renderPage(InvitePage(params(token)));

/** An entry with a captain and an invite link. */
async function invite(phase: Phase = "submissions", expiresInHours = 24) {
  const edition = await makeEdition(phase, { number: 7, theme: "Night drive", exemptRoles: ["vocals", "drums"] });
  const entry = await makeEntry(edition.id, { teamName: "The Band", title: "Our Song" });
  await addMember(entry.id, (await makePerson({ displayName: "Kaede" })).id);
  const token = `tok-${Math.random()}`;
  await (
    await testDb()
  )
    .insert(schema.invites)
    .values({ token, entryId: entry.id, expiresAt: new Date(Date.now() + expiresInHours * 3600 * 1000) });
  return { edition, entry, token };
}

/** The team's members as [name, roles], in the order they joined. */
async function team(entryId: string) {
  const rows = await (
    await testDb()
  )
    .select({ name: schema.people.displayName, roles: schema.entryMembers.roles })
    .from(schema.entryMembers)
    .innerJoin(schema.people, eq(schema.people.id, schema.entryMembers.personId))
    .where(eq(schema.entryMembers.entryId, entryId))
    .orderBy(asc(schema.entryMembers.createdAt));
  return rows.map((r) => [r.name, r.roles]);
}

/** The join action bound into the page's form, for the signed-in user. */
async function joinAction(token: string) {
  const [join] = formActions(await InvitePage(params(token)));
  return join;
}

describe("InvitePage", () => {
  it("says an unknown or expired invite has expired", async () => {
    expect(metadata.title).toBe("Join a team");
    expect((await invitePage("nope")).getByRole("heading", { level: 1 }).textContent).toBe("This invite has expired");
    const { token } = await invite("submissions", -1);
    expect((await invitePage(token)).getByRole("heading", { level: 1 }).textContent).toBe("This invite has expired");
  });

  it("treats an invite whose entry or edition is gone as expired", async () => {
    const { token } = await invite();
    vi.mocked(getEntry).mockResolvedValueOnce(null);
    expect((await invitePage(token)).text).toContain("This invite has expired");
    vi.mocked(getEditionById).mockResolvedValueOnce(null);
    expect((await invitePage(token)).text).toContain("This invite has expired");
  });

  it("asks visitors to sign in to join", async () => {
    const { token } = await invite();
    const { getByRole, text } = await invitePage(token);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Join The Band");
    expect(text).toContain("Beatoff #7");
    expect(text).toContain("“Our Song” for the theme Night drive.");
    expect(getByRole("img", { name: "The Band: Kaede" })).toBeTruthy();
    expect(getByRole("link", { name: "Sign in to join" }).getAttribute("href")).toBe(
      `/signin?next=${encodeURIComponent(`/invite/${token}`)}`,
    );
  });

  it("says when submissions have closed", async () => {
    const { token } = await invite("review");
    await signIn(await makeUser());
    expect((await invitePage(token)).text).toContain("Submissions are closed, so teams can’t change any more.");
  });

  it("tells members they're already on the team", async () => {
    const { token, entry, edition } = await invite();
    const u = await makeUser();
    await addMember(entry.id, (await makePerson({ userId: u.id })).id);
    await signIn(u);
    const { getByRole } = await invitePage(token);
    expect(getByRole("link", { name: "Go to the entry" }).getAttribute("href")).toBe(
      `/editions/${edition.slug}/submit?entry=${entry.id}`,
    );
  });

  it("lets a signed-in member join with their roles", async () => {
    const { token, entry, edition } = await invite();
    const u = await makeUser({ displayName: "Ruu" });
    await signIn(u);
    const page = await invitePage(token);
    expect(page.getByRole("button", { name: "Join The Band" })).toBeTruthy();
    expect(page.text).toContain("One team per person, except as vocals or drums.");

    const join = await joinAction(token);
    const res = parseRedirect(await redirectOf(() => join(form({ roles: ["bass", "nonsense"] }))));
    expect(res).toMatchObject({
      path: `/editions/${edition.slug}/submit`,
      params: { entry: entry.id, ok: "You joined The Band." },
    });
    expect(await team(entry.id)).toEqual([
      ["Kaede", []],
      ["Ruu", ["bass"]],
    ]);
  });

  it("updates the roles of someone who joins twice", async () => {
    const { token, entry } = await invite();
    await signIn(await makeUser({ displayName: "Ruu" }));
    const join = await joinAction(token);
    await redirectOf(() => join(form({ roles: ["bass"] })));
    await redirectOf(() => join(form({ roles: ["keys", "mix"] })));
    expect(await team(entry.id)).toEqual([
      ["Kaede", []],
      ["Ruu", ["keys", "mix"]],
    ]);
  });

  it("checks the invite again when joining", async () => {
    const { token, edition } = await invite();
    await signIn(await makeUser());
    const join = await joinAction(token);

    await (await testDb()).update(schema.editions).set(datesFor("review")).where(eq(schema.editions.id, edition.id));
    expect(await redirectOf(() => join(form()))).toBe(`/invite/${token}`);

    await (await testDb()).delete(schema.invites);
    expect(await redirectOf(() => join(form()))).toBe(`/invite/${token}`);
  });

  it("asks someone whose session ended to sign in again", async () => {
    const { token } = await invite();
    await signIn(await makeUser());
    const join = await joinAction(token);
    cookieJar.clear();
    expect(parseRedirect(await redirectOf(() => join(form())))).toMatchObject({
      path: "/signin",
      params: { next: `/invite/${token}` },
    });
  });
});
