import Link from "next/link";
import { CommunityBadge } from "@/components/CommunityBadge";
import { PosterGallery } from "@/components/PosterGallery";
import { getArchive, getEditionPosters } from "@/lib/data";
import { formatMonthYear } from "@/lib/format";
import { thumbnailUrl } from "@/lib/youtube";

export const metadata = { title: "Archive" };

export default async function ArchivePage() {
  const [archive, posters] = await Promise.all([getArchive(), getEditionPosters()]);
  return (
    <main className="page wrap">
      <h1 className="page-title">Every Beatoff</h1>
      <p className="page-lede">Every edition so far, with its theme and winner.</p>

      <section className="section">
        {archive.length === 0 ? (
          <p className="empty">
            <b>Nothing here yet.</b>Editions appear once their results are published.
          </p>
        ) : (
          <ul className="editions">
            {archive.map(({ edition, winners, entryCount }) => (
              <li key={edition.id}>
                <Link
                  className="edition-row group md:grid-cols-[260px_minmax(0,1fr)_auto]!"
                  href={`/editions/${edition.slug}/results`}
                >
                  <div className="thumb rounded-none! border border-foreground/40">
                    {edition.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={edition.posterUrl}
                        alt={`Beatoff #${edition.number}: ${edition.theme} poster`}
                        loading="lazy"
                        className="absolute inset-0 z-10 size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <>
                        {winners[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbnailUrl(winners[0].youtubeId)}
                            alt=""
                            loading="lazy"
                            style={{
                              position: "absolute",
                              inset: 0,
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              zIndex: 1,
                            }}
                          />
                        )}
                        <span className="thumb-play" />
                      </>
                    )}
                  </div>
                  <div>
                    <p className="edition-meta flex flex-wrap items-center gap-2">
                      <span>
                        Beatoff #{edition.number}, {formatMonthYear(edition.resultsPublishedAt)}. {entryCount} entries
                      </span>
                      <CommunityBadge community={edition.community} />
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

      {posters.length > 0 && (
        <section className="section pb-16" aria-labelledby="posters-title">
          <div className="section-head">
            <h2 className="section-title" id="posters-title">
              Posters
            </h2>
          </div>
          <PosterGallery posters={posters} />
        </section>
      )}
    </main>
  );
}
