# Proposal

## Why

Covering `web/src` with tests turned up organizer actions that reported success for things that don't exist ("“undefined” is now hidden."). Some could also act on another edition's entries, and the schedule form read text like "tomorrow" as 1 January 2000. The fixes are already on `andrekato1/fix-test-findings` (PR #4). They add behaviour organizers can see, such as new error messages and refused actions, and the specs don't describe it yet. This change records that behaviour so `openspec/specs/` matches the code once PR #4 merges.

## What Changes

- **Organizer actions only touch what exists in the edition being edited.** Changing an entry's status, fixing its link, approving a team conflict, setting a manual placement, adding a manual award and hiding or showing a comment are refused when the target is missing or belongs to another edition. Renaming a person and changing a site role are refused when the person or account is missing.
- **A refused action shows an error, changes nothing and writes nothing to the audit log.** The messages:
  - "That entry no longer exists."
  - "That person is no longer on a team in this edition."
  - "That comment no longer exists."
  - "That person no longer exists."
  - "That account no longer exists."
- **Dates must be real dates and times.** That covers the deadlines and an archive edition's original results date. They only accept what the date picker sends: a date and a time to the minute, optionally with seconds. The date must exist on the calendar. An empty field still means unset. Anything else, like "tomorrow" or 30 February, is rejected with an error, and the form isn't saved. For example: "Pick a real date and time for submissions close." The branch currently treats such values as unset, so this part needs new code.

Out of scope:
- **Empty `APP_URL`:** the fix that treats an empty `APP_URL` as unset for Discord sign-in is a configuration fix with no behaviour to specify.
- **Organizer action code:** none changes. The fixes already live on the branch. Only the date handling needs new code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `organizer-tools`: adds a requirement that organizer actions refuse missing or out-of-edition targets, show an error and record nothing.
- `edition-lifecycle`: adds a requirement that dates organizers enter are real dates and times, and anything else is rejected with an error.

## Impact

- **Specs:** `openspec/specs/organizer-tools/spec.md` and `openspec/specs/edition-lifecycle/spec.md` gain one requirement each when this change is archived.
- **Code already changed on the branch:** `web/src/app/organize/actions.ts`, with the new `findEntry` helper and checks in eight actions, plus its tests.
- **Code this change adds:**
  - `web/src/lib/format.ts`: `fromInputUtc` tells an empty value from a malformed one.
  - `web/src/lib/phase.ts`: reads the deadline fields and names a malformed one.
  - `web/src/app/organize/actions.ts`: `updateEdition` and `publishResults` reject malformed dates.
  - Their tests.
- **Cost:** no new dependencies, services or costs.
- **Database:** no schema change or migration.

## Manual change set

None.
