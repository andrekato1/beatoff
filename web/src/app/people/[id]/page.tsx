import Link from "next/link";
import { notFound } from "next/navigation";
import { getPerson } from "@/lib/data";
import { ordinal } from "@/lib/results";
import { formatRoles } from "@/lib/roles";
import { Avatar } from "@/components/Avatar";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const p = await getPerson((await params).id);
  return { title: p ? p.person.displayName : "Profile" };
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getPerson(id);
  if (!data) notFound();
  const { person, user, credits } = data;
  const wins = credits.filter((c) => c.placement === 1).length;

  return (
    <main className="page wrap">
      <div className="profile-head">
        <Avatar
          person={{
            displayName: person.displayName,
            discordId: user?.discordId,
            avatar: user?.avatar,
            userId: person.userId,
          }}
          size={160}
        />
        <div>
          <h1 className="page-title">{person.displayName}</h1>
          <p className="muted" style={{ margin: "8px 0 0" }}>
            {credits.length === 0
              ? "No published entries yet"
              : `${credits.length} ${credits.length === 1 ? "entry" : "entries"}${wins ? `, ${wins} ${wins === 1 ? "win" : "wins"}` : ""}`}
            {!person.userId && ". Credited by name, not linked to a Discord account"}
          </p>
        </div>
      </div>

      <section className="section">
        {credits.length === 0 ? (
          <div className="empty">
            <b>Nothing to show yet.</b>
            <p className="m-0">Entries appear here once their edition’s voting opens.</p>
            <Link className="btn btn-small mt-5" href="/archive">
              Browse the archive →
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Edition</th>
                  <th>Entry</th>
                  <th>Role</th>
                  <th className="num">Place</th>
                </tr>
              </thead>
              <tbody>
                {credits.map((c) => (
                  <tr key={c.entry.id}>
                    <td>
                      <Link href={`/editions/${c.edition.slug}`}>Beatoff #{c.edition.number}</Link>
                      <div className="muted small">{c.edition.theme}</div>
                    </td>
                    <td>
                      <Link
                        href={`/entries/${c.entry.id}`}
                        data-transition-title={c.entry.title}
                        data-transition-subtitle={c.entry.teamName}
                      >
                        {c.entry.title}
                      </Link>
                      <div className="muted small">{c.entry.teamName}</div>
                      {c.awards.map((a) => (
                        <span key={a.id} className="tag tag-ok" style={{ marginTop: 6, marginRight: 6 }}>
                          {a.label}
                        </span>
                      ))}
                    </td>
                    <td>{formatRoles(c.roles)}</td>
                    <td className="num">{c.placement ? ordinal(c.placement) : "–"}</td>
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
