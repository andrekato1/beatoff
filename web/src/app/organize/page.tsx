import Link from "next/link";
import { listEditions } from "@/lib/data";
import { PHASE_LABEL } from "@/lib/phase";
import { CommunityBadge } from "@/components/CommunityBadge";
import { Flash } from "@/components/Flash";
import { createEdition } from "./actions";
import { NewEditionRubric } from "./NewEditionRubric";

export default async function OrganizePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const editions = await listEditions();
  const nextNumber = (editions[0]?.number ?? 0) + 1;

  return (
    <main>
      <h1 className="page-title">Editions</h1>
      <div style={{ marginTop: 24 }}>
        <Flash ok={sp.ok} error={sp.error} />
      </div>

      {editions.length === 0 ? (
        <p className="empty">
          <b>No editions yet.</b>Create the first one below, or add past editions as archive editions.
        </p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Edition</th>
                <th>Theme</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {editions.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/organize/editions/${e.id}`} data-transition-title={`Beatoff #${e.number}`}>
                        Beatoff #{e.number}
                      </Link>
                      <CommunityBadge community={e.community} />
                    </div>
                  </td>
                  <td>{e.theme}</td>
                  <td>
                    <span className={e.phase === "voting" || e.phase === "submissions" ? "tag tag-live" : "tag"}>
                      {e.isArchiveImport && e.phase !== "results" ? "Archive, unpublished" : PHASE_LABEL[e.phase]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="panel" style={{ marginTop: 36 }} aria-labelledby="new-title">
        <h2 className="panel-title" id="new-title">
          New edition
        </h2>
        <form className="form" action={createEdition}>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="number">Number</label>
              <input
                className="input"
                id="number"
                name="number"
                type="number"
                min={1}
                defaultValue={nextNumber}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="theme">Theme</label>
              <input className="input" id="theme" name="theme" required placeholder="The theme or prompt" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="community">Community badge (optional)</label>
            <input
              className="input"
              id="community"
              name="community"
              maxLength={40}
              placeholder="Leave blank for official JLR, or e.g. Rat Cave"
            />
          </div>
          <NewEditionRubric />
          <label className="check" style={{ justifySelf: "start" }}>
            <input type="checkbox" name="archive" />
            Past edition (typed-in results, no voting)
          </label>
          <p className="hint muted small" style={{ margin: 0 }}>
            New editions start as drafts. You can still edit the rubric until voting opens, and nothing is public until
            you set the announcement date.
          </p>
          <div>
            <button className="btn btn-primary" type="submit">
              Create edition
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
