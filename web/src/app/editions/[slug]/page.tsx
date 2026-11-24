import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getCriteria, getEditionBySlug, getEditionEntries } from "@/lib/data";
import { PHASE_LABEL, phaseAtLeast } from "@/lib/phase";
import { AvatarStack } from "@/components/Avatar";
import { Timeline } from "@/components/Timeline";
import { Video } from "@/components/Video";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEditionBySlug((await params).slug);
  return { title: e ? `Beatoff #${e.number}: ${e.theme}` : "Edition" };
}

export default async function EditionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [edition, user] = await Promise.all([getEditionBySlug(slug), getCurrentUser()]);
  if (!edition || (edition.phase === "draft" && !isOrganizer(user))) notFound();

  const showEntries = phaseAtLeast(edition.phase, "voting");
  const [entries, criteria] = await Promise.all([
    showEntries ? getEditionEntries(edition.id) : Promise.resolve([]),
    getCriteria(edition.id),
  ]);

  return (
    <main className="page wrap">
      <p className="hero-edition">
        Beatoff #{edition.number} <span className="tag">{PHASE_LABEL[edition.phase]}</span>
      </p>
      <h1 className="page-title">{edition.theme}</h1>
      {edition.description && <p className="page-lede">{edition.description}</p>}

      <div className="hero-actions">
        {edition.phase === "submissions" && (
          <Link className="btn btn-primary" href={`/editions/${slug}/submit`}>
            Submit your entry
          </Link>
        )}
        {edition.phase === "voting" && (
          <Link className="btn btn-primary" href={`/editions/${slug}/vote`}>
            Vote now
          </Link>
        )}
        {edition.phase === "results" && (
          <Link className="btn btn-primary" href={`/editions/${slug}/results`}>
            See the results
          </Link>
        )}
      </div>

      {!edition.isArchiveImport && (
        <section className="section">
          <Timeline edition={edition} />
        </section>
      )}

      {(edition.rules || criteria.length > 0) && (
        <section className="section" aria-labelledby="rules-title">
          <h2 className="section-title" id="rules-title">
            Rules
          </h2>
          {edition.rules && <p className="prose">{edition.rules}</p>}
          {criteria.length > 0 && (
            <>
              <p className="prose">Every entry is scored from 0 to 5 on:</p>
              <ul className="prose">
                {criteria.map((c) => (
                  <li key={c.id}>
                    <b>{c.name}</b>
                    {c.description && `: ${c.description}`}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="section" aria-labelledby="entries-title">
        <h2 className="section-title" id="entries-title">
          Entries
        </h2>
        {!showEntries ? (
          <p className="empty">
            <b>Entries go public when voting opens.</b>Until then, only each team can see its own entry.
          </p>
        ) : entries.length === 0 ? (
          <p className="empty">
            <b>No entries.</b>This edition has no entries yet.
          </p>
        ) : (
          <div className="entry-grid" style={{ marginTop: 24 }}>
            {entries.map((e) => (
              <article key={e.id}>
                <Video id={e.youtubeId} title={e.title} embeddable={e.embeddable} />
                <Link className="entry-card" href={`/entries/${e.id}`} style={{ marginTop: 12 }}>
                  <h3>{e.title}</h3>
                  <div className="row">
                    <AvatarStack team={e.teamName} members={e.members} />
                    <span className="muted small">{e.teamName}</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
