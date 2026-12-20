## Why

Organizers managing past archive editions (such as Beatoff #7) could only enter a placement integer per entry and plain award labels, with no way to enter per-criterion or overall scores, attach scores/categories to manual awards, or add/remove team credits on existing entries from `/organize/editions/[id]`. In addition, saving changes had no timed confirmation toast with an undo option, and leaving or reloading the edition page with unsaved edits risked losing work silently.

## What Changes

- Extend manual archive result editing (`setManualPlacement`) and the `#results` UI on `/organize/editions/[id]` so organizers can enter placement, optional overall score (`0–5`), and per-criterion scores (`0–5`) with automatic weighted-average calculation when `overall` is left blank and every criterion is filled.
- Extend `addManualAward` and the archive Awards UI to support optional criterion links (`criterionId`) and award scores (`0–5`), displaying award scores alongside existing awards.
- Add `addEntryCredit` and `removeEntryCredit` server actions plus an expandable **Manage credits** panel per entry under `#entries` so organizers can credit existing people (via searchable `FormCombobox`) or new name-only credits with comma-separated roles (merging roles on duplicate memberships) and remove existing credits.
- Add server-side `undoOrganizerAction` backed by `audit_log` snapshots (zero database migrations), returning an `undo` audit ID on reversible edition admin mutations.
- Add a timed `ActionToast` component (`popover="manual"`, progress bar, countdown, hover/focus pause, and Undo form) and an `UnsavedChangesGuard` component (`beforeunload` + capture-phase outgoing link confirmation) to `/organize/editions/[id]`.

## Capabilities

### Modified Capabilities
- `organizer-tools`: Manual archive scores & award scores, per-entry credit management, timed save toast with server-side undo, and unsaved form change warnings.

## Impact

- **Zero database migrations**: uses existing `results.overall`, `results.criterion_scores`, `awards.criterion_id`, `awards.score`, `entry_members`, and `audit_log` tables.
- **Files modified/added**: `web/src/lib/results.ts`, `web/src/lib/audit.ts`, `web/src/app/organize/actions.ts`, `web/src/app/organize/editions/[id]/page.tsx`, `web/src/components/ActionToast.tsx`, `web/src/components/UnsavedChangesGuard.tsx`, `web/src/app/app.css`, and corresponding unit tests at 100% coverage.
