# Design

## Weighted Rubric Criteria

- `criteria.weight` (`real`, not null, default `1`): stores a positive multiplier per criterion (validated between `0.1` and `100`).
- `computeResults(entryIds, criterionIds, scores, weights = {})`: computes each criterion's average rounded to 2 decimal places (`criterionScores[c]`), then computes `overall` as `round2(sum(criterionScores[c] * w_c) / sum(w_c))` where `w_c = weights[c] ?? 1`. When all weights equal `1`, this reduces identically to the previous arithmetic average.
- **Edition creation (`/organize`):** the "New edition" form includes an editable rubric builder (`NewEditionRubric.tsx`) pre-populated with `Originality`, `Execution`, and `Use of the theme` (each with weight `1`), where organizers can edit names, descriptions, and weights, remove rows, or add new categories before submitting. Archive editions still start with no default rubric.
- **Rubric management (`/organize/editions/[id]`):** both `addCriterion` and `updateCriterion` accept and validate `weight`, audit the value, and lock weight edits once voting opens (except on archive editions).
- **Public visibility:** when any criterion has `weight !== 1`, weights (`1.4×`, etc.) are shown on the edition rules list, the voting session score cards, and the results table header (with a note that Overall is weighted).

## Archive Comments

- `archive_comments` (`id`, `entry_id`, `body`, `author`, `position`, `hidden_by`): stores imported historical comments for archive entries without needing synthetic `users` or `ballots` rows.
- `getComments(entryIds)` queries both `comments` (from submitted ballots, `hiddenBy IS NULL`) and `archive_comments` (`hiddenBy IS NULL`, ordered by `position`), returning the unified `PublicComment[]` list.

## Organizer Spreadsheet Export

- `web/src/lib/export.ts` formats UTF-8 BOM RFC-4180 CSV downloads for `editions`, `entries`, `comments`, `people`, and per-`edition` datasets so Excel and Google Sheets preserve Unicode titles cleanly.
- To enforce the "No running totals" invariant, scores, placements, awards, and ballot comments are automatically omitted for any edition currently in the `voting` phase.
- `/organize/export` presents the download tables to organizers, and `/organize/export/download` gates downloads behind `isOrganizer(user)` with `Cache-Control: no-store`.

## Historical Archive Importer

- `web/scripts/archive-data.ts` defines the verified Beatoff #1 ("Open Theme", 9 entries) and Beatoff #2 ("Duality", 12 entries, poster `/posters/beatoff-2.jpg` credited to `Omega (@omegafumo_)`) records, including YouTube IDs, embeddability flags, unified returning-artist names, per-criterion scores, overall averages, category awards, community comments, and `JoseLuRu` comments.
- `web/scripts/import-archive.ts` imports each edition idempotently: skips already-present slugs by default, and with `IMPORT_OVERWRITE=1` (or `--overwrite`) only replaces existing archive-import editions (`isArchiveImport === true`), never touching live editions or user accounts.
