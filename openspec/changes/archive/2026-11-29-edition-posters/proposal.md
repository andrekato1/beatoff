# Proposal

## Why

Editions now have custom commissioned poster artwork, and several UX rough edges surfaced during live testing of the voting flow, archive feed, results page, and inner pages:

1. **Edition poster artwork had no home in the product.** Organizers could not attach poster URLs, optional titles, or artist credits to editions, and the Home hero, Edition header, Results header, Archive, and social link previews could not showcase the art.
2. **Long single-page ballots were heavy to score.** Voters wanted a clean summary on `/editions/[slug]/vote` paired with a dedicated full-screen, one-entry-at-a-time voting session at `/editions/[slug]/vote/session` with an entry jump drawer and zero redundant chrome.
3. **Results overall winners and Archive browsing needed polish.** In the Results "Every entry" table, the highest overall score (winner) wasn't visually marked like category standouts, Row 1 opened by default, and the Archive needed a dedicated masonry Posters gallery with fullscreen carousel and download.
4. **Home archive feed scroll-snap broke when hovering the feed or YouTube iframes, and inner pages had small visual/navigation inconsistencies.**

## What Changes

- **Optional per-edition poster artwork:** Adds nullable `poster_url`, `poster_title`, `poster_artist`, and `poster_artist_url` columns to `editions` (migrations `0002` and `0003`), organizer form validation + audit logging, Open Graph/Twitter card metadata, right-side atmospheric poster backdrops on Home (active edition only), Edition, and Results pages (with fullscreen lightbox + download), and a masonry Posters gallery on `/archive` with hover/focus metadata overlay, fullscreen carousel, and download.
- **Two-page voting experience:** `/editions/[slug]/vote` displays the ballot launch bar, submit button, and per-entry score/comment summary; `/editions/[slug]/vote/session` renders a dedicated full-screen one-entry-at-a-time voting stage with a slim top bar, collapsible `Jump to entry` drawer, autosaved scores/comments, and full-viewport `z-60` page transitions.
- **Results standout & visual polish:** Highlights the winning overall score (`★` + yellow underline + tooltip) in "Every entry", collapses rows by default, and restyles `.lineup` to sharp brutalist black.
- **PastReel scroll-snap & site-wide UI/UX polish:** Fixes pre-snap outer-page scrolling and cross-origin YouTube iframe scroll chaining in `PastReel`; adds handwriting `ScriptWrite` reveal on the home hero; anchors the footer on short pages; adds active route highlighting (`NavLink`) in the sidebar and `/organize` sub-nav; aligns form inputs, tags, timeline padding, closed submit CTAs, entry page links, profile empty states, and organizer edition jump links.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `organizer-tools`: edition setup accepts optional poster artwork URL, title, artist credit, and artist URL.
- `public-pages`: home hero, edition header, social previews, and archive page showcase edition posters (including a masonry Posters gallery with carousel and download); past entries video feed keeps scroll snapping reliable over the feed and embedded videos.
- `results`: results page displays the edition poster header when set, highlights the winning overall score in the ranking table, and starts ranking rows collapsed.
- `voting`: splits the ballot into a summary overview page and a dedicated full-screen one-entry-at-a-time voting session with instant entry jumping.

## Impact

- **Database:** two additive Drizzle migrations (`0002_square_scorpion.sql`, `0003_melted_wiccan.sql`) adding nullable poster columns to `editions`.
- **Code:** `web/src/lib/poster.ts`, `web/src/components/EditionPoster.tsx`, `web/src/components/PosterGallery.tsx`, `web/src/components/NavLink.tsx`, `web/src/app/editions/[slug]/vote/session/*`, plus updates to home, edition, results, archive, submit, entry, profile, layout, organizer pages, `PastReel`, `PageTransition`, and CSS.
- **Outside the repo:** nothing changes.
- **Cost:** no new dependencies, services, or costs.
