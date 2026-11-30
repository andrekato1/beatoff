import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getComments, getCriteria, getEditionById, getEntry } from "@/lib/data";
import { phaseAtLeast } from "@/lib/phase";
import { ordinal } from "@/lib/results";
import { formatRoles } from "@/lib/roles";
import { score } from "@/lib/format";
import { watchUrl } from "@/lib/youtube";
import { Avatar } from "@/components/Avatar";
import { Video } from "@/components/Video";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const e = await getEntry((await params).id);
  return { title: e ? `${e.title} by ${e.teamName}` : "Entry" };
}

export default async function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [entry, user] = await Promise.all([getEntry(id), getCurrentUser()]);
  if (!entry) notFound();
  const edition = await getEditionById(entry.editionId);
  if (!edition) notFound();

  const onTeam = !!user && (entry.captainUserId === user.id || entry.members.some((m) => m.userId === user.id));
  const isPublic = phaseAtLeast(edition.phase, "voting") && entry.status === "active";
  if (!isPublic && !onTeam && !isOrganizer(user)) notFound();

  const showResults = edition.phase === "results";
  const db = await getDb();
  const [criteria, resultRows, comments] = await Promise.all([
    getCriteria(edition.id),
    showResults
      ? db
          .select()
          .from(schema.results)
          .where(and(eq(schema.results.editionId, edition.id), eq(schema.results.entryId, entry.id)))
      : Promise.resolve([]),
    showResults ? getComments([entry.id]) : Promise.resolve([]),
  ]);
  const result = resultRows[0];

  return (
    <main className="page wrap">
      <p className="hero-edition">
        <Link href={`/editions/${edition.slug}`}>Beatoff #{edition.number}</Link>
        {result && <span className="tag tag-ok">{ordinal(result.placement)} place</span>}
        {entry.status !== "active" && <span className="tag tag-warn">{entry.status}</span>}
        {showResults && (
          <Link
            href={`/editions/${edition.slug}/results`}
            className="text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
          >
            Edition results
          </Link>
        )}
      </p>
      <h1 className="page-title">{entry.title}</h1>
      <p className="page-lede">by {entry.teamName}</p>

      <div className="sr-body" style={{ paddingLeft: 0, marginTop: 32 }}>
        <div>
          <Video id={entry.youtubeId} title={entry.title} embeddable={entry.embeddable} />
          <p className="mt-3">
            <a
              href={watchUrl(entry.youtubeId)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-foreground uppercase underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
            >
              Watch on YouTube{entry.ytChannel ? ` (${entry.ytChannel})` : ""}
              <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
        <div>
          <ul className="sr-team-list">
            {entry.members.map((m) => (
              <li key={m.membershipId}>
                <Avatar person={m} />
                <span className="sr-member">
                  <Link href={`/people/${m.personId}`}>{m.displayName}</Link>
                  {m.roles.length > 0 && <span> ({formatRoles(m.roles).toLowerCase()})</span>}
                </span>
              </li>
            ))}
          </ul>
          {entry.description && <p className="prose">{entry.description}</p>}
          {entry.notes && (
            <>
              <h2 className="comments-title" style={{ marginTop: 22 }}>
                From the team
              </h2>
              <p className="prose">{entry.notes}</p>
            </>
          )}
        </div>
      </div>

      {result && criteria.length > 0 && (
        <section className="section" aria-labelledby="scores-title">
          <h2 className="section-title" id="scores-title">
            Scores
          </h2>
          <div className="table-wrap" style={{ marginTop: 20, maxWidth: 520 }}>
            <table className="table">
              <tbody>
                {criteria.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="num">{score(result.criterionScores[c.id])}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <b>Overall</b>
                  </td>
                  <td className="num">
                    <b>{score(result.overall)}</b>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {comments.length > 0 && (
        <section className="section" aria-labelledby="comments-title">
          <h2 className="section-title" id="comments-title">
            Comments from voters
          </h2>
          <div style={{ marginTop: 20, maxWidth: 640 }}>
            {comments.map((c, i) => (
              <blockquote className="comment" key={i}>
                <p>{c.body}</p>
                <cite>{c.author ?? "Anonymous"}</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
