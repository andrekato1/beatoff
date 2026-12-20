## 1. Score helpers & organizer actions

- [x] 1.1 Add `parseManualScore` and `weightedOverall` helpers in `web/src/lib/results.ts`
- [x] 1.2 Return the created audit row ID from `audit()` in `web/src/lib/audit.ts`
- [x] 1.3 Extend `setManualPlacement` and `addManualAward` with `0–5` scores, weighted overall auto-calculation, and optional criterion linkage
- [x] 1.4 Add `addEntryCredit`, `removeEntryCredit`, and `undoOrganizerAction` in `web/src/app/organize/actions.ts`

## 2. Organizer UI, toast, and dirty-form guard

- [x] 2.1 Build `ActionToast` (`popover="manual"`, progress bar, countdown, hover/focus pause, `ariaNotify` + live-region fallback, Undo submit) and styles in `web/src/app/app.css`
- [x] 2.2 Build `UnsavedChangesGuard` (`beforeunload` + capture-phase outgoing link guard + form snapshot diffing)
- [x] 2.3 Wire score/award inputs, per-entry **Manage credits**, `ActionToast`, and `UnsavedChangesGuard` into `web/src/app/organize/editions/[id]/page.tsx`

## 3. Tests & verification

- [x] 3.1 Add unit tests (`ActionToast.test.tsx`, `UnsavedChangesGuard.test.tsx`, `rules.test.ts`, `actions.test.ts`, `editions/[id]/page.test.tsx`) achieving 100% coverage across all four metrics
- [x] 3.2 Visually verify desktop & mobile layouts, dirty-form prompt, timed save toast, and end-to-end Undo restoration in the live browser
