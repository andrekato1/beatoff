"use client";

import Link from "next/link";
import { useState } from "react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Avatar } from "@/components/Avatar";
import { renamePerson } from "@/app/organize/actions";

export interface PersonRow {
  id: string;
  displayName: string;
  userId: string | null;
  discordId: string | null;
  avatar: string | null;
  username: string | null;
  credits: number;
}

function matchesPerson(p: PersonRow, q: string): boolean {
  if (!q) return true;
  return p.displayName.toLowerCase().includes(q) || (p.username ? `@${p.username.toLowerCase()}`.includes(q) : false);
}

/** Searchable directory of name-only credits and linked Discord accounts in Organize → People. */
export function PeopleDirectory({ people }: { people: PersonRow[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const unlinked = people.filter((p) => !p.userId && matchesPerson(p, q));
  const linked = people.filter((p) => Boolean(p.userId) && matchesPerson(p, q));
  const nothingFound = Boolean(q) && unlinked.length === 0 && linked.length === 0;

  return (
    <section className="section" aria-labelledby="list-title">
      <div className="mb-8 flex max-w-md items-center border border-border bg-background focus-within:border-foreground focus-within:ring-2 focus-within:ring-ring/40">
        <span className="inline-flex pl-3 text-muted-foreground" aria-hidden="true">
          <HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={2} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter people"
          placeholder="Filter people by name or @username…"
          className="h-10 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/75 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear filter"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} />
          </button>
        )}
      </div>

      {nothingFound ? (
        <p className="muted">No people match “{query.trim()}”.</p>
      ) : (
        <>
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
        </>
      )}
    </section>
  );
}
