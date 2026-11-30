# Tasks

- [x] 1. Add optional poster columns (`posterUrl`, `posterTitle`, `posterArtist`, `posterArtistUrl`) to `editions`, generate Drizzle migrations (`0002`, `0003`), and seed sample posters (`@kienleese`).
- [x] 2. Implement `web/src/lib/poster.ts`, `EditionPoster.tsx`, `PosterGallery.tsx`, and `getEditionPosters()`, wiring posters + OG/Twitter metadata into Home hero, Edition page, Results page, Archive masonry gallery, and `/organize/editions/[id]`.
- [x] 3. Add cursive `ScriptWrite` reveal for `"make some\nnoise!"` on the home hero and highlight the winning overall score in Results' "Every entry" table.
- [x] 4. Split voting into summary overview (`/editions/[slug]/vote`) and dedicated full-screen session (`/editions/[slug]/vote/session`), and raise `PageTransition` to `fixed inset-0 z-60` on fullscreen transitions.
- [x] 5. Fix `PastReel` pre-snap pointer-over-feed scrolling and cross-origin YouTube iframe hover scroll snapping.
- [x] 6. Apply site-wide UI/UX polish: sticky footer, `NavLink` active indicators, sharp brutalist inputs/tags/`.lineup`, collapsed results rows, closed submit CTAs, entry page links, profile empty CTA, timeline padding, and organizer section jump links.
- [x] 7. Maintain 100% unit-test coverage across all modified/added files and verify all checks (`lint`, `format:check`, `typecheck`, `test:coverage`, `build`, `openspec validate --all --strict`, harness tests).
- [x] 8. Archive this change and sync `openspec/specs/` and `docs/` before opening the PR.
