# Beatoff — Product Spec (v1 draft)

A web platform for running **Beatoff**, the community music-making event from the JoseLuRu (JLR) Discord server. It replaces the Google Forms workflow: members submit, vote, see results and browse past editions in one place, and results are computed automatically.

> Status: **approved 2026-11-23.** All open decisions were confirmed with their recommended defaults (see the bottom).

---

## 1. Edition lifecycle

Each edition moves through phases. Phases are **derived from deadline timestamps** set by organizers, so they flip automatically with no manual step or scheduled job. The exception is publishing results, which is always a deliberate click because the reveal is the moment.

| Phase | Starts when | What happens |
|---|---|---|
| **Draft** | Edition created | Only organizers can see it. Theme, rules, rubric, dates get set up. |
| **Announced** | `announced_at` | Public page with the theme or prompt, rules and timeline. Countdown to submissions. |
| **Submissions open** | `submissions_open_at` | Teams submit and edit their entry. |
| **Review** | `submissions_close_at` | Submissions are locked. Organizers check links and team conflicts, and can fix or disqualify entries. The rubric is final. |
| **Voting open** | `voting_open_at` | Eligible members score every entry. |
| **Tallying** | `voting_close_at` | Ballots are locked. Organizers preview the computed results privately. |
| **Results** | Organizer clicks **Publish** | Results page goes live. The edition becomes part of the archive. |

Organizers can change deadlines at any time before the phase starts. Every change is logged (see §6).

## 2. Accounts and people

- **Login is Discord only** (OAuth). Accounts are keyed on the **Discord user ID**, not the username, which can change.
- **People and accounts are separate.** A *person* is a credited name, for example "Kato" or "my friend on drums". A person can be **linked** to a Discord account or not. This matters because:
  - Past participants may never log in, but still need to be credited in the archive.
  - Friends who help on a song might not have an account yet when the entry is submitted.
  - When someone logs in later, an organizer, or the person themselves via a claim, links their account to their existing credit. Their full history then shows on their profile.
- **Site roles:** `owner` (you), `organizer` (manages editions), `member` (everyone else). The owner grants and revokes organizer access in the admin area.

## 3. Submissions and teams

**An entry has:**
- **YouTube link** (required, the only accepted format). It's stored as a video ID. The title, thumbnail and channel are fetched through YouTube oEmbed, which is free and needs no API key. If the video can't be embedded, the site shows a plain link and flags the entry for organizers.
- **Title** and **description** (required).
- **Notes**: an optional open space for shoutouts, creative process, anything.
- **Team**: one or more people, each with one or more **role tags** (guitar, bass, drums, vocals, keys, production/mix, video, other).

**Submitting:**
- Any logged-in member can create an entry and becomes its **captain**.
- The captain adds teammates either through an **invite link** (the teammate logs in and joins, which gives a linked account) or as a **name credit** (unlinked, linkable later).
- The captain and linked teammates can edit the entry until submissions close.

**One team per person, with exceptions:**
- Each edition has a list of **exempt roles** (default: vocals, drums). A person may appear on several teams only in those roles.
- The site doesn't block conflicts, it **flags** them. The organizer dashboard lists any linked person on more than one team in a non-exempt role. An organizer approves the exception or asks the team to fix it. Unlinked name credits can't be matched reliably, so organizers still check those by eye, as today.

## 4. Voting

- **Who can vote:** anyone logged in with Discord who is a **member of the JLR server**. Membership is checked at each sign-in, so someone who joins the server signs out and back in to vote. Membership is checked through Discord's `guilds.members.read` scope. Friends who join the server to help on a song can vote, which matches how it works today.
- **The rubric is set per edition:** a list of criteria (for example originality, execution, theme), each scored with whole numbers from **0 to 5**. It's locked once voting opens.
- **The ballot:** one page listing every entry, each with an embedded video, a score for each criterion and an optional **comment**.
  - Voters can't score entries they're on.
  - A ballot only counts once **every** other entry is scored. Progress autosaves, so people can vote over several sittings.
  - Voters can change their ballot until voting closes.
- Nobody, organizers included, sees running totals while voting is open. Organizers see only the turnout count.
- Voting isn't blind. Team names are visible, as in past editions.

## 5. Results

When an organizer publishes, results are computed and **frozen as a snapshot**, so later edits to data don't silently change history.

- **Criterion score** for an entry = the average of all counted voters' scores on that criterion.
- **Overall score** = the average of the entry's criterion scores, with equal weights.
- **Ranking** by overall score. **Ties share a placement**, for example two entries both 2nd and the next one 4th.
- **Criterion awards:** the top entry in each criterion ("Best Originality" and so on). Ties share the award.
- **Comments** become visible on each entry's page after results are published. Each voter chooses whether their comment is signed or anonymous. Organizers can hide a comment.
- Individual voters' scores are never shown, only averages.
- **Discord avatars** for each team's members appear on the podium, in every ranking row, and next to each member in the entry details. The avatar hash is stored in `users.avatar` and refreshed at every sign-in. Unlinked name credits, and any avatar that fails to load, fall back to Discord's default avatar.

The results page is the showcase: podium, full ranking with the score breakdown, criterion awards, and every entry playable on the page. An animated reveal comes in the polish phase (§9).

