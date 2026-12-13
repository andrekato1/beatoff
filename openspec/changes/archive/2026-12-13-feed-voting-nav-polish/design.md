# Design

- **Home feed filter (`web/src/lib/data.ts`):** `getPastEntries` adds `eq(schema.entries.embeddable, true)` so non-embeddable entries never enter `PastReel`, while `getEditionEntries`, `getArchive`, and `getPublishedResults` remain untouched.
- **Voting session scroll (`web/src/app/editions/[slug]/vote/session/VotingSession.tsx`):** `<main data-lenis-prevent="">` stops root `ReactLenis` from hijacking wheel events on the `fixed inset-0 z-50` overlay. Removing `no-scrollbar` on the right rubric column and compacting score button height (`h-10`) keeps 5+ criteria, comment textarea, anonymity checkbox, and pagination controls cleanly accessible.
- **Sidebar theme & collapsible marquee (`web/src/components/SiteHeader.tsx`, `web/src/lib/intro.ts`, `web/src/app/tailwind.css`, `web/src/app/layout.tsx`):**
  - `SiteHeader` receives `current.theme` and renders the theme in display type above `Beatoff #N` in mono type.
  - `INTRO_SKIP_SCRIPT` reads `localStorage.getItem("beatoff:marquee-collapsed")` before first paint and sets `html[data-marquee="collapsed"]` so `--sidebar-width` immediately starts at `15.25rem` (`14.5rem` menu + `0.75rem` edge rail) with zero reload flash.
  - Clicking `[data-marquee-toggle]` sets `html[data-marquee-animate="1"]`, toggles `data-marquee`, syncs via `useSyncExternalStore`, and animates sidebar width, page `padding-right`, marquee opacity/pause, and edge-rail handle over `300ms ease-out`.
