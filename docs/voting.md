# Voting and ballots

**Spec:** [voting](../openspec/specs/voting/spec.md) · **Last updated:** 2026-12-13 by jj0han

## What it does
Members of the JLR Discord server score every eligible entry in an active edition from 0 to 5 on each rubric criterion (each criterion carrying a positive weight multiplier, defaulting to `1`), with optional comments (anonymous by default). Voting uses a two-page flow: a concise overview and score summary at `/editions/[slug]/vote`, paired with a dedicated full-screen one-entry-at-a-time voting session at `/editions/[slug]/vote/session`.

## How it works
1. **Rubric & weights:** Organizers customize criteria (name, description, positive weight `0.1–100`, add/remove) when creating a new edition (`/organize`) or editing its rubric before voting opens (`/organize/editions/[id]`). Public pages note when overall scoring is weighted without exposing per-category weight multipliers (which remain visible to organizers and in CSV exports).
2. **Access check (`loadBallotPage`):** Both `/vote` and `/vote/session` verify that the visitor is signed in, belongs to the JLR Discord server (`inGuild`), and that the edition is in `voting`. Entries where the voter is captain or a listed team member are filtered out so voters cannot score their own entries.
3. **Overview (`/editions/[slug]/vote`):** Shows the launch bar (`Start/Continue/Review voting →`), live completion count, submit button once all required scores are entered, and the **Ballot summary** listing each entry's scores, comment preview, and direct `Score →` / `Edit →` links into the session (`?entry=<id>`).
4. **Full-screen session (`/editions/[slug]/vote/session`):** Renders a fixed full-viewport shell (`z-50`, marked with `data-lenis-prevent` so root `ReactLenis` never blocks inner wheel scrolling) showing one entry at a time with cinematic thumbnail lighting, embedded YouTube player (or external watch link if unembeddable), scrollable 0–5 score console, optional comment box (`Show my name on this comment` unchecked by default), `Previous` / `Next` controls, and a collapsible left `Jump to entry` drawer holding overall progress and `Next unscored`.
5. **Autosave & submit (`actions.ts`):** Every score click saves immediately via `saveScore`; comments save on blur or button click via `saveComment`; `submitBallot` marks `submittedAt` only when every eligible entry has a score for every criterion.
6. **Fullscreen transitions (`PageTransition.tsx`):** Navigating into or out of `/editions/[slug]/vote/session` elevates the fuchsia transition curtain to `fixed inset-0 z-60` so it cleanly covers both the `z-50` session shell and `z-40` sidebar.

## Code
- `web/src/lib/voting.ts`: shared loader (`loadBallotPage`) returning eligibility, rubric, eligible entries, saved scores, and saved comments.
- `web/src/app/editions/[slug]/vote/page.tsx` & `Ballot.tsx`: overview page, submit controls, and per-entry summary.
- `web/src/app/editions/[slug]/vote/session/page.tsx` & `VotingSession.tsx`: dedicated full-screen one-entry-at-a-time voting stage.
- `web/src/app/editions/[slug]/vote/actions.ts`: `saveScore`, `saveComment`, and `submitBallot` server actions.
- `web/src/components/PageTransition.tsx`: fullscreen route detection (`isFullscreenRoute`) for `z-60` curtain transitions.

## Data
Reads and writes `ballots`, `scores`, and `comments`, reading `editions`, `criteria`, `entries`, and `teamMemberships` (see `web/src/db/schema.ts`).

## Tests
- `web/src/lib/voting.test.ts`
- `web/src/app/editions/[slug]/vote/actions.test.ts`
- `web/src/app/editions/[slug]/vote/page.test.tsx` & `Ballot.test.tsx`
- `web/src/app/editions/[slug]/vote/session/page.test.tsx` & `VotingSession.test.tsx`
- `web/src/components/PageTransition.test.tsx`

## Decisions and gotchas
- Comments default to anonymous (`anonymous: true`) with an explicit opt-in checkbox to show the voter's name.
- Keeping the full-screen session on its own route avoids hiding/restoring the root sidebar and keeps deep links (`?entry=<id>`) shareable and back-button friendly.
