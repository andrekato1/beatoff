import { auditRows, makeUser } from "../../test/db";
import { describe, expect, it } from "vitest";
import { audit } from "./audit";

describe("audit", () => {
  it("records who did what, with before and after values", async () => {
    const u = await makeUser();
    const when = new Date("2026-11-26T10:00:00Z");
    await audit(u.id, "edition.update", "edition", "e1", { theme: "Old", at: when }, { theme: "New" });
    const [row] = await auditRows();
    expect(row).toMatchObject({
      actorUserId: u.id,
      action: "edition.update",
      targetType: "edition",
      targetId: "e1",
      // Values go through JSON, so dates are stored as strings.
      before: { theme: "Old", at: "2026-11-26T10:00:00.000Z" },
      after: { theme: "New" },
    });
    expect(row.at).toBeInstanceOf(Date);
  });

  it("leaves before and after empty by default", async () => {
    const u = await makeUser();
    await audit(u.id, "results.unpublish", "edition", null);
    const [row] = await auditRows();
    expect(row).toMatchObject({ targetId: null, before: null, after: null });
  });
});
