"use client";

import { useState } from "react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Avatar } from "@/components/Avatar";
import { setSiteRole } from "@/app/organize/actions";

export interface OrganizerUserRow {
  id: string;
  displayName: string;
  username: string;
  discordId: string | null;
  avatar: string | null;
  siteRole: "owner" | "organizer" | "member";
  isGuildMember: boolean;
}

/** Filterable list of site members and organizer role controls for Organize → Organizers. */
export function OrganizersList({ users, meId }: { users: OrganizerUserRow[]; meId: string }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = q
    ? users.filter((u) => u.displayName.toLowerCase().includes(q) || `@${u.username.toLowerCase()}`.includes(q))
    : users;

  return (
    <>
      <div className="mb-6 flex max-w-md items-center border border-border bg-background focus-within:border-foreground focus-within:ring-2 focus-within:ring-ring/40">
        <span className="inline-flex pl-3 text-muted-foreground" aria-hidden="true">
          <HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={2} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter members"
          placeholder="Filter members by name or @username…"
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

      {filtered.length === 0 && q ? (
        <p className="muted">No members match “{query.trim()}”.</p>
      ) : (
        <ul className="members">
          {filtered.map((u) => (
            <li key={u.id}>
              <Avatar person={{ ...u, userId: u.id }} />
              <span className="who">
                <b>{u.displayName}</b>
                <span>
                  @{u.username}
                  {u.isGuildMember ? "" : ", not in the server"}
                </span>
              </span>
              {u.siteRole === "owner" || u.id === meId ? (
                <span className="tag tag-ok">{u.siteRole}</span>
              ) : (
                <form className="row" action={setSiteRole.bind(null, u.id)}>
                  <input type="hidden" name="role" value={u.siteRole === "organizer" ? "member" : "organizer"} />
                  {u.siteRole === "organizer" && <span className="tag tag-ok">organizer</span>}
                  <button
                    className={u.siteRole === "organizer" ? "btn btn-small btn-danger" : "btn btn-small"}
                    type="submit"
                  >
                    {u.siteRole === "organizer" ? "Remove organizer" : "Make organizer"}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
