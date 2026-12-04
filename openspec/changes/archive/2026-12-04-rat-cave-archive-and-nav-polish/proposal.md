# Proposal

## Why

1. **Unofficial/partner community editions (such as the Rat Cave Beatoffs #5, #6, #7) need a clear visual distinction** from official JoseLuRu server editions so visitors browsing the archive, results, entries, and home reel can immediately tell where an edition was hosted.
2. **Navigation polish on desktop and mobile:** On desktop, showing the sidebar `BEATOFF` logo at scroll top duplicates the huge `BEAT OFF` hero logo right next to it; hiding the sidebar logo while the home hero logo is visible and smoothly revealing it on scroll gives a cleaner first impression. On mobile (`375px`), signing in as an organizer currently overflows the fixed top bar horizontally by ~66px (clipping the avatar and pushing `Sign out` off-screen) while hiding the current edition link.

## What Changes

- **Optional edition `community` badge (`editions.community`):** Adds a nullable `community` text column on `editions` (default `null` for official JLR editions; e.g. `"Rat Cave"` for Rat Cave editions), editable in `/organize` and `/organize/editions/[id]`, included in CSV exports, and rendered as a distinct badge across the Archive, Edition, Results, Entry, Organize, and Home PastReel views.
- **Rat Cave archive editions (#5, #6, #7):** Extends `web/scripts/archive-data.ts` and `web/scripts/import-archive.ts` with the verified Rat Cave editions (`community: "Rat Cave"`).
- **Smooth sidebar logo & mobile drawer menu (`SiteHeader.tsx`):** Hides the brand mark in the header while the home hero `BEAT OFF` logo is visible in the viewport and smoothly reveals it on scroll (pushing desktop menu links down cleanly), and reorganizes mobile (`< lg`) into an uncluttered top bar plus a full-width slide-down menu panel that fits all links (`Beatoff #N`, `Archive`, `Organize`, profile, and `Sign out`) without overflow.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `archive`: archive editions may carry an optional community host label (such as `Rat Cave`) to distinguish unofficial/partner server editions from official JoseLuRu editions.
- `organizer-tools`: organizers can set and edit an edition's optional community label when creating or editing an edition, and CSV exports include it.
- `public-pages`: public pages display an edition's community badge when set; site navigation hides the header logo while the home hero logo is visible (revealing it smoothly on scroll) and uses a clean expandable menu on mobile so links never overflow.

## Impact

- **Database:** one additive Drizzle migration (`0005`) adding nullable `community` (`text`) to `editions`.
- **Code:** `web/src/db/schema.ts`, `web/src/lib/data.ts`, `web/src/lib/export.ts`, `web/src/app/layout.tsx`, `web/src/components/SiteHeader.tsx`, `web/src/app/page.tsx`, `web/src/components/home/PastReel.tsx`, `web/src/app/archive/page.tsx`, `web/src/app/editions/[slug]/page.tsx`, `web/src/components/ResultsView.tsx`, `web/src/app/entries/[id]/page.tsx`, `web/src/app/organize/*`, `web/scripts/archive-data.ts`, `web/scripts/import-archive.ts`.
- **Cost:** zero new dependencies or services.
