import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, isOrganizer } from "@/lib/auth";
import { getCriteria, getEditionBySlug, getEditionEntries } from "@/lib/data";
import { PHASE_LABEL, phaseAtLeast } from "@/lib/phase";
import { editionSocialMetadata } from "@/lib/poster";
import { hasCustomWeights } from "@/lib/results";
import { AvatarStack } from "@/components/Avatar";
import { CommunityBadge } from "@/components/CommunityBadge";
import { EditionPoster } from "@/components/EditionPoster";
import { Timeline } from "@/components/Timeline";
import { Video } from "@/components/Video";
import { cn } from "@/lib/utils";

const pad = "px-4 md:px-10";
const sectionTitle = "font-display text-4xl leading-[0.9] uppercase md:text-5xl";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEditionBySlug((await params).slug);
  if (!e) return { title: "Edition" };
  return editionSocialMetadata({
    title: `Beatoff #${e.number}: ${e.theme}`,
    description: e.description || `Beatoff #${e.number} — ${e.theme}.`,
    posterUrl: e.posterUrl,
    posterAlt: `Beatoff #${e.number}: ${e.theme} poster`,
  });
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

  const hasRules = Boolean(edition.rules) || criteria.length > 0;
  const hasSchedule = !edition.isArchiveImport;

  return (
    <main className="pb-24 md:pb-32">
      <p className={cn(pad, "hero-edition mb-0! flex flex-wrap items-center border-b border-foreground py-3")}>
        Beatoff #{edition.number}{" "}
        <span className={edition.phase === "voting" || edition.phase === "submissions" ? "tag tag-live" : "tag"}>
          {PHASE_LABEL[edition.phase]}
        </span>
        <CommunityBadge community={edition.community} />
      </p>

      <header className="relative overflow-hidden border-b border-foreground bg-background">
        <div
          className={cn(
            pad,
            "relative z-10 flex flex-col items-start gap-6 py-12 md:py-16",
            edition.posterUrl && "lg:max-w-[50%]",
          )}
        >
          <h1 className="max-w-5xl font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.92] text-balance uppercase">
            {edition.theme}
          </h1>
          {edition.description && <p className="page-lede mt-0! max-w-2xl">{edition.description}</p>}
          {(edition.phase === "submissions" || edition.phase === "voting" || edition.phase === "results") && (
            <div className="flex flex-wrap gap-3 pt-2">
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
          )}
        </div>
        {edition.posterUrl && (
          <EditionPoster
            src={edition.posterUrl}
            editionNumber={edition.number}
            theme={edition.theme}
            title={edition.posterTitle}
            artist={edition.posterArtist}
            artistUrl={edition.posterArtistUrl}
          />
        )}
      </header>

      {(hasSchedule || hasRules) && (
        <div className={cn("grid border-b border-foreground", hasSchedule && hasRules && "lg:grid-cols-2")}>
          {hasSchedule && (
            <section
              className={cn(pad, "flex flex-col gap-8 py-12 md:py-16", hasRules && "lg:border-r lg:border-foreground")}
              aria-labelledby="schedule-title"
            >
              <h2 className={sectionTitle} id="schedule-title">
                Schedule
              </h2>
              <Timeline edition={edition} />
            </section>
          )}
          {hasRules && (
            <section
              className={cn(
                pad,
                "flex flex-col gap-6 border-foreground py-12 md:py-16",
                hasSchedule && "max-lg:border-t",
              )}
              aria-labelledby="rules-title"
            >
              <h2 className={sectionTitle} id="rules-title">
                Rules
              </h2>
              {edition.rules && <p className="prose whitespace-pre-line">{edition.rules}</p>}
              {criteria.length > 0 && (
                <>
                  <p className="prose">
                    Every entry is scored from 0 to 5 on
                    {hasCustomWeights(criteria) ? " (overall is weighted):" : ":"}
                  </p>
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
        </div>
      )}

      <section className={cn(pad, "flex flex-col gap-8 pt-12 md:pt-16")} aria-labelledby="entries-title">
        <h2 className={sectionTitle} id="entries-title">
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
          <div className="entry-grid">
            {entries.map((e) => (
              <article key={e.id} className="flex flex-col gap-3">
                <Video id={e.youtubeId} title={e.title} embeddable={e.embeddable} />
                <Link
                  className="entry-card"
                  href={`/entries/${e.id}`}
                  data-transition-title={e.title}
                  data-transition-subtitle={e.teamName}
                >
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
