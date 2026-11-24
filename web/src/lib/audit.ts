import "server-only";
import { getDb, schema } from "@/db";

/** Records an organizer action: who, what, when, and before/after values. */
export async function audit(
  actorUserId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  before: unknown = null,
  after: unknown = null,
) {
  const db = await getDb();
  await db.insert(schema.auditLog).values({
    actorUserId,
    action,
    targetType,
    targetId,
    before: before === null ? null : JSON.parse(JSON.stringify(before)),
    after: after === null ? null : JSON.parse(JSON.stringify(after)),
  });
}
