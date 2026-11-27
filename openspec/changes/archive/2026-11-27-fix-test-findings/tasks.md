# Tasks

The organizer action fixes are already on `andrekato1/fix-test-findings`. Group 1 checks them against the spec delta. Group 2 adds the new rejection of malformed dates.

## 1. Organizer actions refuse missing or out-of-edition targets

- [x] 1.1 For each scenario in `specs/organizer-tools/spec.md`, find the test in `web/src/app/organize/actions.test.ts` that checks the error message, and verify `npx vitest run src/app/organize/actions.test.ts` passes.
- [x] 1.2 Check that the tests for refused actions also assert that nothing changed and no audit log row was added. Add those assertions where they're missing, and verify the file still passes.
- [x] 1.3 If any scenario has no test, such as approving a conflict for a membership in another edition, add one using the PGlite test database, and verify it passes.

## 2. Dates are real dates and times

- [x] 2.1 Make `fromInputUtc` in `web/src/lib/format.ts` return `null` for an empty value and `"invalid"` for a malformed one. Update `format.test.ts` for a date-picker value, seconds, empty, free text and 30 February, and verify `npx vitest run src/lib/format.test.ts` passes.
- [x] 2.2 In `web/src/lib/phase.ts`, give the deadline fields and labels one list shared by `validateDates`, and add `readDeadlines`, which returns the dates or "Pick a real date and time for <step>." Test it in `src/lib/rules.test.ts`, and verify that file passes.
- [x] 2.3 Make `updateEdition` use `readDeadlines` and refuse malformed dates without saving or auditing. Make `publishResults` refuse a malformed original results date with "Pick a real date and time for the original results date, or leave it empty." Add tests to `actions.test.ts` for both, checking nothing was saved and no audit row was written, and verify that file passes.

## 3. Checks before the PR is merged

- [x] 3.1 Run `npm run test:coverage` in `web/` and verify every file stays at 100%. Commit `web/vitest.config.ts` if the thresholds changed. They're already at 100, so they shouldn't.
- [x] 3.2 Run `npm run lint`, `npm run typecheck` and `npm run build` in `web/`, and verify they pass.
- [x] 3.3 Run `openspec validate --all --strict` from the repo root, and verify every spec and this change pass.

## Workflow follow-up

- Run `/opsx:archive` on `andrekato1/fix-test-findings` before PR #4 is merged, so both specs gain the new requirements. Then run `openspec validate --all` again.
- Update PR #4's description: tick its OpenSpec checklist item and remove the open OpenSpec question from its Merge notes.
- No changes are needed in `docs/project-memory.md` or `infra/state.json`.
