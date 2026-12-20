## Context

All underlying relational columns (`results.overall`, `results.criterion_scores`, `awards.criterion_id`, `awards.score`, `entry_members`, `audit_log`) already exist in PostgreSQL, so the entire feature ships with zero migrations.

## Goals / Non-Goals

- **Goals:**
  - Let organizers enter and update archive placements, per-criterion scores (`0–5`), overall scores (`0–5`), and award scores/categories directly in `/organize/editions/[id]`.
  - Let organizers add (existing person or new name-only credit) and remove credits on any entry in `/organize/editions/[id]`.
  - Provide an accessible timed save toast (`ActionToast`) with hover/focus pause and a real server-backed **Undo** button using `audit_log` snapshots.
  - Warn before reloading, closing the tab, or following an outgoing link while any form on `/organize/editions/[id]` has unsaved changes (`UnsavedChangesGuard`).
- **Non-Goals:**
  - No database schema changes or migrations.
  - No multi-step undo stack or undo for destructive owner actions (such as deleting an edition).

## Decisions

1. **Score parsing & auto-weighted overall**: `parseManualScore` validates `0–5` (rounding to 2 decimals, blank -> `null`) and `weightedOverall` computes the rubric's weighted average when every criterion is filled and `overall` is blank. Saving scores without a placement is rejected rather than silently dropping scores.
2. **Credit deduplication**: `addEntryCredit` checks `(entryId, personId)` before inserting into `entry_members`; if already credited, it merges and deduplicates roles and audits `entry.credit-update`.
3. **Audit-backed Undo**: `audit()` returns the newly inserted `audit_log.id`. Reversible organizer actions redirect with `?ok=...&undo=<auditId>`. `undoOrganizerAction(editionId, auditId)` verifies organizer role, edition ownership of the target, and single-use (rejecting if an `action.undo` row already references `auditId`), restores the `before` snapshot, and logs `action.undo`.
4. **Resetting uncontrolled inputs on Save/Undo**: Keying `<UnsavedChangesGuard>` on `${sp.ok ?? ""}|${sp.undo ?? ""}` ensures uncontrolled inputs (`defaultValue`) immediately reflect restored server values after Undo while preserving user input on validation errors (`sp.error`).
5. **Dirty-form link interception before `PageTransition`**: `UnsavedChangesGuard` attaches a capture-phase `click` listener on `window` (which runs before `document`-level `PageTransition` and `next/link` listeners) and compares per-form control snapshots so reverting edits manually clears the warning cleanly.
