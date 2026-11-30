# Design

## Poster Artwork Model & Validation

- `editions` gains four nullable text columns: `posterUrl`, `posterTitle`, `posterArtist`, and `posterArtistUrl`.
- `web/src/lib/poster.ts` validates `posterUrl` (allowing site-relative `/posters/...` paths or `https://` URLs while rejecting unsafe schemes/protocol-relative paths), validates `posterArtistUrl` (`https://` only), derives clean download filenames (`beatoff-<n>-poster.<ext>`), and builds Open Graph/Twitter metadata (`editionSocialMetadata`).
- `EditionPoster` renders the right-side atmospheric poster layer (`lg:left-[44%]`, left-to-right fade mask from background to transparent so text and the BEATOFF logo stay clear), artist attribution link, and a native `<dialog>` lightbox with download.
- `PosterGallery` renders all published edition posters in a CSS multi-column masonry layout (`columns-1 sm:columns-2 lg:columns-3`). Artwork sits clean at rest; hover/focus reveals edition badge, theme, optional title, artist credit, `Full screen ↗`, and `Download`, with a keyboard-accessible `<dialog>` carousel.

## Two-Page Voting Architecture

- `/editions/[slug]/vote` (`Ballot.tsx`) renders the launch bar (`Start/Continue/Review voting →`, progress count, Submit) and a scannable **Ballot summary** listing each entry's criterion scores, comment preview, and direct `Score →` / `Edit →` links to `/editions/[slug]/vote/session?entry=<id>`.
- `/editions/[slug]/vote/session` (`VotingSession.tsx`) owns the full viewport (`fixed inset-0 z-50`), showing one entry at a time with cinematic thumbnail glow, 0–5 score console, autosaved optional comment (anonymous by default), `Previous` / `Next` controls, and a single collapsible left `Jump to entry` drawer holding overall progress and `Next unscored`.
- `PageTransition.tsx` detects fullscreen routes (`isFullscreenRoute(pathname)`) and elevates the curtain to `fixed inset-0 z-60` when entering or exiting `/editions/[slug]/vote/session`, preventing z-index clashes with the `z-50` session shell and `z-40` sidebar.

## Archive Feed Scroll Snap & Site-Wide Polish

- `PastReel` keeps nested `Lenis` programmatic-only (`virtualScroll: () => false`) so pointer-over-feed scrolling before snapping always reaches root `Lenis`. Once snapped, `wrapper` enables `snap-y snap-mandatory` (paused during programmatic `lenis.scrollTo` and restored in `onComplete`), and `onNativeScroll` detects cross-origin YouTube iframe scroll chaining (`>= 12px` on fine pointers) to trigger the same smooth one-slide `goTo(active ± 1)` snap.
- `NavLink` marks matching routes with `aria-current="page"` in both the main sidebar and `/organize` sub-nav; `RootLayout` wraps content in `flex min-h-svh flex-col` with `mt-auto` on `<footer>`; shared styles in `app.css` and `globals.css` enforce sharp `0px` inputs/checkboxes, consistent tag semantics (`tag-live` yellow, `tag-ok` fuchsia, `tag` bordered), brutalist black `.lineup`, and cleaner spacing/links across inner pages.
