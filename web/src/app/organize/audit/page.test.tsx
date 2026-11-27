import { makeUser, schema, testDb } from "../../../../test/db";
import { renderPage } from "../../../../test/render";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { audit } from "@/lib/audit";
import AuditPage, { metadata as auditMetadata } from "./page";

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
    await db
      .update(schema.auditLog)
      .set({ at: new Date("2026-11-20T09:05:00Z") })
      .where(eq(schema.auditLog.id, older.id));
    await db
      .update(schema.auditLog)
      .set({ at: new Date("2026-11-21T10:30:00Z") })
      .where(eq(schema.auditLog.id, newer.id));

    const { body } = await renderPage(AuditPage());
    const rows = [...body.querySelectorAll("tbody tr")].map((tr) =>
      [...tr.querySelectorAll("td")].map((td) => td.textContent),
    );
    expect(rows[0].slice(0, 3)).toEqual(["21 Nov, 10:30 UTC", "Removed user", "edition.update"]);
    expect(rows[0][3]).toBe(`${JSON.stringify({ notes: "x".repeat(200) }).slice(0, 160)}…`);
    expect(rows[0][4]).toBe("");
    expect(rows[1]).toEqual(["20 Nov, 09:05 UTC", "Mio", "edition.create", "", '{"theme":"Rain"}']);
  });
});
