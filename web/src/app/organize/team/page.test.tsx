import { makeUser, signIn } from "../../../../test/db";
import { redirectOf } from "../../../../test/next";
import { renderPage } from "../../../../test/render";
import { describe, expect, it } from "vitest";
import TeamPage, { metadata as teamMetadata } from "./page";

const search = (sp: { ok?: string; error?: string } = {}) => ({ searchParams: Promise.resolve(sp) });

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
