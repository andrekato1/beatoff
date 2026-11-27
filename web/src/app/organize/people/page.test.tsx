import { addMember, makeEdition, makeEntry, makePerson, makeUser } from "../../../../test/db";
import { renderPage } from "../../../../test/render";
import { describe, expect, it } from "vitest";
import PeoplePage, { metadata as peopleMetadata } from "./page";

const search = (sp: { ok?: string; error?: string } = {}) => ({ searchParams: Promise.resolve(sp) });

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
    expect(getAllByRole("textbox", { name: "Name" }).map((i) => (i as HTMLInputElement).value)).toEqual([
      "Another",
      "Guest",
    ]);
    const counts = getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")]);
    expect(counts).toEqual([
      ["1 credit", `/people/${solo.id}`],
      ["2 credits", `/people/${guest.id}`],
      ["1 credit", `/people/${kaede.id}`],
      ["0 credits", `/people/${quiet.id}`],
    ]);
  });
});
