# Results, weighted scoring, and archive comments

**Spec:** [results](../openspec/specs/results/spec.md) · **Last updated:** 2026-12-17 by andrekato1

## What it does
Computes weighted overall scores and category awards from submitted ballots (or displays imported/manual results for historical editions), renders the podium, ranking table, and theater-style entry pages, and merges ballot comments with imported archive comments once results are published.

## How it works
1. **Weighted averages (`computeResults`):** Each criterion average is computed from counted ballots and rounded to 2 decimal places; the overall score is the weighted average $\sum(\text{score}_i \times w_i) / \sum w_i$ (defaulting to $w_i = 1$). Ties share placements and skip subsequent ranks.
2. **Publishing (`tallyEdition`):** During tallying, organizers preview or publish results. The preview (`/organize/editions/[id]/preview`) opens only once voting has closed (`canPreviewResults` in `web/src/lib/phase.ts`), because organizers vote too: before that, the edition page hides the Preview and Publish buttons, and the preview page sends them back with an error. Publishing freezes criterion averages, overall scores, placements, and per-criterion awards into `results` and `awards`.
3. **Results showcase (`ResultsView.tsx`):** Shows the lineup podium, per-criterion awards, and expandable ranking rows. Expanded rows display up to 3 voter/archive comments inline with a `Show more` link to `/entries/[id]#comments`, place `Open the entry page` directly beneath the video player, and reveal a mobile-only **Scores by category** breakdown (`.sr-mobile-scores`) when narrow viewports collapse the summary row via `--score-cols`. When an edition uses custom weights, public pages note `Overall is weighted` without exposing per-category weight multipliers (which remain visible in `/organize` and CSV exports).
4. **Entry stage (`/entries/[id]`):** Presents a full-width 16:9 theater player (or a dark unavailable-video fallback with YouTube watch link when `!embeddable`), title/team header, full description and comments on the left, and a sticky Scores & Team sidebar on the right.
5. **Archive comments (`getComments`):** Queries both `comments` (from submitted ballots) and `archive_comments` (imported historical feedback such as `JoseLuRu` and anonymous community comments) where `hiddenBy IS NULL`.

## Code
- `web/src/lib/phase.ts`: `canPreviewResults`, when the organizer preview opens.
- `web/src/app/organize/editions/[id]/preview/page.tsx`: the organizer preview.
- `web/src/lib/results.ts`: `parseCriterionWeight`, `formatWeight`, `hasCustomWeights`, `computeResults`.
- `web/src/lib/tally.ts`: computes and freezes ballot results with criterion weights.
- `web/src/lib/data.ts`: `getComments`, `getResults`, `getEditionEntries`.
- `web/src/components/ResultsView.tsx`: podium, awards, expandable ranking rows, and comment preview cap.
- `web/src/app/entries/[id]/page.tsx`: theater-style entry showcase.
- `web/scripts/archive-data.ts` & `web/scripts/import-archive.ts`: idempotent CLI importer (`npm run db:import-archive`) for official Beatoff #1 (Open Theme), Beatoff #2 / JamLuRu #2 (Duality), and unofficial `Rat Cave` Beatoff #5 (Sad Teto Slop), #6 (Triumphant, normalized 0–10 → 0–5), and #7 (Longing, 5 video entries normalized 0–7 → 0–5).

## Data
Reads and writes `editions.community` (migration `0005`), `criteria.weight`, `results`, `awards`, `comments`, and `archive_comments` (see `web/src/db/schema.ts` and migration `0004`).

## Tests
- `web/src/lib/rules.test.ts` & `web/src/lib/tally.test.ts` & `web/src/lib/data.test.ts`
- `web/src/components/ResultsView.test.tsx`
- `web/src/app/organize/editions/[id]/page.test.tsx` & `web/src/app/organize/editions/[id]/preview/page.test.tsx`
- `web/src/app/entries/[id]/page.test.tsx`

## Decisions and gotchas
- `archive_comments` is kept separate from `comments` so historical feedback can be imported without inventing synthetic Discord user accounts or ballots.
- Non-embeddable or private YouTube links (`embeddable: false`) skip the YouTube thumbnail and render a dark fallback panel with an external watch link in both `Video.tsx` and `PastReel.tsx`.
