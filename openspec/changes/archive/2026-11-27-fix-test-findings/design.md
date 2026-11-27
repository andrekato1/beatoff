# Design

## Context

This change documents code that's already written: the fixes on `andrekato1/fix-test-findings` (see proposal.md → Why). They came out of covering `web/src` with tests. Those tests first recorded the buggy behaviour, and the fix commits updated them to expect the right one. The requirements are in the two spec deltas. This file records how the code meets them, and the choices made along the way.

## Goals / Non-Goals

**Goals:**
- Make the spec deltas match what the code on the branch does, and check that a test covers each scenario.
- Reject malformed dates with an error. The owner asked for this during review, even though a real date picker can't send one.

**Non-Goals:**
- **Other organizer action code:** no changes, unless checking the scenarios turns up a gap.
- **Client-side checks:** none. The browser's date picker already limits what can be typed.

## Decisions

- **One lookup helper for entry actions.** `findEntry(editionId, entryId, section)` in `web/src/app/organize/actions.ts` loads the entry only if it belongs to the edition. Otherwise it redirects to the right section of the edition admin page with "That entry no longer exists." `setEntryStatus`, `fixEntryLink`, `setManualPlacement`, `addManualAward` and `setCommentHidden` call it before writing anything, so the audit call that follows never runs for a refused action.
  - *Alternative:* keep each action's own `where` clause and check how many rows were affected. That spreads the same check across five actions, and some actions read `before` values for the audit log first, which is why "“undefined” is now hidden." appeared.
- **Conflict approval and comment moderation check what the update returned.** `approveConflict` limits its update to memberships on entries in this edition, and `setCommentHidden` to the comment on that entry. Both use `returning(...)` to tell whether a row matched, which saves a separate select.
- **People and accounts check the row they already read.** `renamePerson` and `setSiteRole` already load the row for the audit log's before value. They now refuse when it's missing.
- **Errors redirect, never throw,** following the server-action pattern in CLAUDE.md (`go(..., "error", ...)`).
- **Malformed dates are rejected, and empty ones stay unset.** `fromInputUtc` in `web/src/lib/format.ts` accepts only the datetime-local form (`YYYY-MM-DDTHH:MM`, with optional seconds and milliseconds). It also checks that `Date` didn't roll the value over, as 30 February would. It now returns `null` for an empty value and `"invalid"` for anything else it can't read. That way callers have to handle both cases, and TypeScript stops a malformed value being saved by mistake.
  - *Alternative:* throw on a malformed value. Server actions here report errors by redirecting, never by throwing (CLAUDE.md), so a return value fits better.
  - *Alternative:* a separate `isValidInputUtc` check. That's two calls that can drift apart.
- **The deadline fields and their labels live in one list in `web/src/lib/phase.ts`.** `validateDates` already names each step ("Voting opens", "Submissions close"). A new pure function, `readDeadlines`, reads the five fields from the form in that order. It returns either the dates or the error "Pick a real date and time for <step>." for the first malformed one. `updateEdition` calls it before `validateDates`, so nothing is saved and no audit row is written. It's tested in `src/lib/rules.test.ts`, like the other rules.
- **The archive's original results date is checked in `publishResults`.** Empty still means "now". A malformed value redirects with "Pick a real date and time for the original results date, or leave it empty." before anything is written.
- **Empty `APP_URL` falls back to the request origin** (`||` instead of `??` in both Discord routes). It's a configuration fix, so there's no spec delta (see proposal.md → Out of scope).

## Risks / Trade-offs

- [A refused action now redirects where it used to "succeed"] → The only way to hit one is a stale page or a hand-made request. The new messages say what's gone, so the organizer can reload.
- [Rejecting a whole form over one bad date] → The error names the field, and only a hand-made request can send a bad date, so real organizers shouldn't see it.
- [The tests were written to match these fixes] → Checking each spec scenario against a test, in tasks.md, catches any scenario that has drifted from the code.

## Migration Plan

No schema change or migration. Merging PR #4 deploys the code. Archiving this change on the same branch, before merging, updates the specs.
