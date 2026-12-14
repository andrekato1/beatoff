import Link from "next/link";
import type { Criterion } from "@/db/schema";
import type { PublicComment, ResultRow } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { categoryStandouts, hasCustomWeights, ordinal } from "@/lib/results";
import { formatRoles } from "@/lib/roles";
import { score } from "@/lib/format";
import { Avatar, AvatarStack } from "./Avatar";
import { CommunityBadge } from "./CommunityBadge";
import { EditionPoster } from "./EditionPoster";
import { Video } from "./Video";

type Award = { id: string; label: string; entryId: string; score: number | null; criterionId?: string | null };

const MAX_ROW_COMMENTS = 3;

/** An edition's results as a ranked lineup, with awards, scores and comments. */
export function ResultsView({
  edition,
  criteria,
  ranked,
  awards,
  comments,
  voterCount,
  preview = false,
}: {
  edition: {
    number: number;
    theme: string;
    community?: string | null;
    resultsPublishedAt: Date | null;
    posterUrl?: string | null;
    posterTitle?: string | null;
    posterArtist?: string | null;
    posterArtistUrl?: string | null;
  };
  criteria: Criterion[];
  ranked: ResultRow[];
  awards: Award[];
  comments: PublicComment[];
  voterCount: number | null;
  preview?: boolean;
}) {
  const winners = ranked.filter((r) => r.placement === 1);
  const support = ranked.filter((r) => r.placement === 2 || r.placement === 3);
  const tier2 = ranked.filter((r) => r.placement >= 4 && r.placement <= 8);
  const tier3 = ranked.filter((r) => r.placement > 8);
  // Lights come up from the bottom of the bill to the headliner.
  const order = new Map([...ranked].reverse().map((r, i) => [r.id, i]));
  const byId = new Map(ranked.map((r) => [r.id, r]));
  const cols = `56px minmax(0, 1fr) repeat(${criteria.length}, 84px) 96px 28px`;
  const criterionOrder = new Map(criteria.map((c, i) => [c.id, i]));
  const weighted = hasCustomWeights(criteria);
  const standouts = categoryStandouts(ranked, criteria);
  const sortedAwards = [...awards].sort(
    (a, b) => (criterionOrder.get(a.criterionId ?? "") ?? 99) - (criterionOrder.get(b.criterionId ?? "") ?? 99),
  );

  const facts = [
    `${ranked.length} ${ranked.length === 1 ? "entry" : "entries"}`,
    voterCount !== null ? `${voterCount} ${voterCount === 1 ? "voter" : "voters"}` : null,
  ].filter(Boolean);

  const factsNote = preview
    ? "Preview: only organizers can see this until results are published."
    : edition.resultsPublishedAt && `Results published ${formatDate(edition.resultsPublishedAt)}.`;

  return (
    <main className="pb-20">
      {edition.posterUrl ? (
        <section
          className="relative overflow-hidden border-b border-foreground bg-background"
          aria-labelledby="results-title"
        >
          <div className="relative z-10 flex flex-col items-start gap-4 px-4 py-12 md:px-10 md:py-16 lg:max-w-[50%]">
            <p className="results-kicker flex flex-wrap items-center gap-2.5 font-mono text-xs tracking-[0.2em] uppercase">
              <span>Beatoff #{edition.number} results</span>
              <CommunityBadge community={edition.community} />
            </p>
            <h1 className="results-title m-0! text-left uppercase" id="results-title">
              {edition.theme}
            </h1>
            <p className="results-facts mt-0!">
              {facts.join(" and ")}. {factsNote}
            </p>
          </div>
          <EditionPoster
            src={edition.posterUrl}
            editionNumber={edition.number}
            theme={edition.theme}
            title={edition.posterTitle}
            artist={edition.posterArtist}
            artistUrl={edition.posterArtistUrl}
          />
        </section>
      ) : (
        <div className="wrap">
          <section className="results-head" aria-labelledby="results-title">
            <p className="results-kicker flex flex-wrap items-center justify-center gap-2.5">
              <span>Beatoff #{edition.number} results</span>
              <CommunityBadge community={edition.community} />
            </p>
            <h1 className="results-title" id="results-title">
              {edition.theme}
            </h1>
            <p className="results-facts">
              {facts.join(" and ")}. {factsNote}
            </p>
          </section>
        </div>
      )}

      <div className="wrap">
        {ranked.length === 0 ? (
          <p className="empty">
            <b>No results.</b>This edition has no ranked entries.
          </p>
        ) : (
          <section className="lineup reveal" aria-label="Final ranking">
            <ol className="lineup-tier headliner">
              {winners.map((w) => (
                <li key={w.id} className="lineup-act" style={{ "--i": order.get(w.id) } as React.CSSProperties}>
                  <span className="act-place">{winners.length > 1 ? "Joint winner" : "Winner"}</span>
                  <span className="act-team">{w.teamName}</span>
                  <span className="act-track">“{w.title}”</span>
                  {w.overall !== null && <span className="act-score">{score(w.overall)} overall</span>}
                  <AvatarStack team={w.teamName} members={w.members} />
                </li>
              ))}
            </ol>

            {support.length > 0 && (
              <ol className="lineup-tier support">
                {support.map((r) => (
                  <li key={r.id} className="lineup-act" style={{ "--i": order.get(r.id) } as React.CSSProperties}>
                    <span className="act-team">{r.teamName}</span>
                    <span className="act-meta">
                      {ordinal(r.placement)} with “{r.title}”{r.overall !== null && `, ${score(r.overall)}`}
                    </span>
                    <AvatarStack team={r.teamName} members={r.members} />
                  </li>
                ))}
              </ol>
            )}

            {[tier2, tier3].map(
              (tier, t) =>
                tier.length > 0 && (
                  <ol key={t} className={`lineup-tier undercard ${t === 0 ? "tier-2" : "tier-3"}`}>
                    {tier.map((r) => (
                      <li key={r.id} className="lineup-act" style={{ "--i": order.get(r.id) } as React.CSSProperties}>
                        <small>{ordinal(r.placement)}</small>
                        {r.teamName}
                      </li>
                    ))}
                  </ol>
                ),
            )}

            <p className="lineup-foot">Thank you to every team that played this edition.</p>
          </section>
        )}

        {awards.length > 0 && (
          <section className="section" aria-labelledby="awards-title">
            <div className="section-head">
              <h2 className="section-title" id="awards-title">
                Best in each category
              </h2>
            </div>
            <div className="awards">
              {sortedAwards.map((a) => {
                const entry = byId.get(a.entryId);
                return (
                  <div className="award" key={a.id}>
                    <h3>{a.label}</h3>
                    <p className="award-team">{entry?.teamName}</p>
                    <p className="award-score">
                      “{entry?.title}”
                      {a.score !== null && (
                        <>
                          {" "}
                          scored <b>{score(a.score)}</b>
                        </>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {ranked.length > 0 && (
          <section className="section" aria-labelledby="board-title">
            <div className="section-head">
              <h2 className="section-title" id="board-title">
                Every entry
              </h2>
              {criteria.length > 0 && (
                <span className="section-link">
                  {weighted
                    ? "Scores are averages from 0 to 5 · Overall is weighted"
                    : "Scores are averages from 0 to 5"}
                </span>
              )}
            </div>

            <div className="scoreboard-head" aria-hidden="true" style={{ "--score-cols": cols } as React.CSSProperties}>
              <span>Place</span>
              <span>Entry</span>
              {criteria.map((c) => (
                <span key={c.id}>{c.name}</span>
              ))}
              <span>Overall</span>
              <span />
            </div>

            <div className="scoreboard">
              {ranked.map((r) => {
                const entryComments = comments.filter((c) => c.entryId === r.id);
                const entryStandouts = standouts.get(r.id) ?? [];
                const standoutCriteria = new Set(entryStandouts.map((s) => s.criterionId));
                const highlightBeyondOverall = r.placement > 1 && entryStandouts.length > 0;
                const entryTipId = `standout-entry-${r.id}`;
                return (
                  <details key={r.id} className={`score-row${r.placement <= 3 ? " podium" : ""}`}>
                    <summary style={{ "--score-cols": cols } as React.CSSProperties}>
                      <span className="sr-place">{r.placement}</span>
                      <span className="sr-entry">
                        <AvatarStack team={r.teamName} members={r.members} />
                        <span>
                          <span className="sr-title">
                            {r.title}
                            {highlightBeyondOverall && (
                              <span
                                className="sr-standout-wrap"
                                tabIndex={0}
                                aria-describedby={entryTipId}
                                style={{ marginLeft: 6 }}
                              >
                                <span className="sr-star" aria-label="Category standout">
                                  ★
                                </span>
                                <span id={entryTipId} role="tooltip" className="sr-tooltip">
                                  Top score in {entryStandouts.map((s) => s.criterionName).join(", ")}
                                </span>
                              </span>
                            )}
                          </span>
                          <span className="sr-team">{r.teamName}</span>
                        </span>
                      </span>
                      {criteria.map((c) => {
                        const val = score(r.criterionScores[c.id]);
                        if (!standoutCriteria.has(c.id)) {
                          return (
                            <span key={c.id} className="sr-num">
                              {val}
                            </span>
                          );
                        }
                        const tipId = `standout-${r.id}-${c.id}`;
                        return (
                          <span key={c.id} className="sr-num">
                            <span className="sr-standout-wrap" tabIndex={0} aria-describedby={tipId}>
                              <span className="sr-standout-score">
                                <span className="sr-star" aria-hidden="true">
                                  ★
                                </span>
                                {val}
                              </span>
                              <span id={tipId} role="tooltip" className="sr-tooltip">
                                Highest {c.name} score
                              </span>
                            </span>
                          </span>
                        );
                      })}
                      <span className="sr-overall">
                        {r.placement === 1 && r.overall !== null ? (
                          <span className="sr-standout-wrap" tabIndex={0} aria-describedby={`standout-overall-${r.id}`}>
                            <span className="sr-standout-score">
                              <span className="sr-star" aria-hidden="true">
                                ★
                              </span>
                              {score(r.overall)}
                            </span>
                            <span id={`standout-overall-${r.id}`} role="tooltip" className="sr-tooltip">
                              {winners.length > 1 ? "Joint highest overall · Winner" : "Highest overall · Winner"}
                            </span>
                          </span>
                        ) : (
                          score(r.overall)
                        )}
                      </span>
                      <span className="sr-toggle" aria-hidden="true" />
                    </summary>
                    <div className="sr-body">
                      <div>
                        <Video id={r.youtubeId} title={r.title} embeddable={r.embeddable} />
                        {criteria.length > 0 && (
                          <dl className="sr-mobile-scores" aria-label="Scores by category">
                            {criteria.map((c) => {
                              const isStandout = standoutCriteria.has(c.id);
                              return (
                                <div key={c.id} className="sr-mobile-score-item">
                                  <dt>{c.name}</dt>
                                  <dd className={isStandout ? "sr-standout-score" : undefined}>
                                    {isStandout && (
                                      <span className="sr-star" aria-hidden="true">
                                        ★
                                      </span>
                                    )}
                                    {score(r.criterionScores[c.id])}
                                  </dd>
                                </div>
                              );
                            })}
                          </dl>
                        )}
                        <p className="mt-3 mb-0">
                          <Link
                            href={`/entries/${r.id}`}
                            data-transition-title={r.title}
                            data-transition-subtitle={r.teamName}
                            className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-foreground uppercase underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-pop"
                          >
                            Open the entry page
                          </Link>
                        </p>
                      </div>
                      <div>
                        <ul className="sr-team-list">
                          {r.members.map((m) => (
                            <li key={m.membershipId}>
                              <Avatar person={m} />
                              <span className="sr-member">
                                <Link href={`/people/${m.personId}`}>{m.displayName}</Link>
                                {m.roles.length > 0 && <span> ({formatRoles(m.roles).toLowerCase()})</span>}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {r.notes && <p className="sr-notes">{r.notes}</p>}
                        {entryComments.length > 0 && (
                          <>
                            <h3 className="comments-title">Comments from voters</h3>
                            {entryComments.slice(0, MAX_ROW_COMMENTS).map((c, i) => (
                              <blockquote className={c.author ? "comment border-primary!" : "comment"} key={i}>
                                <p>{c.body}</p>
                                <cite>{c.author ?? "Anonymous"}</cite>
                              </blockquote>
                            ))}
                            {entryComments.length > MAX_ROW_COMMENTS && (
                              <p className="mt-3 mb-0">
                                <Link
                                  href={`/entries/${r.id}#comments`}
                                  data-transition-title={r.title}
                                  data-transition-subtitle={r.teamName}
                                  className="btn btn-small"
                                >
                                  Show more ({entryComments.length - MAX_ROW_COMMENTS} more)
                                </Link>
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
