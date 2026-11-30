import Link from "next/link";
import { notFound } from "next/navigation";
import { appUrl, requireUser } from "@/lib/auth";
import { getEditionBySlug, getMyEntries, type EntryWithTeam } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { formatRoles } from "@/lib/roles";
import { watchUrl } from "@/lib/youtube";
import { Avatar } from "@/components/Avatar";
import { CopyField } from "@/components/CopyField";
import { Flash } from "@/components/Flash";
import { RoleChecks } from "@/components/RoleChecks";
import {
  addNameCredit,
  createEntry,
  createInvite,
  removeMember,
  setMemberRoles,
  updateEntry,
  withdrawEntry,
} from "./actions";

export const metadata = { title: "Your entry" };

type Search = { entry?: string; new?: string; ok?: string; error?: string; invite?: string };

export default async function SubmitPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Search>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/editions/${slug}/submit`);
  const edition = await getEditionBySlug(slug);
  if (!edition || edition.phase === "draft") notFound();

  const mine = await getMyEntries(edition.id, user.id);
  const selected = mine.find((e) => e.id === sp.entry) ?? (sp.new ? undefined : mine[0]);
  const open = edition.phase === "submissions";

  return (
    <main className="page wrap page-narrow">
      <p className="hero-edition">
        <Link href={`/editions/${slug}`}>Beatoff #{edition.number}</Link>
      </p>
      <h1 className="page-title">{selected ? "Your entry" : "Submit your entry"}</h1>
      <p className="page-lede">
        Theme: {edition.theme}.
        {open
          ? ` Submissions close on ${formatDate(edition.submissionsCloseAt, true)}. You can edit everything until then.`
          : selected
            ? " Submissions are closed."
            : ""}
      </p>

      <div style={{ marginTop: 28 }}>
        <Flash ok={sp.ok} error={sp.error} />
      </div>

      {!open && !selected && (
        <div className="empty">
          <b>Submissions aren’t open.</b>
          <p className="m-0">
            {edition.phase === "announced"
              ? `They open on ${formatDate(edition.submissionsOpenAt, true)}.`
              : "This edition is past the submission window."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {edition.phase === "voting" && (
              <Link className="btn btn-primary btn-small" href={`/editions/${slug}/vote`}>
                Vote now →
              </Link>
            )}
            {edition.phase === "results" && (
              <Link className="btn btn-primary btn-small" href={`/editions/${slug}/results`}>
                See the results →
              </Link>
            )}
            <Link className="btn btn-small" href={`/editions/${slug}`}>
              Back to Beatoff #{edition.number}
            </Link>
          </div>
        </div>
      )}

      {mine.length > 1 && (
        <nav className="org-nav" aria-label="Your entries" style={{ marginBottom: 20 }}>
          {mine.map((e) => (
            <Link key={e.id} href={`?entry=${e.id}`} aria-current={e.id === selected?.id ? "page" : undefined}>
              {e.title}
            </Link>
          ))}
        </nav>
      )}

      {open && !selected && <EntryForm slug={slug} />}
      {selected && <EntryEditor slug={slug} entry={selected} open={open} userId={user.id} inviteToken={sp.invite} />}

      {open && selected && (
        <p className="small muted" style={{ marginTop: 28 }}>
          Playing on another team too? People can join more than one team only as {edition.exemptRoles.join(" or ")}.
          Organizers check the rest. <Link href="?new=1">Start another entry</Link>
        </p>
      )}
    </main>
  );
}

function EntryFields({ entry }: { entry?: EntryWithTeam }) {
  return (
    <>
      <div className="field">
        <label htmlFor="youtube">YouTube link</label>
        <input
          className="input"
          id="youtube"
          name="youtube"
          required
          defaultValue={entry ? watchUrl(entry.youtubeId) : ""}
          placeholder="https://www.youtube.com/watch?v=…"
        />
        <p className="hint">Public or unlisted. Entries are YouTube only, so post it on your channel first.</p>
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="title">Song title</label>
          <input className="input" id="title" name="title" required maxLength={120} defaultValue={entry?.title} />
        </div>
        <div className="field">
          <label htmlFor="teamName">Team name</label>
          <input
            className="input"
            id="teamName"
            name="teamName"
            required
            maxLength={80}
            defaultValue={entry?.teamName}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          className="textarea"
          id="description"
          name="description"
          required
          maxLength={2000}
          defaultValue={entry?.description}
        />
      </div>
      <div className="field">
        <label htmlFor="notes">Anything else? (optional)</label>
        <textarea
          className="textarea"
          id="notes"
          name="notes"
          maxLength={4000}
          defaultValue={entry?.notes}
          placeholder="Shoutouts, how you made it, the story behind it…"
        />
        <p className="hint">Shown on your entry page.</p>
      </div>
    </>
  );
}

function EntryForm({ slug }: { slug: string }) {
  return (
    <form className="form panel" action={createEntry.bind(null, slug)}>
      <EntryFields />
      <RoleChecks legend="What did you do on this track?" />
      <p className="hint muted small" style={{ margin: 0 }}>
        You’ll add your teammates on the next step.
      </p>
      <div>
        <button className="btn btn-primary" type="submit">
          Submit entry
        </button>
      </div>
    </form>
  );
}

function EntryEditor({
  slug,
  entry,
  open,
  userId,
  inviteToken,
}: {
  slug: string;
  entry: EntryWithTeam;
  open: boolean;
  userId: string;
  inviteToken?: string;
}) {
  const isCaptain = entry.captainUserId === userId;

  return (
    <>
      <section className="panel" aria-labelledby="team-title">
        <h2 className="panel-title" id="team-title">
          Team
        </h2>
        <ul className="members">
          {entry.members.map((m) => (
            <li key={m.membershipId}>
              <Avatar person={m} />
              <span className="who">
                <b>
                  {m.displayName}
                  {m.userId === entry.captainUserId && <span className="muted"> (captain)</span>}
                </b>
                <span>{m.roles.length ? formatRoles(m.roles) : "No role set"}</span>
              </span>
              {open && (isCaptain || m.userId === userId) && !(isCaptain && m.userId === userId) && (
                <form action={removeMember.bind(null, slug, entry.id, m.membershipId)}>
                  <button className="btn btn-small btn-danger" type="submit">
                    {m.userId === userId ? "Leave team" : "Remove"}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>

        {open && (
          <details style={{ marginTop: 18 }}>
            <summary className="linklike">Edit roles</summary>
            <div className="stack" style={{ marginTop: 14 }}>
              {entry.members.map((m) => (
                <form
                  key={m.membershipId}
                  className="stack"
                  action={setMemberRoles.bind(null, slug, entry.id, m.membershipId)}
                >
                  <RoleChecks legend={m.displayName} selected={m.roles} />
                  <button className="btn btn-small" type="submit">
                    Save roles for {m.displayName}
                  </button>
                </form>
              ))}
            </div>
          </details>
        )}

        {open && (
          <div className="grid-2" style={{ marginTop: 26, alignItems: "start" }}>
            <div className="stack">
              <h3 style={{ margin: 0, fontSize: "1rem" }}>Invite a teammate</h3>
              <p className="small muted" style={{ margin: 0 }}>
                They sign in with Discord and join. Their profile picture and history link up automatically.
              </p>
              {inviteToken ? (
                <CopyField value={`${appUrl()}/invite/${inviteToken}`} label="Invite link" />
              ) : (
                <form action={createInvite.bind(null, slug, entry.id)}>
                  <button className="btn btn-small" type="submit">
                    Create invite link
                  </button>
                </form>
              )}
            </div>
            <form className="stack" action={addNameCredit.bind(null, slug, entry.id)}>
              <h3 style={{ margin: 0, fontSize: "1rem" }}>Or credit someone by name</h3>
              <p className="small muted" style={{ margin: 0 }}>
                For people without a Discord account here. They can be linked later.
              </p>
              <input
                className="input"
                name="name"
                placeholder="Their name"
                maxLength={60}
                required
                aria-label="Teammate's name"
              />
              <RoleChecks legend="Their roles" />
              <button className="btn btn-small" type="submit">
                Add to team
              </button>
            </form>
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="details-title">
        <h2 className="panel-title" id="details-title">
          Details
        </h2>
        {open ? (
          <form className="form" action={updateEntry.bind(null, slug, entry.id)}>
            <EntryFields entry={entry} />
            {!entry.embeddable && (
              <p className="notice notice-error" style={{ margin: 0 }}>
                This video can’t be embedded, so voters will get a link instead of a player. Turn on “Allow embedding”
                in YouTube Studio if you can.
              </p>
            )}
            <div className="spread">
              <button className="btn btn-primary" type="submit">
                Save changes
              </button>
            </div>
          </form>
        ) : (
          <div className="stack">
            <p>
              <b>{entry.title}</b> by {entry.teamName}
            </p>
            <p className="prose">{entry.description}</p>
            <a href={watchUrl(entry.youtubeId)} target="_blank" rel="noreferrer">
              Watch on YouTube
            </a>
          </div>
        )}
      </section>

      {open && isCaptain && (
        <details style={{ marginTop: 20 }}>
          <summary className="linklike">Withdraw this entry</summary>
          <form className="row" action={withdrawEntry.bind(null, slug, entry.id)} style={{ marginTop: 12 }}>
            <span className="small">This removes the entry and its team for good.</span>
            <button className="btn btn-small btn-danger" type="submit">
              Yes, withdraw it
            </button>
          </form>
        </details>
      )}
    </>
  );
}
