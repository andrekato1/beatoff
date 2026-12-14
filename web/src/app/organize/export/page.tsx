import { getDb, schema } from "@/db";
import { listEditions } from "@/lib/data";
import { PHASE_LABEL } from "@/lib/phase";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  const db = await getDb();
  const [editions, entries, people, ballotComments, archiveComments] = await Promise.all([
    listEditions(),
    db.select({ editionId: schema.entries.editionId }).from(schema.entries),
    db.select({ id: schema.people.id }).from(schema.people),
    db.select({ entryId: schema.comments.entryId }).from(schema.comments),
    db.select({ id: schema.archiveComments.id }).from(schema.archiveComments),
  ]);

  const entryCounts = new Map<string, number>();
  for (const e of entries) entryCounts.set(e.editionId, (entryCounts.get(e.editionId) ?? 0) + 1);
  const totalComments = ballotComments.length + archiveComments.length;

  const siteExports = [
    {
      dataset: "editions",
      title: "Editions",
      detail: `${editions.length} ${editions.length === 1 ? "edition" : "editions"} with schedules, criteria, weights, and posters.`,
    },
    {
      dataset: "entries",
      title: "Entries & results",
      detail: `${entries.length} ${entries.length === 1 ? "entry" : "entries"} with teams, links, awards, and published placements.`,
    },
    {
      dataset: "comments",
      title: "Comments",
      detail: `${totalComments} ${totalComments === 1 ? "comment" : "comments"} across ballots and archived editions (excluding live voting).`,
    },
    {
      dataset: "people",
      title: "People & credits",
      detail: `${people.length} ${people.length === 1 ? "person" : "people"} with Discord links, credit counts, and wins.`,
    },
  ];

  return (
    <main>
      <h1 className="page-title">Export data</h1>
      <p className="page-lede">
        Download spreadsheets in UTF-8 CSV format for Excel or Google Sheets. Scores and comments from editions with
        voting still open are automatically excluded.
      </p>

      <section className="panel" style={{ marginTop: 32 }} aria-labelledby="all-data-title">
        <h2 className="panel-title" id="all-data-title">
          Full site spreadsheets
        </h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Dataset</th>
                <th>Includes</th>
                <th className="num">Download</th>
              </tr>
            </thead>
            <tbody>
              {siteExports.map((item) => (
                <tr key={item.dataset}>
                  <td>
                    <b>{item.title}</b>
                  </td>
                  <td className="muted">{item.detail}</td>
                  <td className="num whitespace-nowrap">
                    <a
                      className="btn btn-small whitespace-nowrap"
                      href={`/organize/export/download?dataset=${item.dataset}`}
                      download
                    >
                      Download CSV
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" aria-labelledby="by-edition-title">
        <h2 className="panel-title" id="by-edition-title">
          By edition
        </h2>
        {editions.length === 0 ? (
          <p className="empty">
            <b>No editions yet.</b>Create an edition first to export its scoreboard.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Edition</th>
                  <th>Status</th>
                  <th className="num">Entries</th>
                  <th className="num">Download</th>
                </tr>
              </thead>
              <tbody>
                {editions.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <b>Beatoff #{e.number}</b>
                      <div className="muted small">{e.theme}</div>
                    </td>
                    <td>
                      <span className={e.phase === "voting" || e.phase === "submissions" ? "tag tag-live" : "tag"}>
                        {PHASE_LABEL[e.phase]}
                      </span>
                      {e.phase === "voting" && (
                        <div className="muted small" style={{ marginTop: 4 }}>
                          Entries only while voting is open
                        </div>
                      )}
                    </td>
                    <td className="num">{entryCounts.get(e.id) ?? 0}</td>
                    <td className="num whitespace-nowrap">
                      <a
                        className="btn btn-small whitespace-nowrap"
                        href={`/organize/export/download?dataset=edition&editionId=${e.id}`}
                        download
                      >
                        Download CSV
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
