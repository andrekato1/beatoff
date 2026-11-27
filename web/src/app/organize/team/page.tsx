import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOwner } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { Flash } from "@/components/Flash";
import { setSiteRole } from "@/app/organize/actions";

export const metadata = { title: "Organizers" };

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const me = await requireOwner();
  const sp = await searchParams;
  const db = await getDb();
  const users = await db.select().from(schema.users).orderBy(asc(schema.users.displayName));
  const rank = { owner: 0, organizer: 1, member: 2 } as const;
  users.sort((a, b) => rank[a.siteRole] - rank[b.siteRole]);

  return (
    <main>
      <h1 className="page-title">Organizers</h1>
      <p className="page-lede">
        Organizers can set up editions, review entries, moderate comments and publish results. Everything they do is
        recorded in the audit log. People appear here after they sign in once.
      </p>
      <div style={{ marginTop: 24 }}>
        <Flash ok={sp.ok} error={sp.error} />
      </div>
      <ul className="members">
        {users.map((u) => (
          <li key={u.id}>
            <Avatar person={{ ...u, userId: u.id }} />
            <span className="who">
              <b>{u.displayName}</b>
              <span>
                @{u.username}
                {u.isGuildMember ? "" : ", not in the server"}
              </span>
            </span>
            {u.siteRole === "owner" || u.id === me.id ? (
              <span className="tag tag-ok">{u.siteRole}</span>
            ) : (
              <form className="row" action={setSiteRole.bind(null, u.id)}>
                <input type="hidden" name="role" value={u.siteRole === "organizer" ? "member" : "organizer"} />
                {u.siteRole === "organizer" && <span className="tag tag-ok">organizer</span>}
                <button
                  className={u.siteRole === "organizer" ? "btn btn-small btn-danger" : "btn btn-small"}
                  type="submit"
                >
                  {u.siteRole === "organizer" ? "Remove organizer" : "Make organizer"}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
