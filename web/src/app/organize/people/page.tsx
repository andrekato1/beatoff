import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { Flash } from "@/components/Flash";
import { FormCombobox, type ComboboxOption } from "@/components/ui/combobox";
import { mergePeople } from "@/app/organize/actions";
import { PeopleDirectory } from "./PeopleDirectory";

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

  const toOption = (p: (typeof people)[number]): ComboboxOption => ({
    value: p.id,
    label: p.displayName,
    meta: p.username ? `@${p.username}` : "name only",
  });
  const unlinked = people.filter((p) => !p.userId);
  const linked = people.filter((p) => p.userId);
  const fromOptions = people.map(toOption);
  const intoOptions = [...linked, ...unlinked].map(toOption);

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
          <div className="field" style={{ flex: "1 1 240px" }}>
            <label htmlFor="from">Credit</label>
            <FormCombobox id="from" name="from" options={fromOptions} placeholder="Search a credit…" required />
          </div>
          <div className="field" style={{ flex: "1 1 240px" }}>
            <label htmlFor="into">Belongs to</label>
            <FormCombobox id="into" name="into" options={intoOptions} placeholder="Search who it is…" required />
          </div>
          <button className="btn btn-primary btn-small" type="submit">
            Merge
          </button>
        </form>
        <p className="hint muted small" style={{ marginBottom: 0 }}>
          The credit’s entries move to the person you pick, and the credit is removed.
        </p>
      </section>

      <PeopleDirectory people={people} />
    </main>
  );
}
