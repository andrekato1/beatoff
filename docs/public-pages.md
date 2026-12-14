# Public pages and edition posters

**Spec:** [public-pages](../openspec/specs/public-pages/spec.md) · **Last updated:** 2026-12-13 by jj0han

## What it does
Public pages cover the Home page (current edition hero, stage spotlight, and randomized archive video feed), Edition pages, Results pages, Entry pages, the Archive (editions list + masonry Posters gallery), member Profiles, and `/credits` (collaborators + JoseLuRu Discord invite). Editions may attach optional commissioned poster artwork, title, and artist credit, as well as an optional community badge (e.g. `Rat Cave`) for unofficial or partner-server editions, displayed across those surfaces and social link previews.

## How it works
1. **Poster metadata (`web/src/lib/poster.ts`):** Organizers set optional `posterUrl` (site-relative `/posters/...` or `https://`), `posterTitle`, `posterArtist`, and `posterArtistUrl` (`https://`) in `/organize/editions/[id]`. Validation rejects unsafe URLs; `editionSocialMetadata` wires the poster into Open Graph and Twitter metadata on Home, Edition, and Results pages.
2. **Atmospheric headers (`EditionPoster.tsx`, `page.tsx`):** When set, Edition and Results headers render the poster on the right side with a left-to-right fade, artist credit, and a native `<dialog>` lightbox with download. On the Home hero, desktop (`lg+`) renders the poster on the right side of the top logo band, while mobile (`< lg`) places it full-bleed behind the second hero square (edition theme/brief/CTA).
3. **Archive masonry gallery (`PosterGallery.tsx`):** `/archive` displays published editions (using posters as thumbnails when available) and a CSS multi-column masonry **Posters** gallery where hover/focus reveals edition info, artist link, `Full screen ↗` carousel, and `Download`.
4. **Home archive feed (`PastReel.tsx`):** Loads randomized embeddable (`embeddable = true`) past published entries in batches of 6 (private/unavailable entries stay visible in `/archive`, results, and edition pages). Nested `Lenis` runs with `virtualScroll: () => false` so pre-snap scrolling over the feed passes to root `Lenis` until the feed snaps flush; on desktop, discrete wheel stepping and fine-pointer native-scroll detection snap cleanly one slide at a time; on touch/mobile, a `150ms` debounced scroll-settle fallback runs alongside `scrollend`, a same-slide guard prevents partial drags from reloading the active iframe, and `inView` hysteresis (`>= 0.6` enter / `< 0.25` exit) avoids spurious playback restarts.
5. **Global navigation, brand mark & transitions (`SiteHeader.tsx`, `BrandMark.tsx`, `PageTransition.tsx`):** `SiteHeader` observes `[data-home-hero-logo]` via `IntersectionObserver` so the right-sidebar `BrandMark` + `BEATOFF` + `a JLR event` lockup smoothly reveals only once the home hero logo scrolls out of view (and smoothly scrolls back to top when clicked on `/`); hovering/focusing sweeps an electric pulse along the `BrandMark` waveform; the current edition link shows its theme above `Beatoff #N`; clicking the full-height vertical `BEATOFF` marquee smoothly collapses/reopens it into a `12px` right-edge rail persisted via `localStorage` (`beatoff:marquee-collapsed`, restored pre-paint by `INTRO_SKIP_SCRIPT`); mobile `< lg` renders an uncluttered top bar with an expandable navigation drawer; `icon.svg`, `favicon.ico`, and `apple-icon.png` serve the same geometric `B-Pulse` mark. `PageTransition` maps sub-routes (`/organize/*`, `/invite/*`, `/editions/*/vote/session`, `/credits`) to destination-specific curtain labels. `RootLayout` anchors the footer with `Join Discord ↗` (`JOSELURU_DISCORD_URL`), `Credits`, and `Every past edition`.
6. **Community badges (`CommunityBadge.tsx`):** Editions with a non-null `community` field (such as `Rat Cave`) render a crisp pop-bordered badge across `/archive`, `/editions/[slug]`, `/editions/[slug]/results`, `/entries/[id]`, Home `PastReel`, and `/organize`.

## Code
- `web/src/lib/poster.ts`: URL validation, download filenames, and Open Graph/Twitter metadata helpers.
- `web/src/lib/community.ts`: permanent JoseLuRu Discord invite URL (`JOSELURU_DISCORD_URL`).
- `web/src/components/SiteHeader.tsx` & `BrandMark.tsx`: hero-aware desktop sidebar, mobile drawer, smooth scroll-to-top brand link, and animated geometric B-Pulse mark.
- `web/src/components/CommunityBadge.tsx`: badge for unofficial/partner-server editions (e.g. `Rat Cave`).
- `web/src/components/PageTransition.tsx`: route transition curtain with destination-specific route labels.
- `web/src/components/EditionPoster.tsx`: atmospheric header poster layer + fullscreen `<dialog>` lightbox.
- `web/src/components/PosterGallery.tsx`: masonry archive gallery + fullscreen carousel lightbox.
- `web/src/components/home/PastReel.tsx` & `Reveal.tsx`: archive video feed + `ScriptWrite` cursive hero reveal.
- `web/src/components/NavLink.tsx`: active-route navigation links.
- `web/src/components/ResultsView.tsx`: brutalist lineup, overall winner standout, collapsed scoreboard rows.
- `web/src/app/icon.svg`, `favicon.ico`, `apple-icon.png`: vector and raster site icons.
- `web/src/app/page.tsx`, `archive/page.tsx`, `credits/page.tsx`, `editions/[slug]/page.tsx`, `editions/[slug]/results/page.tsx`, `entries/[id]/page.tsx`, `people/[id]/page.tsx`.

## Data
Reads `editions` (including nullable `posterUrl`, `posterTitle`, `posterArtist`, `posterArtistUrl` added in migrations `0002` and `0003`, and nullable `community` added in migration `0005`), `entries`, `teamMemberships`, `people`, `users`, `results`, `awards`, and `comments`.

## Tests
- `web/src/lib/poster.test.ts`
- `web/src/components/SiteHeader.test.tsx`, `PageTransition.test.tsx`, `components.test.tsx`, `EditionPoster.test.tsx`, `PosterGallery.test.tsx`, `NavLink.test.tsx`, `ResultsView.test.tsx`
- `web/src/components/home/PastReel.test.tsx`, `home.test.tsx`
- `web/src/app/page.test.tsx`, `archive/page.test.tsx`, `credits/page.test.tsx`, `editions/[slug]/page.test.tsx`, `editions/[slug]/results/page.test.tsx`, `entries/[id]/page.test.tsx`, `people/[id]/page.test.tsx`, `layout.test.tsx`

## Decisions and gotchas
- Cross-origin YouTube `<iframe>` elements consume `wheel` events and chain native scroll to the nearest scrollable container; combining `snap-y snap-mandatory` (disabled during Lenis `scrollTo`, restored in `onComplete`) with a `>= 12px` native-scroll detector on fine pointers keeps desktop snapping consistent over embedded players.
- `gap-inner-pages-old-look.md` stays open until inner pages fully drop legacy CSS classes, though shared styles and inner-page rough edges have been aligned.
