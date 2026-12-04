import { makeEdition, makeEntry, makeUser, signIn } from "@test/db";
import { describe, expect, it } from "vitest";
import { GET } from "./route";

const req = (query: string) => new Request(`https://beatoff.example/organize/export/download${query}`);

describe("GET /organize/export/download", () => {
  it("refuses non-organizers", async () => {
    expect((await GET(req("?dataset=editions"))).status).toBe(403);
    await signIn(await makeUser({ siteRole: "member" }));
    expect((await GET(req("?dataset=editions"))).status).toBe(403);
  });

  it("rejects unknown datasets and missing editions", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    expect((await GET(req(""))).status).toBe(400);
    expect((await GET(req("?dataset=nope"))).status).toBe(400);
    expect((await GET(req("?dataset=edition&editionId=missing"))).status).toBe(404);
  });

  it("streams CSV spreadsheets as downloadable attachments for organizers", async () => {
    await signIn(await makeUser({ siteRole: "organizer" }));
    const ed = await makeEdition("results", { number: 2, slug: "beatoff-2", theme: "Duality" });
    await makeEntry(ed.id, { title: "Acting", teamName: "Erikk" });

    const res = await GET(req(`?dataset=edition&editionId=${ed.id}`));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
    expect(res.headers.get("Content-Disposition")).toBe('attachment; filename="beatoff-2-data.csv"');
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = await res.text();
    expect(body).toContain("Acting");

    const allEditions = await GET(req("?dataset=editions"));
    expect(allEditions.status).toBe(200);
    expect(allEditions.headers.get("Content-Disposition")).toBe('attachment; filename="beatoff-editions.csv"');
  });
});
