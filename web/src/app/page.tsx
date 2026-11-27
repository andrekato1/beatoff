import Link from "next/link";
import { getArchive, getCurrentEdition, getEditionEntries, type EditionWithPhase } from "@/lib/data";
import { PHASE_LABEL } from "@/lib/phase";
import { formatDate, formatMonthYear } from "@/lib/format";
import { thumbnailUrl } from "@/lib/youtube";
import { Countdown } from "@/components/Countdown";
import { Timeline } from "@/components/Timeline";

export default async function HomePage() {
  const [current, archive] = await Promise.all([getCurrentEdition(), getArchive()]);
  const past = archive.filter((a) => a.edition.id !== current?.id || current.phase === "results");

  return (
    <>
      <div className="stage">
        <main>{current ? <Hero edition={current} /> : <NoEdition />}</main>
      </div>

      {current && current.phase !== "results" && (
        <section className="wrap" aria-label={`Beatoff #${current.number} schedule`}>
          <Timeline edition={current} />
        </section>
      )}

      <section className="section wrap" id="past" aria-labelledby="past-title">
        <div className="section-head">
          <h2 className="section-title" id="past-title">
            Past editions
          </h2>
          <Link className="section-link" href="/archive">
            See the full archive
          </Link>
        </div>
        {past.length === 0 ? (
          <p className="empty">
            <b>No results yet.</b>Editions show up here once their results are published.
          </p>
        ) : (
          <ul className="editions">
            {past.slice(0, 4).map(({ edition, winners, entryCount }) => (
              <li key={edition.id}>
                <Link className="edition-row" href={`/editions/${edition.slug}/results`}>
                  <div className="thumb">
                    {winners[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbnailUrl(winners[0].youtubeId)} alt="" loading="lazy" style={thumbStyle} />
                    )}
                    <span className="thumb-play" />
                  </div>
                  <div>
                    <p className="edition-meta">
                      Beatoff #{edition.number}, {formatMonthYear(edition.resultsPublishedAt)}. {entryCount} entries
                    </p>
                    <p className="edition-theme">{edition.theme}</p>
                    {winners.length > 0 && (
                      <p className="edition-winner">
                        Won by{" "}
                        {winners.map((w, i) => (
                          <span key={w.id}>
                            {i > 0 && " and "}
                            <b>{w.teamName}</b> with “{w.title}”
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                  <span className="edition-cta">See results</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

const thumbStyle = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  zIndex: 1,
} as const;

async function Hero({ edition: e }: { edition: EditionWithPhase }) {
  const entries = e.phase === "submissions" ? await getEditionEntries(e.id) : [];
  const live = e.phase === "submissions" || e.phase === "voting";

  return (
    <section className="hero wrap" aria-labelledby="theme">
      <p className="hero-edition">
        Beatoff #{e.number} <span className={live ? "live-dot" : "tag"}>{PHASE_LABEL[e.phase]}</span>
      </p>
      <h1 className="hero-theme" id="theme">
        {e.theme}
      </h1>
      {e.description && <p className="hero-brief">{e.description}</p>}

      {e.phase === "announced" && e.submissionsOpenAt && (
        <Countdown
          to={e.submissionsOpenAt.toISOString()}
          label={`Submissions open on ${formatDate(e.submissionsOpenAt, true)}`}
        />
      )}
      {e.phase === "submissions" && e.submissionsCloseAt && (
        <Countdown
          to={e.submissionsCloseAt.toISOString()}
          label={`Submissions close on ${formatDate(e.submissionsCloseAt, true)}`}
        />
      )}
      {e.phase === "review" && e.votingOpenAt && (
        <Countdown to={e.votingOpenAt.toISOString()} label={`Voting opens on ${formatDate(e.votingOpenAt, true)}`} />
      )}
      {e.phase === "voting" && e.votingCloseAt && (
        <Countdown to={e.votingCloseAt.toISOString()} label={`Voting closes on ${formatDate(e.votingCloseAt, true)}`} />
      )}

      <div className="hero-actions">
        {e.phase === "submissions" && (
          <Link className="btn btn-primary" href={`/editions/${e.slug}/submit`}>
            Submit your entry
          </Link>
        )}
        {e.phase === "voting" && (
          <Link className="btn btn-primary" href={`/editions/${e.slug}/vote`}>
            Vote now
          </Link>
        )}
        {e.phase === "results" && (
          <Link className="btn btn-primary" href={`/editions/${e.slug}/results`}>
            See the results
          </Link>
        )}
        {(e.phase === "review" || e.phase === "voting" || e.phase === "tallying") && (
          <Link className="btn btn-ghost" href={`/editions/${e.slug}`}>
            Listen to the entries
          </Link>
        )}
        {(e.phase === "announced" || e.phase === "submissions") && (
          <Link className="btn btn-ghost" href={`/editions/${e.slug}`}>
            Read the rules
          </Link>
        )}
      </div>

      {e.phase === "submissions" && (
        <p className="hero-note">
          {entries.length === 0
            ? "No teams have submitted yet."
            : `${entries.length} ${entries.length === 1 ? "team has" : "teams have"} submitted so far.`}{" "}
          Entries go public when submissions close.
        </p>
      )}
      {e.phase === "tallying" && (
        <p className="hero-note">Voting is closed. The organizers are getting the results ready.</p>
      )}
    </section>
  );
}

function NoEdition() {
  return (
    <section className="hero wrap">
      <h1 className="hero-theme">The next Beatoff is on its way</h1>
      <p className="hero-brief">
        Keep an eye on the announcements channel in the JLR Discord. The theme drops here as soon as it’s out.
      </p>
    </section>
  );
}
