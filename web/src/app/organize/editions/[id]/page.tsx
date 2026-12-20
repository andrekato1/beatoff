import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { findConflicts } from "@/lib/conflicts";
import { getCriteria, getEditionById, getEditionEntries } from "@/lib/data";
import { formatDate, score, toInputUtc } from "@/lib/format";
import { PHASE_LABEL, canPreviewResults, phaseAtLeast } from "@/lib/phase";
import { formatWeight } from "@/lib/results";
import { formatRoles, MEMBER_ROLES } from "@/lib/roles";
import { watchUrl } from "@/lib/youtube";
import { ActionToast } from "@/components/ActionToast";
import { AvatarStack } from "@/components/Avatar";
import { CommunityBadge } from "@/components/CommunityBadge";
import { Flash } from "@/components/Flash";
import { UnsavedChangesGuard } from "@/components/UnsavedChangesGuard";
import { FormCombobox, type ComboboxOption } from "@/components/ui/combobox";
import { FormSelect } from "@/components/ui/select";
import {
  addArchiveEntry,
  addCriterion,
  addEntryCredit,
  addManualAward,
  approveConflict,
  deleteEdition,
  fixEntryLink,
  publishResults,
  removeAward,
  removeCriterion,
  removeEntryCredit,
  setCommentHidden,
  setEntryStatus,
  setManualPlacement,
  undoOrganizerAction,
  unpublishResults,
  updateCriterion,
  updateEdition,
} from "@/app/organize/actions";

const ENTRY_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "hidden", label: "Hidden" },
  { value: "disqualified", label: "Disqualified" },
];