## 6. Organizer tools

- Create and edit editions: theme, description, rules, dates, rubric, exempt roles.
- Review entries: fix links, mark entries disqualified or hidden, approve team-conflict exceptions.
- Watch voting turnout, preview results, **publish results**.
- Moderate comments.
- Manage people: merge duplicate credits, link credits to accounts.
- Enter archive editions by hand (§7).
- Manage organizers (owner only).
- **Audit log:** every organizer action (deadline changes, entry edits, disqualifications, approvals, publishing, role changes) is recorded with who, what, when and before/after values. This is the safety net now that several people run editions together.

## 7. Archive (past editions)

The 2–3 past editions are entered by hand through the organizer tools. Because their forms differed, an archive edition allows:
- Entries with YouTube links, titles, team credits, and descriptions where available.
- An optional rubric. If the scores still exist they can be entered; if not, skip them.
- **Manually set placements and awards.** Results are stored with a `source` of either `computed` (from ballots) or `manual` (typed in), so an archive edition displays exactly like a new one.

## 8. Pages

| Page | Purpose |
|---|---|
| **Home** | The current edition up front: theme, phase, countdown, and the main action for that phase (Submit, Vote, See results). Past editions below. |
| **Edition** | Theme, rules, timeline and entries (visible once voting opens, so organizers can fix things during review first). |
| **Submit / My entry** | Create or edit an entry, invite teammates. |
| **Vote** | The ballot (§4). |
| **Results** | The showcase (§5). |
| **Entry** | Video, team, description, notes, scores and comments after results. |
| **Archive** | All editions with their winners. |
| **Profile** | A person's history across editions, including entries, placements, awards and their YouTube channels. |
| **Organizer area** | Everything in §6. |

## 9. Scope

**v1, the full loop for one edition:** Discord login, server-membership check, organizer roles, edition setup, submissions with teams, conflict flags, voting, computed results, results and entry pages, archive entry, profiles, audit log.

**Next, polish:** animated results reveal, visual identity and branding, a Discord webhook that posts phase changes and a results link to the announcements channel, OG images so links shared in Discord look good.

**Not planned:** file uploads (YouTube only), other languages (English only), blind voting.

## 10. Data model (outline)

```
users          discord_id (unique), username, display_name, avatar, site_role
people         id, display_name, user_id? (unique, nullable)
editions       id, slug, number, title, theme, description, rules,
               announced_at, submissions_open_at, submissions_close_at,
               voting_open_at, voting_close_at, results_published_at,
               exempt_roles[], is_archive_import
criteria       id, edition_id, name, description, position
entries        id, edition_id, title, description, notes, youtube_id,
               yt_title, yt_channel, yt_thumbnail, status (active|hidden|disqualified),
               captain_user_id
entry_members  entry_id, person_id, roles[], conflict_approved_by?
invites        token, entry_id, expires_at
ballots        id, edition_id, voter_user_id, submitted_at?   unique(edition, voter)
scores         ballot_id, entry_id, criterion_id, value (0–5)
comments       ballot_id, entry_id, body, anonymous, hidden_by?
results        edition_id, entry_id, placement, overall?, criterion_scores (json), source
awards         edition_id, label, criterion_id?, entry_id
audit_log      id, actor_user_id, action, target_type, target_id, before, after, at
```

## 11. Stack and cost

| Piece | Choice | Cost |
|---|---|---|
| App | **Next.js** (TypeScript), hosted on **Vercel Hobby** | $0. Hobby is for non-commercial use, which fits a community event. |
| Database | **Neon Postgres**, free plan, with the Drizzle ORM | $0. 1 GB storage and 100 compute-hours a month, far more than we need. Scales to zero when idle and wakes on the next request. |
| Auth | Discord OAuth written by hand (Auth.js support for Next 16 is still in beta), scopes `identify` + `guilds.members.read` | $0 |
| Video metadata | YouTube oEmbed | $0 |
| Domain | Any registrar | about $10–15 a year |

**Expected total: about $1/month**, just the domain.

**Why not Supabase:** free projects pause after 7 days of low database activity. This event runs once or twice a year, so the archive would go offline between editions unless we paid or ran a keep-alive job. Neon's free plan sleeps but wakes automatically. Public pages (archive, results) are also cached, so quiet months cost nothing and still load fast.

---

## Confirmed decisions

| # | Question | Decision |
|---|---|---|
| 1 | Block voting on your own team's entry? | **Yes.** It's easy now that everyone logs in. |
| 2 | Must a ballot score every entry to count? | **Yes**, with autosave. Partial ballots make averages uneven between entries. |
| 3 | How are overall scores and ties handled? | **Average of criterion averages, equal weights. Ties share a placement.** |
| 4 | Who sees comments? | **Everyone, after results. The voter picks signed or anonymous. Organizers can hide.** |
| 5 | Who can vote? | **Discord login + member of the JLR server.** |
| 6 | Can voters change their ballot? | **Yes, until voting closes.** |
| 7 | Do unlisted YouTube videos count? | **Yes**, as long as they can be embedded. |

## Needed from you later (not blocking)

- The JLR server's guild ID, and a Discord application for login (I'll walk you through creating it).
- Data from the past editions: links, teams, placements, and the rubrics where you have them.
- A domain name, once you've picked one.
