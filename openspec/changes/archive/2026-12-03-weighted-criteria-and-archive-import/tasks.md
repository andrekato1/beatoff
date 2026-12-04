# Tasks

- [x] 1. Add `weight` (`real`, default `1`) to `criteria` and `archive_comments` table in `web/src/db/schema.ts`, and generate Drizzle migration `0004`.
- [x] 2. Update `computeResults` in `web/src/lib/results.ts`, `tallyEdition` in `web/src/lib/tally.ts`, and `getComments` in `web/src/lib/data.ts`, with 100% unit-test coverage.
- [x] 3. Add fully editable rubric criteria and weights to edition creation (`/organize`), rubric management (`/organize/editions/[id]` & `actions.ts`), and public displays (edition rules, voting session, results view) with 100% test coverage.
- [x] 4. Add organizer CSV spreadsheet export (`/organize/export` and `/organize/export/download`) omitting scores and comments while voting is open, with 100% test coverage.
- [x] 5. Build `web/scripts/archive-data.ts` and `web/scripts/import-archive.ts` with all verified Beatoff #1 (9 entries) and Beatoff #2 / JamLuRu #2 (12 entries, poster credited to Omega `@omegafumo_`) data, comments, and unified artist credits.
- [x] 6. Test importing into the local PGlite database and visually verify Home, Archive, Edition, Results, Entry, Profile, Organize, and Export pages in the live browser.
- [x] 7. Run all CI checks (`lint`, `format:check`, `typecheck`, `test:coverage`, `build`, `openspec validate --all --strict`, harness tests) and archive the OpenSpec change when ready for PR.
