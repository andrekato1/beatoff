import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOwner } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { OrganizersList } from "./OrganizersList";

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
      <OrganizersList users={users} meId={me.id} />
    </main>
  );
}
