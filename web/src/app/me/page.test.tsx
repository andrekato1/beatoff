import { makePerson, makeUser, signIn } from "../../../test/db";
import { parseRedirect, redirectOf } from "../../../test/next";
import { describe, expect, it } from "vitest";
import MePage from "./page";

describe("MePage", () => {
  it("asks visitors to sign in", async () => {
    expect(parseRedirect(await redirectOf(() => MePage()))).toMatchObject({ path: "/signin", params: { next: "/me" } });
  });

  it("goes to the member's profile", async () => {
    const u = await makeUser();
    const p = await makePerson({ userId: u.id });
    await signIn(u);
    expect(await redirectOf(() => MePage())).toBe(`/people/${p.id}`);
  });

  it("goes home for a member with no credit", async () => {
    await signIn(await makeUser());
    expect(await redirectOf(() => MePage())).toBe("/");
  });
});
