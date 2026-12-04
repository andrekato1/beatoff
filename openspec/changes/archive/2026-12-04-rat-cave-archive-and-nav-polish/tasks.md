# Tasks

- [x] 1. Add nullable `community` column to `editions` in `web/src/db/schema.ts`, generate Drizzle migration `0005`, and expose it in organizer forms, actions, audit log, and CSV export.
- [x] 2. Render the `community` badge (`Rat Cave`) across Archive, Edition, Results, Entry, Home PastReel, and Organize editions table.
- [x] 3. Implement `SiteHeader.tsx` with smooth home-hero-aware sidebar logo reveal on desktop, custom `BrandMark` (B-Pulse icon + pulse hover animation + `icon.svg`/`favicon.ico`/`apple-icon.png`), smooth scroll-to-top on home logo click, and an uncluttered expandable mobile menu panel, wired into `layout.tsx` and `page.tsx`.
- [x] 4. Audit and import the verified Rat Cave Beatoff #5, #6, and #7 datasets into `web/scripts/archive-data.ts` and `web/scripts/import-archive.ts`, normalizing #6 and #7 scores to 0–5 and hiding per-criterion weight multipliers on public views.
- [x] 5. Add `/credits` page and verified JoseLuRu Discord invite link, fix `PageTransition` route-specific labels across `/organize/*` and inner routes, and align `.fieldset` form spacing in `app.css`.
- [x] 6. Achieve 100% test coverage across all added/modified files and verify visually on desktop (`1280×800`) and mobile (`375×812`) in the live browser.
- [x] 7. Sync and archive OpenSpec, update docs, run full CI checks, and open PR when approved.
