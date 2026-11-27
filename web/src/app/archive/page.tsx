import Link from "next/link";
import { getArchive } from "@/lib/data";
import { formatMonthYear } from "@/lib/format";
import { thumbnailUrl } from "@/lib/youtube";

export const metadata = { title: "Archive" };

export default async function ArchivePage() {
  const archive = await getArchive();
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
                <Link className="edition-row" href={`/editions/${edition.slug}/results`}>
                  <div className="thumb">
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
    </main>
  );
}
