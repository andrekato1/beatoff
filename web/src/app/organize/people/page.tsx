import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { Avatar } from "@/components/Avatar";
import { Flash } from "@/components/Flash";
import { mergePeople, renamePerson } from "@/app/organize/actions";

export const metadata = { title: "People" };

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const db = await getDb();
  const people = await db
    .select({
      id: schema.people.id,
      displayName: schema.people.displayName,
      userId: schema.people.userId,
      discordId: schema.users.discordId,
      avatar: schema.users.avatar,
      username: schema.users.username,
      credits:
        sql<number>`(select count(*) from ${schema.entryMembers} where ${schema.entryMembers.personId} = ${schema.people.id})`.mapWith(
          Number,
        ),
    })
    .from(schema.people)
    .leftJoin(schema.users, eq(schema.users.id, schema.people.userId))
    .orderBy(asc(schema.people.displayName));

  const unlinked = people.filter((p) => !p.userId);
  const linked = people.filter((p) => p.userId);

  return (
    <main>
      <h1 className="page-title">People</h1>
      <p className="page-lede">
        Everyone credited on an entry. Name-only credits come from teams and past editions; merge them into the right
        Discord account so their history and profile picture follow them.
      </p>
      <div style={{ marginTop: 24 }}>
        <Flash ok={sp.ok} error={sp.error} />
      </div>

      <section className="panel" aria-labelledby="merge-title">
        <h2 className="panel-title" id="merge-title">
          Link or merge credits
        </h2>
        <form className="row" style={{ alignItems: "end" }} action={mergePeople}>
          <div className="field" style={{ flex: "1 1 220px" }}>
            <label htmlFor="from">Credit</label>
            <select className="select" id="from" name="from" required defaultValue="">
              <option value="" disabled>
                Pick a credit
              </option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                  {p.username ? ` (@${p.username})` : " (name only)"}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: "1 1 220px" }}>
            <label htmlFor="into">Belongs to</label>
            <select className="select" id="into" name="into" required defaultValue="">
              <option value="" disabled>
                Pick who it is
              </option>
              {linked.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName} (@{p.username})
                </option>
              ))}
              {unlinked.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName} (name only)
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary btn-small" type="submit">
            Merge
          </button>
        </form>
        <p className="hint muted small" style={{ marginBottom: 0 }}>
          The credit’s entries move to the person you pick, and the credit is removed.
        </p>
      </section>

      <section className="section" aria-labelledby="list-title">
        <h2 className="section-title" id="list-title">
          Name-only credits ({unlinked.length})
        </h2>
        <ul className="members" style={{ marginTop: 18 }}>
          {unlinked.map((p) => (
            <li key={p.id}>
              <Avatar person={p} />
              <form className="row who" action={renamePerson.bind(null, p.id)}>
                <input
                  className="input"
                  name="name"
                  defaultValue={p.displayName}
                  aria-label="Name"
                  style={{ maxWidth: 260 }}
                />
                <button className="btn btn-small" type="submit">
                  Rename
                </button>
              </form>
              <Link className="small" href={`/people/${p.id}`}>
                {p.credits} {p.credits === 1 ? "credit" : "credits"}
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="section-title" style={{ marginTop: 48 }}>
          Discord accounts ({linked.length})
        </h2>
        <ul className="members" style={{ marginTop: 18 }}>
          {linked.map((p) => (
            <li key={p.id}>
              <Avatar person={p} />
              <span className="who">
                <b>{p.displayName}</b>
                <span>@{p.username}</span>
              </span>
              <Link className="small" href={`/people/${p.id}`}>
                {p.credits} {p.credits === 1 ? "credit" : "credits"}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
