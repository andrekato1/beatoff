# Public pages and edition posters

**Spec:** [public-pages](../openspec/specs/public-pages/spec.md) · **Last updated:** 2026-11-29 by jj0han

## What it does
Public pages cover the Home page (current edition hero, stage spotlight, and randomized archive video feed), Edition pages, Results pages, Entry pages, the Archive (editions list + masonry Posters gallery), and member Profiles. Editions may attach optional commissioned poster artwork, title, and artist credit, displayed across those surfaces and social link previews.

## How it works
1. **Poster metadata (`web/src/lib/poster.ts`):** Organizers set optional `posterUrl` (site-relative `/posters/...` or `https://`), `posterTitle`, `posterArtist`, and `posterArtistUrl` (`https://`) in `/organize/editions/[id]`. Validation rejects unsafe URLs; `editionSocialMetadata` wires the poster into Open Graph and Twitter metadata on Home, Edition, and Results pages.
2. **Atmospheric headers (`EditionPoster.tsx`):** When set, posters render on the right side of the Home hero (active edition only), Edition header, and Results header with a left-to-right fade into the pure-black background so text and the BEATOFF mark stay unobstructed, plus artist credit and a native `<dialog>` lightbox with download.
3. **Archive masonry gallery (`PosterGallery.tsx`):** `/archive` displays published editions (using posters as thumbnails when available) and a CSS multi-column masonry **Posters** gallery where hover/focus reveals edition info, artist link, `Full screen ↗` carousel, and `Download`.
4. **Home archive feed (`PastReel.tsx`):** Loads randomized past published entries in batches of 6. Nested `Lenis` runs with `virtualScroll: () => false` so pre-snap scrolling over the feed passes to root `Lenis` until the feed snaps flush; once snapped, discrete wheel stepping and fine-pointer native-scroll detection (handling cross-origin YouTube iframe scroll chaining) snap cleanly one slide at a time.
5. **Global navigation & inner-page consistency:** `NavLink` marks active routes (`aria-current="page"`) in the main sidebar and `/organize` sub-nav; `RootLayout` anchors the footer at the bottom of short viewports; shared classes enforce sharp `0px` inputs/tags/`.lineup`, overall-winner highlights in Results, and helpful empty/closed-state links.

## Code
- `web/src/lib/poster.ts`: URL validation, download filenames, and Open Graph/Twitter metadata helpers.
- `web/src/components/EditionPoster.tsx`: atmospheric header poster layer + fullscreen `<dialog>` lightbox.
- `web/src/components/PosterGallery.tsx`: masonry archive gallery + fullscreen carousel lightbox.
- `web/src/components/home/PastReel.tsx` & `Reveal.tsx`: archive video feed + `ScriptWrite` cursive hero reveal.
- `web/src/components/NavLink.tsx`: active-route navigation links.
- `web/src/components/ResultsView.tsx`: brutalist lineup, overall winner standout, collapsed scoreboard rows.
- `web/src/app/page.tsx`, `archive/page.tsx`, `editions/[slug]/page.tsx`, `editions/[slug]/results/page.tsx`, `entries/[id]/page.tsx`, `people/[id]/page.tsx`.

## Data
Reads `editions` (including nullable `posterUrl`, `posterTitle`, `posterArtist`, `posterArtistUrl` added in migrations `0002` and `0003`), `entries`, `teamMemberships`, `people`, `users`, `results`, `awards`, and `comments`.

## Tests
- `web/src/lib/poster.test.ts`
- `web/src/components/EditionPoster.test.tsx`, `PosterGallery.test.tsx`, `NavLink.test.tsx`, `ResultsView.test.tsx`
- `web/src/components/home/PastReel.test.tsx`, `home.test.tsx`
- `web/src/app/page.test.tsx`, `archive/page.test.tsx`, `editions/[slug]/page.test.tsx`, `editions/[slug]/results/page.test.tsx`, `entries/[id]/page.test.tsx`, `people/[id]/page.test.tsx`, `layout.test.tsx`

## Decisions and gotchas
- Cross-origin YouTube `<iframe>` elements consume `wheel` events and chain native scroll to the nearest scrollable container; combining `snap-y snap-mandatory` (disabled during Lenis `scrollTo`, restored in `onComplete`) with a `>= 12px` native-scroll detector on fine pointers keeps desktop snapping consistent over embedded players.
- `gap-inner-pages-old-look.md` stays open until inner pages fully drop legacy CSS classes, though shared styles and inner-page rough edges have been aligned.