export default async function EditionAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string; undo?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const [edition, user] = await Promise.all([getEditionById(id), getCurrentUser()]);
  if (!edition) notFound();

  const db = await getDb();
  const [entries, criteria, ballots, results, awards, people] = await Promise.all([
    getEditionEntries(id, { includeInactive: true }),
    getCriteria(id),
    db.select().from(schema.ballots).where(eq(schema.ballots.editionId, id)),
    db.select().from(schema.results).where(eq(schema.results.editionId, id)),
    db.select().from(schema.awards).where(eq(schema.awards.editionId, id)).orderBy(asc(schema.awards.label)),
    db
      .select({
        id: schema.people.id,
        displayName: schema.people.displayName,
        username: schema.users.username,
      })
      .from(schema.people)
      .leftJoin(schema.users, eq(schema.users.id, schema.people.userId))
      .orderBy(asc(schema.people.displayName)),
  ]);
  const active = entries.filter((e) => e.status === "active");
  const submitted = ballots.filter((b) => b.submittedAt).length;
  const resultOf = new Map(results.map((r) => [r.entryId, r]));
  const entryById = new Map(entries.map((e) => [e.id, e]));
  const personOptions: ComboboxOption[] = people.map((p) => ({
    value: p.id,
    label: p.displayName,
    meta: p.username ? `@${p.username}` : "name only",
  }));

  const conflicts = findConflicts(
    active.flatMap((e) =>
      e.members.map((m) => ({
        membershipId: m.membershipId,
        entryId: e.id,
        personId: m.personId,
        roles: m.roles,
        approved: !!m.conflictApprovedBy,
      })),
    ),
    edition.exemptRoles,
  );
  const personName = new Map(entries.flatMap((e) => e.members.map((m) => [m.personId, m.displayName] as const)));

  const comments = ballots.length
    ? await db
        .select({
          ballotId: schema.comments.ballotId,
          entryId: schema.comments.entryId,
          body: schema.comments.body,
          anonymous: schema.comments.anonymous,
          hiddenBy: schema.comments.hiddenBy,
          author: schema.users.displayName,
        })
        .from(schema.comments)
        .innerJoin(schema.ballots, eq(schema.ballots.id, schema.comments.ballotId))
        .innerJoin(schema.users, eq(schema.users.id, schema.ballots.voterUserId))
        .where(
          and(
            eq(schema.ballots.editionId, id),
            inArray(
              schema.comments.ballotId,
              ballots.map((b) => b.id),
            ),
          ),
        )
    : [];

  const rubricLocked = !edition.isArchiveImport && phaseAtLeast(edition.phase, "voting");
  const archive = edition.isArchiveImport;

  const formKey = `${sp.ok ?? ""}|${sp.undo ?? ""}`;

  return (
    <>
      <UnsavedChangesGuard key={formKey} resetKey={formKey}>
        <main>
          <p className="hero-edition">
            <Link href="/organize">Editions</Link>
            <span className={edition.phase === "voting" || edition.phase === "submissions" ? "tag tag-live" : "tag"}>
              {PHASE_LABEL[edition.phase]}
            </span>
            {archive && <span className="tag">Archive edition</span>}
            <CommunityBadge community={edition.community} />
          </p>
          <h1 className="page-title">
            Beatoff #{edition.number}: {edition.theme}
          </h1>
          <p className="row small" style={{ marginTop: 14 }}>
            <span>{active.length} active entries</span>
            {!archive && (
              <span className="muted">
                {submitted} submitted {submitted === 1 ? "ballot" : "ballots"}, {ballots.length - submitted} in progress
              </span>
            )}
            {edition.phase !== "draft" && (
              <Link className="btn btn-small" href={`/editions/${edition.slug}`}>
                View public page
              </Link>
            )}
          </p>

          <nav className="org-nav" aria-label="Edition sections" style={{ marginTop: 20 }}>
            <a href="#settings">Settings</a>
            <a href="#rubric">Rubric</a>
            {conflicts.length > 0 && <a href="#conflicts">Conflicts ({conflicts.length})</a>}
            <a href="#entries">Entries ({entries.length})</a>
            <a href="#results">Results</a>
            {comments.length > 0 && <a href="#comments">Comments ({comments.length})</a>}
            {user?.siteRole === "owner" && <a href="#danger">Danger</a>}
          </nav>

          <div style={{ marginTop: 24 }}>
            <Flash ok={sp.ok} error={sp.error} />
          </div>

          {/* ---------- settings ---------- */}
          <section className="panel" id="settings" aria-labelledby="settings-title">
            <h2 className="panel-title" id="settings-title">
              Settings
            </h2>
            <form className="form" action={updateEdition.bind(null, id)}>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="theme">Theme</label>
                  <input className="input" id="theme" name="theme" defaultValue={edition.theme} required />
                </div>
                <div className="field">
                  <label htmlFor="community">Community badge (optional)</label>
                  <input
                    className="input"
                    id="community"
                    name="community"
                    maxLength={40}
                    defaultValue={edition.community ?? ""}
                    placeholder="Leave blank for official JLR, or e.g. Rat Cave"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="description">Brief</label>
                <textarea className="textarea" id="description" name="description" defaultValue={edition.description} />
                <p className="hint">Shown under the theme on the home page.</p>
              </div>
              <div className="field">
                <label htmlFor="rules">Rules</label>
                <textarea className="textarea" id="rules" name="rules" defaultValue={edition.rules} />
              </div>
              <fieldset className="fieldset">
                <legend>Poster artwork (optional)</legend>
                <p className="hint muted small">
                  Shown on the home page, edition page, archive gallery and link previews.
                </p>
                <div className="field">
                  <label htmlFor="posterUrl">Poster artwork URL</label>
                  <input
                    className="input"
                    id="posterUrl"
                    name="posterUrl"
                    defaultValue={edition.posterUrl ?? ""}
                    placeholder="/posters/beatoff-4.jpg or https://..."
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="posterTitle">Poster title</label>
                    <input
                      className="input"
                      id="posterTitle"
                      name="posterTitle"
                      defaultValue={edition.posterTitle ?? ""}
                      placeholder="Optional title"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="posterArtist">Artist credit</label>
                    <input
                      className="input"
                      id="posterArtist"
                      name="posterArtist"
                      defaultValue={edition.posterArtist ?? ""}
                      placeholder="@kienleese"
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="posterArtistUrl">Artist link</label>
                  <input
                    className="input"
                    id="posterArtistUrl"
                    name="posterArtistUrl"
                    defaultValue={edition.posterArtistUrl ?? ""}
                    placeholder="https://instagram.com/kienleese"
                  />
                </div>
              </fieldset>
              {!archive && (
                <fieldset className="fieldset">
                  <legend>Schedule (all times UTC)</legend>
                  <p className="hint muted small">
                    Phases switch automatically at these times. Leave announcement empty to keep the edition a hidden
                    draft.
                  </p>
                  <div className="grid-2">
                    {(
                      [
                        ["announcedAt", "Announce the theme"],
                        ["submissionsOpenAt", "Submissions open"],
                        ["submissionsCloseAt", "Submissions close"],
                        ["votingOpenAt", "Voting opens"],
                        ["votingCloseAt", "Voting closes"],
                      ] as const
                    ).map(([key, label]) => (
                      <div className="field" key={key}>
                        <label htmlFor={key}>{label}</label>
                        <input
                          className="input"
                          type="datetime-local"
                          id={key}
                          name={key}
                          defaultValue={toInputUtc(edition[key])}
                        />
                      </div>
                    ))}
                  </div>
                </fieldset>
              )}
              <fieldset className="fieldset">
                <legend>Roles that may play on more than one team</legend>
                <div className="checks">
                  {MEMBER_ROLES.map((r) => (
                    <label className="check" key={r}>
                      <input
                        type="checkbox"
                        name="exemptRoles"
                        value={r}
                        defaultChecked={edition.exemptRoles.includes(r)}
                      />
                      {r}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <button className="btn btn-primary" type="submit">
                  Save settings
                </button>
              </div>
            </form>
          </section>

          {/* ---------- rubric ---------- */}
          <section className="panel" id="rubric" aria-labelledby="rubric-title">
            <h2 className="panel-title" id="rubric-title">
              Rubric
            </h2>
            <p className="muted small" style={{ marginTop: 0 }}>
              {rubricLocked
                ? "Locked: voting has opened, so the criteria can’t change."
                : "Each criterion is scored 0 to 5. The overall score is the weighted average of the criteria (default weight 1)."}
            </p>
            {criteria.length === 0 && <p className="muted">No criteria yet.</p>}
            <div className="stack">
              {criteria.map((c) =>
                rubricLocked ? (
                  <p key={c.id} style={{ margin: 0 }}>
                    <b>{c.name}</b>
                    {c.weight !== 1 && <span className="muted"> ({formatWeight(c.weight)})</span>}
                    {c.description && <span className="muted">: {c.description}</span>}
                  </p>
                ) : (
                  <div key={c.id} className="row" style={{ alignItems: "end" }}>
                    <form
                      className="row"
                      style={{ flex: 1, alignItems: "end" }}
                      action={updateCriterion.bind(null, id, c.id)}
                    >
                      <div className="field" style={{ flex: "1 1 160px" }}>
                        <label htmlFor={`n-${c.id}`}>Name</label>
                        <input className="input" id={`n-${c.id}`} name="name" defaultValue={c.name} required />
                      </div>
                      <div className="field" style={{ flex: "2 1 220px" }}>
                        <label htmlFor={`d-${c.id}`}>Description</label>
                        <input className="input" id={`d-${c.id}`} name="description" defaultValue={c.description} />
                      </div>
                      <div className="field" style={{ flex: "0 0 96px" }}>
                        <label htmlFor={`w-${c.id}`}>Weight</label>
                        <input
                          className="input"
                          id={`w-${c.id}`}
                          name="weight"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="100"
                          defaultValue={c.weight}
                          required
                        />
                      </div>
                      <button className="btn btn-small" type="submit">
                        Save
                      </button>
                    </form>
                    <form action={removeCriterion.bind(null, id, c.id)}>
                      <button className="btn btn-small btn-danger" type="submit">
                        Remove
                      </button>
                    </form>
                  </div>
                ),
              )}
            </div>
            {!rubricLocked && (
              <form className="row" style={{ marginTop: 22, alignItems: "end" }} action={addCriterion.bind(null, id)}>
                <div className="field" style={{ flex: "1 1 160px" }}>
                  <label htmlFor="new-c">New criterion</label>
                  <input className="input" id="new-c" name="name" placeholder="e.g. Production" required />
                </div>
                <div className="field" style={{ flex: "2 1 220px" }}>
                  <label htmlFor="new-cd">Description</label>
                  <input className="input" id="new-cd" name="description" placeholder="Optional" />
                </div>
                <div className="field" style={{ flex: "0 0 96px" }}>
                  <label htmlFor="new-cw">Weight</label>
                  <input
                    className="input"
                    id="new-cw"
                    name="weight"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="100"
                    defaultValue="1"
                  />
                </div>
                <button className="btn btn-small" type="submit">
                  Add
                </button>
              </form>
            )}
          </section>

          {/* ---------- conflicts ---------- */}
          {!archive && (
            <section className="panel" id="conflicts" aria-labelledby="conflicts-title">
              <h2 className="panel-title" id="conflicts-title">
                Team conflicts
              </h2>
              {conflicts.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  Nobody with a linked account is on more than one team outside the exempt roles (
                  {edition.exemptRoles.join(", ") || "none"}). Name-only credits can’t be matched automatically, so give
                  those a look yourself.
                </p>
              ) : (
                <div className="stack">
                  {conflicts.map((c) => (
                    <div key={c.personId}>
                      <p style={{ margin: "0 0 8px" }}>
                        <b>{personName.get(c.personId)}</b> is on {c.memberships.length} teams:
                      </p>
                      <ul className="members">
                        {c.memberships.map((m) => (
                          <li key={m.membershipId}>
                            <span className="who">
                              <b>{entryById.get(m.entryId)?.teamName}</b>
                              <span>{formatRoles(m.roles) || "No role set"}</span>
                            </span>
                            {m.approved ? (
                              <span className="tag tag-ok">Approved</span>
                            ) : (
                              <form action={approveConflict.bind(null, id, m.membershipId)}>
                                <button className="btn btn-small" type="submit">
                                  Approve this one
                                </button>
                              </form>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ---------- entries ---------- */}
          <section className="panel" id="entries" aria-labelledby="entries-title">
            <h2 className="panel-title" id="entries-title">
              Entries
            </h2>
            {entries.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                No entries yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Entry</th>
                      <th>Team</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((e) => (
                      <tr key={e.id}>
                        <td>
                          <Link
                            href={`/entries/${e.id}`}
                            data-transition-title={e.title}
                            data-transition-subtitle={e.teamName}
                          >
                            {e.title}
                          </Link>
                          <div className="small">
                            <a href={watchUrl(e.youtubeId)} target="_blank" rel="noreferrer">
                              YouTube
                            </a>
                            {!e.embeddable && (
                              <span className="tag tag-warn" style={{ marginLeft: 8 }}>
                                Can’t embed
                              </span>
                            )}
                          </div>
                          <details style={{ marginTop: 6 }}>
                            <summary className="linklike small">Fix link</summary>
                            <form
                              className="copy-row"
                              style={{ marginTop: 8 }}
                              action={fixEntryLink.bind(null, id, e.id)}
                            >
                              <input
                                className="input"
                                name="youtube"
                                defaultValue={watchUrl(e.youtubeId)}
                                aria-label="YouTube link"
                              />
                              <button className="btn btn-small" type="submit">
                                Save
                              </button>
                            </form>
                          </details>
                        </td>
                        <td>
                          <div className="row">
                            <AvatarStack team={e.teamName} members={e.members} />
                            <span>{e.teamName}</span>
                          </div>
                          <div className="muted small" style={{ marginTop: 4 }}>
                            {e.members
                              .map((m) => `${m.displayName}${m.roles.length ? ` (${m.roles.join(", ")})` : ""}`)
                              .join(", ")}
                          </div>
                          <details style={{ marginTop: 6 }}>
                            <summary className="linklike small">Manage credits</summary>
                            <div className="stack" style={{ marginTop: 10, minWidth: 220, maxWidth: 320 }}>
                              {e.members.length > 0 && (
                                <ul className="members">
                                  {e.members.map((m) => (
                                    <li key={m.membershipId}>
                                      <span className="who">
                                        <b>{m.displayName}</b>
                                        <span>{formatRoles(m.roles) || "No role set"}</span>
                                      </span>
                                      <form action={removeEntryCredit.bind(null, id, e.id, m.membershipId)}>
                                        <button
                                          className="btn btn-small btn-danger"
                                          type="submit"
                                          aria-label={`Remove ${m.displayName} from ${e.title}`}
                                        >
                                          Remove
                                        </button>
                                      </form>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <form className="stack" action={addEntryCredit.bind(null, id, e.id)}>
                                <div className="field">
                                  <label htmlFor={`cr-person-${e.id}`}>Existing person</label>
                                  <FormCombobox
                                    id={`cr-person-${e.id}`}
                                    name="personId"
                                    placeholder="Search someone…"
                                    options={personOptions}
                                  />
                                </div>
                                <div className="field">
                                  <label htmlFor={`cr-name-${e.id}`}>Or new credit name</label>
                                  <input
                                    className="input"
                                    id={`cr-name-${e.id}`}
                                    name="name"
                                    placeholder="Name-only credit"
                                  />
                                </div>
                                <div className="field">
                                  <label htmlFor={`cr-roles-${e.id}`}>Roles (optional)</label>
                                  <input
                                    className="input"
                                    id={`cr-roles-${e.id}`}
                                    name="roles"
                                    placeholder="guitar, vocals"
                                  />
                                </div>
                                <div>
                                  <button className="btn btn-small" type="submit">
                                    Add credit
                                  </button>
                                </div>
                              </form>
                            </div>
                          </details>
                        </td>
                        <td>
                          <form className="row" action={setEntryStatus.bind(null, id, e.id)}>
                            <FormSelect
                              name="status"
                              defaultValue={e.status}
                              ariaLabel={`Status of ${e.title}`}
                              options={ENTRY_STATUS_OPTIONS}
                            />
                            <button className="btn btn-small" type="submit">
                              Set
                            </button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {archive && (
              <details style={{ marginTop: 24 }} open={entries.length === 0}>
                <summary className="linklike">Add a past entry</summary>
                <form className="form" style={{ marginTop: 16 }} action={addArchiveEntry.bind(null, id)}>
                  <div className="field">
                    <label htmlFor="a-yt">YouTube link</label>
                    <input className="input" id="a-yt" name="youtube" required />
                  </div>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="a-title">Song title</label>
                      <input className="input" id="a-title" name="title" required />
                    </div>
                    <div className="field">
                      <label htmlFor="a-team">Team name</label>
                      <input className="input" id="a-team" name="teamName" required />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="a-desc">Description</label>
                    <textarea className="textarea" id="a-desc" name="description" />
                  </div>
                  <div className="field">
                    <label htmlFor="a-members">Team, one person per line</label>
                    <textarea
                      className="textarea"
                      id="a-members"
                      name="members"
                      placeholder={"Kaede: guitar, arrangement\nRuu: vocals"}
                    />
                    <p className="hint">Added as name credits. Link them to Discord accounts later under People.</p>
                  </div>
                  <div className="field" style={{ maxWidth: 160 }}>
                    <label htmlFor="a-place">Placement</label>
                    <input className="input" id="a-place" name="placement" type="number" min={1} />
                  </div>
                  <div>
                    <button className="btn btn-primary" type="submit">
                      Add entry
                    </button>
                  </div>
                </form>
              </details>
            )}
          </section>

          {/* ---------- results ---------- */}
          <section className="panel" id="results" aria-labelledby="results-title">
            <h2 className="panel-title" id="results-title">
              Results
            </h2>
            {archive ? (
              <div className="stack">
                <p className="muted small" style={{ margin: 0 }}>
                  {criteria.length > 0
                    ? "Type each entry’s placement and scores (0–5). Leave Overall blank to calculate the weighted average automatically once all criteria are filled, or leave Placement empty to unrank the entry."
                    : "Type each entry’s placement and optional overall score (0–5). Add criteria in the Rubric section above for per-category scores, or leave Placement empty to unrank the entry."}
                </p>
                {entries.map((e) => {
                  const res = resultOf.get(e.id);
                  return (
                    <form
                      key={e.id}
                      className="stack"
                      style={{ padding: "14px 16px", border: "1px solid var(--rig)" }}
                      action={setManualPlacement.bind(null, id, e.id)}
                    >
                      <div className="spread" style={{ gap: "8px 16px" }}>
                        <div>
                          <b>{e.title}</b> <span className="muted">by {e.teamName}</span>
                        </div>
                        <button className="btn btn-small" type="submit">
                          Save
                        </button>
                      </div>
                      <div className="row" style={{ alignItems: "end" }}>
                        <div className="field" style={{ flex: "0 1 110px" }}>
                          <label htmlFor={`pl-${e.id}`}>Placement</label>
                          <input
                            className="input"
                            id={`pl-${e.id}`}
                            name="placement"
                            type="number"
                            min={1}
                            defaultValue={res?.placement ?? ""}
                            aria-label={`Placement of ${e.title}`}
                          />
                        </div>
                        <div className="field" style={{ flex: "0 1 130px" }}>
                          <label htmlFor={`ov-${e.id}`}>Overall (0–5)</label>
                          <input
                            className="input"
                            id={`ov-${e.id}`}
                            name="overall"
                            type="number"
                            step="0.01"
                            min={0}
                            max={5}
                            placeholder={criteria.length > 0 ? "Auto" : "Optional"}
                            defaultValue={res?.overall ?? ""}
                            aria-label={`Overall score of ${e.title}`}
                          />
                        </div>
                        {criteria.map((c) => (
                          <div className="field" key={c.id} style={{ flex: "1 1 120px", maxWidth: 160 }}>
                            <label htmlFor={`sc-${e.id}-${c.id}`}>{c.name}</label>
                            <input
                              className="input"
                              id={`sc-${e.id}-${c.id}`}
                              name={`score_${c.id}`}
                              type="number"
                              step="0.01"
                              min={0}
                              max={5}
                              defaultValue={res?.criterionScores[c.id] ?? ""}
                              aria-label={`${c.name} score of ${e.title}`}
                            />
                          </div>
                        ))}
                      </div>
                    </form>
                  );
                })}

                <h3 style={{ margin: "18px 0 0", fontSize: "1rem" }}>Awards</h3>
                {awards.map((a) => (
                  <form key={a.id} className="row" action={removeAward.bind(null, id, a.id)}>
                    <span style={{ flex: 1 }}>
                      {a.label}: {entryById.get(a.entryId)?.teamName}
                      {a.score !== null && ` (${score(a.score)})`}
                    </span>
                    <button className="btn btn-small btn-danger" type="submit">
                      Remove
                    </button>
                  </form>
                ))}
                {entries.length > 0 && (
                  <form className="row" style={{ alignItems: "end" }} action={addManualAward.bind(null, id)}>
                    <div className="field" style={{ flex: "1 1 180px" }}>
                      <label htmlFor="aw-label">Award</label>
                      <input className="input" id="aw-label" name="label" placeholder="Best originality" required />
                    </div>
                    <div className="field" style={{ flex: "1 1 220px" }}>
                      <label htmlFor="aw-entry">Entry</label>
                      <FormCombobox
                        id="aw-entry"
                        name="entryId"
                        required
                        placeholder="Search an entry…"
                        options={entries.map((e) => ({ value: e.id, label: e.title, meta: e.teamName }))}
                      />
                    </div>
                    {criteria.length > 0 && (
                      <div className="field" style={{ flex: "1 1 220px" }}>
                        <label htmlFor="aw-criterion">Category (optional)</label>
                        <FormCombobox
                          id="aw-criterion"
                          name="criterionId"
                          placeholder="Custom award"
                          options={criteria.map((c) => ({ value: c.id, label: c.name }))}
                        />
                      </div>
                    )}
                    <div className="field" style={{ flex: "0 1 120px" }}>
                      <label htmlFor="aw-score">Score (0–5)</label>
                      <input
                        className="input"
                        id="aw-score"
                        name="score"
                        type="number"
                        step="0.01"
                        min={0}
                        max={5}
                        placeholder="Optional"
                      />
                    </div>
                    <button className="btn btn-small" type="submit">
                      Add award
                    </button>
                  </form>
                )}

                {edition.phase === "results" ? (
                  <div className="row" style={{ marginTop: 18 }}>
                    <Link className="btn" href={`/editions/${edition.slug}/results`}>
                      View results page
                    </Link>
                    <form action={unpublishResults.bind(null, id)}>
                      <button className="btn btn-small btn-danger" type="submit">
                        Unpublish
                      </button>
                    </form>
                  </div>
                ) : (
                  <form
                    className="row"
                    style={{ marginTop: 18, alignItems: "end" }}
                    action={publishResults.bind(null, id)}
                  >
                    <div className="field">
                      <label htmlFor="pub-at">Original results date (UTC)</label>
                      <input className="input" id="pub-at" name="publishedAt" type="datetime-local" />
                    </div>
                    <button className="btn btn-primary" type="submit">
                      Publish to the archive
                    </button>
                  </form>
                )}
              </div>
            ) : edition.phase === "results" ? (
              <div className="stack">
                <p style={{ margin: 0 }}>
                  Published {formatDate(edition.resultsPublishedAt, true)}. The results are a frozen snapshot.
                </p>
                <div className="row">
                  <Link className="btn" href={`/editions/${edition.slug}/results`}>
                    View results page
                  </Link>
                  <form action={unpublishResults.bind(null, id)}>
                    <button className="btn btn-small btn-danger" type="submit">
                      Unpublish
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="stack">
                <p className="muted small" style={{ margin: 0 }}>
                  {canPreviewResults(edition.phase)
                    ? `Voting is closed with ${submitted} submitted ${submitted === 1 ? "ballot" : "ballots"}. Preview the results, then publish when you’re ready for the reveal.`
                    : "Nobody sees any scores while voting is open, organizers included. Once voting closes, you can preview the results and publish them."}
                </p>
                {canPreviewResults(edition.phase) && (
                  <div className="row">
                    <Link className="btn" href={`/organize/editions/${id}/preview`}>
                      Preview results
                    </Link>
                    <form action={publishResults.bind(null, id)}>
                      <button className="btn btn-primary" type="submit">
                        Publish results
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ---------- comments ---------- */}
          {!archive && (
            <section className="panel" id="comments" aria-labelledby="comments-title">
              <h2 className="panel-title" id="comments-title">
                Comments
              </h2>
              {comments.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  No comments yet.
                </p>
              ) : (
                <div className="stack">
                  {comments.map((c) => (
                    <div key={`${c.ballotId}-${c.entryId}`} className="spread" style={{ alignItems: "start" }}>
                      <blockquote className="comment" style={{ flex: 1, margin: 0, opacity: c.hiddenBy ? 0.5 : 1 }}>
                        <p>{c.body}</p>
                        <cite>
                          {c.author}
                          {c.anonymous && " (posting anonymously)"} on {entryById.get(c.entryId)?.teamName}
                        </cite>
                      </blockquote>
                      <form action={setCommentHidden.bind(null, id, c.ballotId, c.entryId, !c.hiddenBy)}>
                        <button className={c.hiddenBy ? "btn btn-small" : "btn btn-small btn-danger"} type="submit">
                          {c.hiddenBy ? "Show" : "Hide"}
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ---------- danger ---------- */}
          {user?.siteRole === "owner" && (
            <section className="panel" id="danger" aria-labelledby="danger-title">
              <h2 className="panel-title" id="danger-title">
                Delete this edition
              </h2>
              <p className="muted small" style={{ marginTop: 0 }}>
                Removes the edition with every entry, ballot and result in it. This can’t be undone.
              </p>
              <form className="row" action={deleteEdition.bind(null, id)}>
                <input
                  className="input"
                  name="confirm"
                  placeholder={`Type “Beatoff #${edition.number}”`}
                  aria-label="Confirm the edition name"
                  style={{ maxWidth: 260 }}
                />
                <button className="btn btn-small btn-danger" type="submit">
                  Delete edition
                </button>
              </form>
            </section>
          )}
        </main>
      </UnsavedChangesGuard>
      <ActionToast
        message={sp.ok}
        toastKey={sp.undo}
        undoAction={sp.undo ? undoOrganizerAction.bind(null, id, sp.undo) : undefined}
      />
    </>
  );
}
