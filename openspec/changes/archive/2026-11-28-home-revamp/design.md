# Design

## Data layer (`web/src/lib/data.ts` & `web/src/lib/home-preview.ts`)

- `getPastEntries()` queries active entries belonging to editions whose derived phase is `"results"`, joins optional `results.placement`, attaches team members via `attachMembers`, and returns a flat `ReelEntry[]` list with edition metadata.
- `shuffleItems(items, rand)` in `web/src/lib/home-preview.ts` performs a Fisher–Yates shuffle on a copy of the array. Running it on the server avoids hydration mismatches, and calling it again from the client's Shuffle button re-randomizes on demand.
- `applyPhasePreview(edition, phase, now)` in `web/src/lib/home-preview.ts` produces a synthetic phase + relative deadlines for development preview (`NODE_ENV === "development"` with `?phase=`), leaving production untouched.

## Home page (`web/src/app/page.tsx`)

- **Hero (Option A):** Removes the redundant top strip and pairs the edition's theme/countdown/CTAs on the left with a stage-specific signature module on the right: rules & rubric (`announced`), live submitted team counter (`submissions`), locked-in backstage review count (`review`, without exposing entries), a featured playable track from the current ballot (`voting`), ballots-locked count (`tallying`), and the `#1` winning entry's playable video (`results`).
- **Below the marquee:** Renders the full ballot track grid during `voting`, extra tied winners/runners-up/awards during `results`, the schedule timeline on active phases, and "How it works" only when no edition is active or during `announced`/`submissions`.
- **Archive video reel (`web/src/components/home/PastReel.tsx`):**
  - Full-viewport height (`100svh`), excluding the current edition's entries (`getPastEntries(liveCurrent?.id)`).
  - Loads randomized entries in batches of 6 (`REEL_BATCH_SIZE = 6`), appending the next batch automatically near the end and placing a final "See the full archive" CTA slide once all entries are loaded—with no position indicator dots or slide counters.
  - Renders YouTube-Shorts-style cinematic ambient lighting from each video's thumbnail, autoplays the active slide muted via `IntersectionObserver` (`threshold: 0.75`) when focused on the feed, and provides a Hugeicons Mute/Unmute toggle that stays bidirectionally synchronized with YouTube's own player volume controls via `postMessage` (`enablejsapi=1` + `listening` handshake + `infoDelivery`).
  - Snaps the outer page flush onto the feed via root `useLenis()` when scrolling down into `#past`, steps discretely one slide per wheel gesture via nested `Lenis` (`scrollTo` with lock + cooldown) so the feed never lands between videos or spills onto the footer, and keeps native CSS scroll-snap on touch (`pointer: coarse`) and reduced motion.

## Page transition (`web/src/components/PageTransition.tsx`)

- Exports a pure `routeLabel(pathname)` helper mapping app routes (`/`, `/archive`, `/editions/[slug]`, `/editions/[slug]/vote|submit|results`, `/organize`, `/signin`, `/me`, `/entries/*`, `/people/*`) to concise English display labels.
- Renders the destination label centered in large display type inside the fuchsia transition curtain.

## Anonymous comments by default (`web/src/app/editions/[slug]/vote/Ballot.tsx`)

- Defaults `anonymous` to `true` whenever a voter has not saved a comment yet.
- Renders an unchecked `"Show my name on this comment"` checkbox (`checked={!(comments[e.id]?.anonymous ?? true)}`) that sets `anonymous: !ev.target.checked`.
- No database migration needed because `saveComment` always passes `anonymous` explicitly.
