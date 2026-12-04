import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getComments, getCriteria, getEditionById, getEntry } from "@/lib/data";
import { formatWeight, hasCustomWeights, ordinal } from "@/lib/results";
import { phaseAtLeast } from "@/lib/phase";
import { formatRoles } from "@/lib/roles";
import { score } from "@/lib/format";
import { thumbnailUrl, watchUrl } from "@/lib/youtube";
import { Avatar, AvatarStack } from "@/components/Avatar";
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
  const weighted = hasCustomWeights(criteria);
  const hasMainColumn = Boolean(entry.description || entry.notes || comments.length > 0);
  const hasSideColumn = Boolean((result && criteria.length > 0) || entry.members.length > 0);

  return (
    <main className="pb-24">
      {/* Cinematic theater stage matching the home feed and voting session */}
      <section className="relative overflow-hidden border-b border-foreground bg-background">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnailUrl(entry.youtubeId)}
            alt=""
            className="absolute -inset-16 size-[calc(100%+8rem)] scale-125 object-cover opacity-45 blur-[80px] saturate-200"
          />
          <div className="absolute inset-0 bg-background/60" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-10 md:py-10">
          <p className="hero-edition mb-0! flex flex-wrap items-center gap-3">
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

          <div className="w-full border border-foreground/50 bg-background shadow-2xl [&_.video-frame]:rounded-none! [&_.video-frame]:border-0!">
            <Video id={entry.youtubeId} title={entry.title} embeddable={entry.embeddable} />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-foreground/30 pt-4">
            <div className="min-w-0">
              <h1 className="page-title text-[clamp(1.75rem,4vw,3.25rem)]! leading-[0.98]!">{entry.title}</h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <AvatarStack team={entry.teamName} members={entry.members} />
                <p className="page-lede mt-0! text-base!">by {entry.teamName}</p>
              </div>
            </div>
            <a href={watchUrl(entry.youtubeId)} target="_blank" rel="noreferrer" className="btn btn-small shrink-0">
              Watch on YouTube{entry.ytChannel ? ` (${entry.ytChannel})` : ""}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* YouTube-style content area: description & comments on the left, scores & team on the right */}
      {(hasMainColumn || hasSideColumn) && (
        <div
          className={
            hasMainColumn && hasSideColumn
              ? "mx-auto grid w-full max-w-6xl gap-10 px-4 pt-10 md:px-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)] lg:items-start"
              : "mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-10 md:px-10"
          }
        >
          {hasMainColumn && (
            <div className="flex min-w-0 flex-col gap-10">
              {(entry.description || entry.notes) && (
                <section className="flex flex-col gap-5 border border-foreground/25 bg-card/40 p-5 md:p-6">
                  {entry.description && <p className="prose max-w-none! text-foreground/90!">{entry.description}</p>}
                  {entry.notes && (
                    <div className={entry.description ? "border-t border-foreground/20 pt-5" : undefined}>
                      <h2 className="comments-title font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        From the team
                      </h2>
                      <p className="prose max-w-none!">{entry.notes}</p>
                    </div>
                  )}
                </section>
              )}

              {comments.length > 0 && (
                <section id="comments" aria-labelledby="comments-title">
                  <div className="mb-6 flex items-baseline gap-3 border-b border-foreground/25 pb-3">
                    <h2 className="font-display text-2xl uppercase md:text-3xl" id="comments-title">
                      Comments from voters
                    </h2>
                    <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                      {comments.length}
                    </span>
                  </div>
                  <div className="flex flex-col gap-4">
                    {comments.map((c, i) => (
                      <blockquote
                        className={
                          c.author
                            ? "comment mb-0! border-primary! bg-primary/8 py-3 pr-4 pl-4"
                            : "comment mb-0! border-foreground/25! py-2.5 pr-2 pl-4"
                        }
                        key={i}
                      >
                        <p className="whitespace-pre-line text-foreground/95">{c.body}</p>
                        <cite className={c.author ? "text-primary!" : undefined}>{c.author ?? "Anonymous"}</cite>
                      </blockquote>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {hasSideColumn && (
            <aside className="flex flex-col gap-6 lg:sticky lg:top-8">
              {result && criteria.length > 0 && (
                <section className="border border-foreground/30 bg-background p-5" aria-labelledby="scores-title">
                  <h2 className="mb-4 font-display text-xl uppercase" id="scores-title">
                    Scores
                  </h2>
                  <div className="table-wrap">
                    <table className="table">
                      <tbody>
                        {criteria.map((c) => (
                          <tr key={c.id}>
                            <td>
                              {c.name}
                              {weighted && (
                                <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                                  ({formatWeight(c.weight)})
                                </span>
                              )}
                            </td>
                            <td className="num">{score(result.criterionScores[c.id])}</td>
                          </tr>
                        ))}
                        <tr>
                          <td className="border-b-0! pt-3.5!">
                            <b>Overall</b>
                          </td>
                          <td className="num border-b-0! pt-3.5! text-pop">
                            <b>{score(result.overall)}</b>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {entry.members.length > 0 && (
                <section className="border border-foreground/30 bg-background p-5" aria-labelledby="team-credits-title">
                  <h2 className="mb-4 font-display text-xl uppercase" id="team-credits-title">
                    Team
                  </h2>
                  <ul className="sr-team-list mb-0!">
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
                </section>
              )}
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
