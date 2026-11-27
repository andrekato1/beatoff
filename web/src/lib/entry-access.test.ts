import { addMember, makeEdition, makeEntry, makePerson, makeUser, schema, testDb } from "../../test/db";
import { parseRedirect, redirectOf } from "../../test/next";
import { describe, expect, it, vi } from "vitest";
import { getEditionById } from "./data";
import { ensurePerson, loadEditableEntry } from "./entry-access";

// Real data functions, but getEditionById can be made to miss: an entry can't outlive its
// edition in the database (cascade), so that guard is only reachable through a race.
vi.mock("./data", async (importOriginal) => {
  const mod = await importOriginal<typeof import("./data")>();
  return { ...mod, getEditionById: vi.fn(mod.getEditionById) };
});

const BACK = "/editions/x/submit";

describe("loadEditableEntry", () => {
  it("lets the captain edit while submissions are open", async () => {
    const captain = await makeUser();
    const edition = await makeEdition("submissions");
    const entry = await makeEntry(edition.id, { captainUserId: captain.id });
    const access = await loadEditableEntry(entry.id, captain, BACK);
    expect(access.isCaptain).toBe(true);
    expect(access.entry.id).toBe(entry.id);
    expect(access.edition).toMatchObject({ id: edition.id, phase: "submissions" });
  });

  it("lets a linked team member edit", async () => {
    const member = await makeUser();
    const edition = await makeEdition("submissions");
    const entry = await makeEntry(edition.id);
    await addMember(entry.id, (await makePerson({ userId: member.id })).id);
    expect((await loadEditableEntry(entry.id, member, BACK)).isCaptain).toBe(false);
  });

  it("sends back an error for a missing entry", async () => {
    const url = await redirectOf(() => loadEditableEntry("missing", { id: "u" } as never, BACK));
    expect(parseRedirect(url)).toMatchObject({ path: BACK, params: { error: "That entry no longer exists." } });
  });

  it("goes home if the edition disappeared", async () => {
    const captain = await makeUser();
    const entry = await makeEntry((await makeEdition("submissions")).id, { captainUserId: captain.id });
    vi.mocked(getEditionById).mockResolvedValueOnce(null);
    expect(await redirectOf(() => loadEditableEntry(entry.id, captain, BACK))).toBe("/");
  });

  it("refuses people who aren't on the team", async () => {
    const stranger = await makeUser();
    const entry = await makeEntry((await makeEdition("submissions")).id);
    const url = await redirectOf(() => loadEditableEntry(entry.id, stranger, BACK));
    expect(parseRedirect(url).params.error).toBe("You're not on that team.");
  });

  it("locks entries once submissions close", async () => {
    const captain = await makeUser();
    const entry = await makeEntry((await makeEdition("review")).id, { captainUserId: captain.id });
    const url = await redirectOf(() => loadEditableEntry(entry.id, captain, BACK));
    expect(parseRedirect(url).params.error).toBe("Submissions are closed, so entries can't be changed.");
  });
});

describe("ensurePerson", () => {
  it("returns the user's existing credit", async () => {
    const u = await makeUser();
    const p = await makePerson({ userId: u.id });
    expect((await ensurePerson(u)).id).toBe(p.id);
  });

  it("creates a credit named after the user on first use", async () => {
    const u = await makeUser({ displayName: "Mio" });
    const p = await ensurePerson(u);
    expect(p).toMatchObject({ displayName: "Mio", userId: u.id });
    expect(await (await testDb()).select().from(schema.people)).toHaveLength(1);
  });
});
