# Organizer area, rubric builder, and CSV export

**Spec:** [organizer-tools](../openspec/specs/organizer-tools/spec.md) · **Last updated:** 2026-12-20 by jj0han

## What it does
Gives organizers and owners a restricted management console (`/organize`) to create and configure editions (including fully editable weighted rubrics), manage entries and awards, merge/link people credits, manage organizer roles, inspect the audit log, and export site data as UTF-8 CSV spreadsheets.

## How it works
1. **Edition creation (`/organize`):** `NewEditionRubric.tsx` starts with editable `Originality`, `Execution`, and `Use of the theme` rows (weight `1`), letting organizers edit names/descriptions/weights, remove categories, or add new ones before creating the edition.
2. **Edition management (`/organize/editions/[id]`):** Uses shadcn/Base UI `FormSelect` for entry status (`Active`, `Hidden`, `Disqualified`) and searchable `FormCombobox` for picking entries/categories in manual awards and existing people in per-entry credit management (**Manage credits** under `#entries`), alongside criterion weight editing (locked once voting opens except on archive editions). Archive editions support editing placements, per-criterion scores (`0–5`), overall scores (`0–5`, auto-computed via weighted average when left blank and all criteria are filled), and optional award categories/scores. Saving reversible changes displays a timed `ActionToast` (`popover="manual"`, pause on hover/focus) with a server-backed **Undo** action (`undoOrganizerAction` using `audit_log` snapshots), while `UnsavedChangesGuard` warns before reloading or navigating away with unsaved edits.
3. **People & Organizers (`/organize/people`, `/organize/team`):** Credit merging uses searchable `FormCombobox` inputs (`Credit` and `Belongs to`, matching display name and `@username`) and both directories include quick client-side search filters (`PeopleDirectory.tsx`, `OrganizersList.tsx`).
4. **Spreadsheet export (`/organize/export` & `/organize/export/download`):** Organizer-only CSV generator (`export.ts`) producing UTF-8 BOM RFC-4180 CSV files (`editions`, `entries`, `comments`, `people`, and per-`edition`). Scores, placements, awards, and ballot comments are automatically omitted for any edition currently in `voting` to uphold the "No running totals" invariant.

## Code
- `web/src/app/organize/NewEditionRubric.tsx`, `page.tsx`, `actions.ts`: editable creation rubric & organizer server actions.
- `web/src/app/organize/export/page.tsx`, `download/route.ts`, `web/src/lib/export.ts`: organizer CSV exports.
- `web/src/app/organize/people/page.tsx`, `PeopleDirectory.tsx`: credit merge comboboxes and filterable directory.
- `web/src/app/organize/team/page.tsx`, `OrganizersList.tsx`: filterable organizer role list.
- `web/src/components/ActionToast.tsx` & `UnsavedChangesGuard.tsx`: timed save confirmation toast with undo and dirty-form navigation guard.
- `web/src/components/ui/combobox.tsx` & `select.tsx`: reusable shadcn/Base UI form controls.

## Data
Reads and writes `editions`, `criteria`, `entries`, `entry_members`, `people`, `users`, `results`, `awards`, `comments`, `archive_comments`, and `audit_log`.

## Tests
- `web/src/lib/export.test.ts`, `web/src/app/organize/export/page.test.tsx`, `download/route.test.ts`
- `web/src/app/organize/NewEditionRubric.test.tsx`, `actions.test.ts`, `editions/[id]/page.test.tsx`
- `web/src/app/organize/people/page.test.tsx`, `PeopleDirectory.test.tsx`
- `web/src/app/organize/team/page.test.tsx`, `OrganizersList.test.tsx`
- `web/src/components/ActionToast.test.tsx`, `UnsavedChangesGuard.test.tsx`
- `web/src/components/ui/combobox.test.tsx`, `select.test.tsx`

## Decisions and gotchas
- CSV downloads prepend a UTF-8 BOM (`\uFEFF`) so Excel and Google Sheets decode Unicode song titles (e.g. Japanese characters) cleanly without mangling.
- Export downloads set `Cache-Control: no-store` and reject non-organizers with HTTP `403`.
