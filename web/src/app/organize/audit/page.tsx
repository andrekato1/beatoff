import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const metadata = { title: "Audit log" };

const fmt = (d: Date) =>
  d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) +
  " UTC";

function summarize(v: unknown) {
  if (v === null || v === undefined) return "";
  const s = JSON.stringify(v);
  return s.length > 160 ? `${s.slice(0, 160)}…` : s;
}

export default async function AuditPage() {
  const db = await getDb();
  const rows = await db
    .select({ log: schema.auditLog, actor: schema.users.displayName })
    .from(schema.auditLog)
    .leftJoin(schema.users, eq(schema.users.id, schema.auditLog.actorUserId))
    .orderBy(desc(schema.auditLog.at))
    .limit(300);

  return (
    <main>
      <h1 className="page-title">Audit log</h1>
      <p className="page-lede">Every organizer action, newest first.</p>
      {rows.length === 0 ? (
        <p className="empty">
          <b>Nothing yet.</b>Organizer actions show up here as they happen.
        </p>
      ) : (
        <div className="table-wrap" style={{ marginTop: 28 }}>
          <table className="table">
            <thead>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>What</th>
                <th>Before</th>
                <th>After</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ log, actor }) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{fmt(log.at)}</td>
                  <td>{actor ?? "Removed user"}</td>
                  <td>
                    <code>{log.action}</code>
                  </td>
                  <td className="muted small max-w-52 break-all">
                    <code>{summarize(log.before)}</code>
                  </td>
                  <td className="small max-w-52 break-all">
                    <code>{summarize(log.after)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
