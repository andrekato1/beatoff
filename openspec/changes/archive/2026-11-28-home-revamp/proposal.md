# Proposal

## Why

The site's initial mockup-A frontend was a placeholder. As we roll out the new visual identity on `jj0han/home-revamp`, three behavioural gaps stood out on the home page and ballot:

1. **The home page looks almost identical across edition phases.** It only swaps a button and a countdown line, and during `review` it even links to "Listen to the entries" before entries are public. Visitors should immediately feel what stage the event is in (theme drop, submissions open, under review, voting open, tallying, or results out).
2. **The home page archive section repeats the `/archive` edition list instead of letting visitors jump straight into past music.** Showing a randomized TikTok/Reels-style vertical scrolling video feed of entries from published editions makes past music immediately playable on the home page, while keeping `/archive` (in the menu and via "See the full archive") as the full edition-by-edition index.
3. **Ballot comments default to signed instead of anonymous.** Voters are more comfortable leaving candid feedback when comments default to anonymous, while keeping an explicit option to show their name.

## What Changes

- **Phase-tailored home page layouts:** Each stage (`announced`, `submissions`, `review`, `voting`, `tallying`, `results`) renders its own dedicated spotlight section and appropriate actions (fixing `review` so it no longer advertises listening to hidden entries). A development-only phase preview bar (`?phase=`) lets developers inspect every stage locally.
- **Randomized archive video feed on the home page:** Replaces the past-editions list on the home page with a randomized vertical scroll-snap video feed of active entries from published editions, with play-on-demand YouTube videos, controls, shuffle, and a "See the full archive" link to `/archive`. The `/archive` page and sidebar link stay unchanged.
- **Anonymous comments by default on the ballot:** The voting ballot defaults new comments to anonymous and replaces "Post anonymously" with an unchecked "Show my name on this comment" opt-in checkbox.
- **Visual refinements:** Removes the redundant top hero strip ("Beatoff #N · Phase · A JLR community event"), adds the destination page title centered on the page-transition curtain, and shortens sample edition themes in `web/scripts/sample-data.ts`.

Out of scope:
- **Redesigning the remaining inner pages** (archive, voting, submit, profile, organize) — tracked in `.claude/memories/gap-inner-pages-old-look.md`.
- **Database schema migrations** — `comments.anonymous` is already stored explicitly on every save from `Ballot.tsx`.
- **Changing `/archive` behaviour** — `/archive` continues to list every published edition with its winners.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `public-pages`: updates the "Home page" requirement so the home page adapts its layout and spotlight content to each edition phase (without showing hidden entries during review) and displays a randomized scrolling video feed of past published entries with a link to `/archive` instead of duplicating the past-editions list.
- `results`: updates the "Comments after results" requirement so voter comments default to anonymous while keeping the option to sign with their name.

## Impact

- **Code:**
  - `web/src/lib/data.ts`: add `getPastEntries()` to fetch active entries from published editions with team and placement info.
  - `web/src/lib/home-preview.ts`: pure helper for shuffling feed items and building dev-only phase previews.
  - `web/src/components/home/PastReel.tsx`: accessible vertical scroll-snap video feed component.
  - `web/src/components/home/PhasePreviewBar.tsx`: dev-only phase preview switcher.
  - `web/src/components/PageTransition.tsx`: centered destination route title during page transitions.
  - `web/src/app/page.tsx`: remove redundant hero strip, add phase-specific spotlight sections, render `PastReel` and dev-only preview switcher.
  - `web/src/app/editions/[slug]/vote/Ballot.tsx`: default comments to anonymous with opt-in "Show my name on this comment".
  - `web/scripts/sample-data.ts`: shorter, generic edition themes.
  - Matching unit tests maintaining 100% coverage.
- **Outside the repo:** nothing changes.
- **Cost:** no new dependencies, services or costs.
- **Database:** no schema change or migration.
