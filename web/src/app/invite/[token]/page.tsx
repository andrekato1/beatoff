import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { getEditionById, getEntry } from "@/lib/data";
import { ensurePerson } from "@/lib/entry-access";
import { MEMBER_ROLES } from "@/lib/roles";
import { AvatarStack } from "@/components/Avatar";
import { RoleChecks } from "@/components/RoleChecks";

export const metadata = { title: "Join a team" };

async function loadInvite(token: string) {
  const db = await getDb();
  const [invite] = await db
    .select()
    .from(schema.invites)
    .where(and(eq(schema.invites.token, token), gt(schema.invites.expiresAt, new Date())));
  if (!invite) return null;
  const entry = await getEntry(invite.entryId);
  if (!entry) return null;
  const edition = await getEditionById(entry.editionId);
  if (!edition) return null;
  return { entry, edition };
}

async function joinTeam(token: string, fd: FormData) {
  "use server";
  const user = await requireUser(`/invite/${token}`);
  const found = await loadInvite(token);
  if (!found || found.edition.phase !== "submissions") redirect(`/invite/${token}`);
  const { entry, edition } = found!;
  const person = await ensurePerson(user);
  const roles = fd
    .getAll("roles")
    .map(String)
    .filter((r) => (MEMBER_ROLES as readonly string[]).includes(r));
  const db = await getDb();
  await db
    .insert(schema.entryMembers)
    .values({ entryId: entry.id, personId: person.id, roles })
    .onConflictDoUpdate({ target: [schema.entryMembers.entryId, schema.entryMembers.personId], set: { roles } });
  redirect(
    `/editions/${edition.slug}/submit?entry=${entry.id}&ok=${encodeURIComponent(`You joined ${entry.teamName}.`)}`,
  );
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [found, user] = await Promise.all([loadInvite(token), getCurrentUser()]);

  if (!found) {
    return (
      <main className="page wrap page-narrow">
        <h1 className="page-title">This invite has expired</h1>
        <p className="page-lede">Ask your team captain for a new invite link.</p>
      </main>
    );
  }
  const { entry, edition } = found;
  const already = !!user && entry.members.some((m) => m.userId === user.id);

  return (
    <main className="page wrap page-narrow">
      <p className="hero-edition">Beatoff #{edition.number}</p>
      <h1 className="page-title">Join {entry.teamName}</h1>
      <p className="page-lede">
        “{entry.title}” for the theme {edition.theme}.
      </p>
      <div className="row" style={{ marginTop: 18 }}>
        <AvatarStack team={entry.teamName} members={entry.members} />
        <span className="muted small">{entry.members.map((m) => m.displayName).join(", ")}</span>
      </div>

      <div className="panel" style={{ marginTop: 32 }}>
        {edition.phase !== "submissions" ? (
          <p style={{ margin: 0 }}>Submissions are closed, so teams can’t change any more.</p>
        ) : !user ? (
          <div className="stack">
            <p style={{ margin: 0 }}>Sign in with Discord to join the team.</p>
            <Link className="btn btn-primary" href={`/signin?next=${encodeURIComponent(`/invite/${token}`)}`}>
              Sign in to join
            </Link>
          </div>
        ) : already ? (
          <div className="stack">
            <p style={{ margin: 0 }}>You’re already on this team.</p>
            <Link className="btn btn-ghost" href={`/editions/${edition.slug}/submit?entry=${entry.id}`}>
              Go to the entry
            </Link>
          </div>
        ) : (
          <form className="form" action={joinTeam.bind(null, token)}>
            <RoleChecks legend="What are you doing on this track?" />
            <p className="small muted" style={{ margin: 0 }}>
              One team per person, except as {edition.exemptRoles.join(" or ")}.
            </p>
            <div>
              <button className="btn btn-primary" type="submit">
                Join {entry.teamName}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
