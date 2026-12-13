# Proposal: Feed Filtering, Voting Scroll Fix, and Sidebar Polish

## Why
Early production usage on `beatoff-ten.vercel.app` surfaced four UX improvements that require zero database migrations:
1. Private/unembeddable archive entries appeared in the Home `#past` video feed as dead "Video unavailable here" cards even though they belong only in the archive/results listings.
2. The full-screen voting session (`/editions/[slug]/vote/session`) could not scroll with the mouse wheel at 100% zoom because root `ReactLenis` intercepted wheel events over the fixed overlay and `no-scrollbar` hid the scroll affordance on the rubric column.
3. The sidebar edition link showed only `Beatoff #N` without the edition's theme.
4. Desktop visitors wanted a way to persistently collapse the vertical `BEATOFF` marquee animation beside the sidebar into a slim full-height edge rail and reopen it on click.

## What Changes
- Filter `getPastEntries()` to `embeddable = true` so private/unavailable videos stay out of the Home `#past` feed while remaining visible in `/archive`, results, and entry pages.
- Add `data-lenis-prevent`, visible scrolling, and tighter vertical rhythm to `VotingSession.tsx` so voters can scroll the rubric and comment box smoothly at normal zoom.
- Display the current edition's theme above `Beatoff #N` in `SiteHeader` (desktop sidebar and mobile drawer).
- Make the desktop vertical `BEATOFF` marquee clickable to smoothly collapse/reopen into a full-height `12px` right-edge rail persisted in `localStorage` without reload flash.
