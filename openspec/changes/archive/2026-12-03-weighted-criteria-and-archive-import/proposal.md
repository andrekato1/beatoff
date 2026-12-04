# Proposal

## Why

1. **Future events need weighted rubric categories.** Some editions emphasize one category (for example, Theme Expression at `1.4×` vs `0.9×` for other categories). Today `criteria` has no `weight` column, the organizer UI has no weight input during edition creation or rubric editing, and `computeResults` hardcodes equal weights.
2. **Importing the first two historical events (Beatoff #1 — Open Theme and Beatoff #2 / JamLuRu #2 — Duality) needs imported comment support.** Both historical editions include rich community feedback and JoseLuRu's comments for every entry, but `comments` requires a `ballotId` linked to a signed-in Discord `user`.

## What Changes

- **Weighted & customizable criteria (`criteria.weight`):** Adds a positive `real` `weight` column (default `1`) on `criteria`, makes the rubric categories completely editable when creating a new edition (rename, describe, weight, remove, or add categories) as well as in the edition's rubric panel (locked once voting opens, except for archive editions), updates `computeResults` and `tallyEdition` to compute weighted overall averages, and displays non-default weights transparently on the edition rules, voting session, and results table.
- **Archive comments (`archive_comments`):** Adds an additive `archive_comments` table for imported historical comments (anonymous or attributed, e.g. `JoseLuRu`) without creating fake Discord user accounts, and merges them into `getComments()` alongside ballot comments.
- **Historical archive importer (`web/scripts/archive-data.ts` & `web/scripts/import-archive.ts`):** Adds an idempotent CLI script (`npm run db:import-archive`) containing the verified Beatoff #1 (9 entries) and Beatoff #2 / JamLuRu #2 (12 entries, poster credited to `Omega (@omegafumo_)`) datasets, unifying returning artists across both editions.
- **Organizer spreadsheet export (`/organize/export`):** Adds an organizer-only export area that downloads UTF-8 CSV spreadsheets for editions, entries & results, comments, people & credits, and individual editions, while strictly omitting scores and comments from editions whose voting is still open.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `voting`: rubric criteria support a positive weight multiplier (default `1`) and can be fully customized (edited, removed, or added) when creating a new edition as well as in the rubric before voting opens.
- `results`: overall score is computed as the weighted average of criterion scores using each criterion's weight (defaulting to equal weight `1`), and entry/results pages display imported archive comments alongside ballot comments.
- `archive`: archive editions may include imported historical comments (anonymous or attributed) alongside placements, scores and awards.
- `organizer-tools`: organizers can export site-wide and per-edition CSV spreadsheets from `/organize/export`, omitting scores and comments while voting is open.

## Impact

- **Database:** one additive Drizzle migration adding `weight` (default `1`) to `criteria` and creating the `archive_comments` table.
- **Code:** `web/src/db/schema.ts`, `web/src/lib/results.ts`, `web/src/lib/tally.ts`, `web/src/lib/data.ts`, `web/src/app/organize/page.tsx`, `web/src/app/organize/actions.ts`, `web/src/app/organize/editions/[id]/page.tsx`, `web/src/app/editions/[slug]/page.tsx`, `web/src/app/editions/[slug]/vote/session/VotingSession.tsx`, `web/src/components/ResultsView.tsx`, and `web/scripts/archive-data.ts` + `web/scripts/import-archive.ts`.
- **Outside the repo:** pending production migrations (`0002`, `0003`, and the new `0004`) must be applied to Neon production via `npm run db:migrate`, and the archive importer can be run once tested locally.
- **Cost:** no new dependencies, services, or costs.
