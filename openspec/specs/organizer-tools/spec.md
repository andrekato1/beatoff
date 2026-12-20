# organizer-tools Specification

## Purpose
What organizers and owners can do to run editions together, and the audit log that records every change they make.

## Requirements

### Requirement: Edition setup
The system SHALL let organizers create an edition with its number, theme, description, rules, dates, rubric, exempt roles, optional community label (for unofficial/partner-server editions) and optional poster artwork metadata (poster URL, title, artist credit and artist URL), and edit them later. An edition's URL slug SHALL be `beatoff-<number>`, and two editions SHALL NOT share a number.

#### Scenario: Duplicate number
- **WHEN** an organizer creates an edition with a number that already exists
- **THEN** it isn't created, and they see "Beatoff #<number> already exists."

#### Scenario: Poster artwork credit
- **WHEN** an organizer saves a valid poster URL with optional title, artist credit and artist URL on an edition
- **THEN** the artwork and credit are saved, recorded in the audit log, and displayed on public pages for that edition

#### Scenario: Community host label
- **WHEN** an organizer sets a community label such as `Rat Cave` on an edition
- **THEN** the label is saved, recorded in the audit log, included in CSV exports, and displayed as a badge on public pages for that edition

### Requirement: Entry review
The system SHALL let organizers fix entry links, manage team credits (add, update roles, and remove), mark entries hidden or disqualified, and approve team conflicts.

#### Scenario: Disqualify an entry
- **WHEN** an organizer disqualifies an entry during review
- **THEN** it no longer appears in the edition's public entries, on ballots or in results

### Requirement: Publishing results
The system SHALL let organizers publish results during tallying, which computes and freezes the results.

#### Scenario: Publish
- **WHEN** an organizer clicks Publish on a tallying edition
- **THEN** the results page goes live, and the edition becomes part of the archive

### Requirement: Unpublishing results
The system SHALL let organizers unpublish results, which hides them again. Publishing again SHALL recompute them from the current ballots.

#### Scenario: Unpublish to fix a mistake
- **WHEN** an organizer unpublishes an edition's results
- **THEN** the edition is back in tallying, and they see "Results are hidden again. Publishing recomputes them."

### Requirement: Comment moderation
The system SHALL let organizers hide individual comments.

#### Scenario: Hide a comment
- **WHEN** an organizer hides a comment
- **THEN** it no longer shows on the entry's page

### Requirement: People management
The system SHALL let organizers rename a person and merge one person credit into another. Merging moves every team credit to the remaining person, combining roles where both were on the same team. Linking a name credit to an account is done by merging it into the person linked to that account. The system SHALL refuse to merge two people who are both linked to Discord accounts.

#### Scenario: Merge duplicates
- **WHEN** an organizer merges two credits for the same person
- **THEN** their entries are credited to the one remaining person, and the merged credit is removed

#### Scenario: Link a name credit to an account
- **WHEN** an organizer merges a name-only credit into a person linked to a Discord account
- **THEN** the entries from the name credit appear on that member's profile

#### Scenario: Two linked accounts
- **WHEN** an organizer tries to merge two people who both have Discord accounts
- **THEN** the merge is refused with "Both are linked to Discord accounts, so they're different people."

### Requirement: Managing organizers
The system SHALL let only owners grant and revoke the organizer role.

#### Scenario: Owner makes someone an organizer
- **WHEN** an owner grants the organizer role to a member
- **THEN** that member can use the organizer area from their next page load

### Requirement: Audit log
The system SHALL record every organizer action, with who did it, what it was, what it applied to, when, and the before and after values. That covers deadline changes, entry edits, disqualifications, approvals, publishing and role changes. Organizers SHALL be able to read the log.

#### Scenario: Any organizer change
- **WHEN** an organizer changes anything in the organizer area
- **THEN** an audit log entry records it

### Requirement: Organizer area is restricted
The system SHALL refuse organizer actions and pages to anyone who isn't an organizer or owner.

#### Scenario: Member opens the organizer area
- **WHEN** a member without the organizer role opens the organizer area
- **THEN** they're refused

### Requirement: Organizer actions refuse missing or out-of-edition targets
The system SHALL refuse an organizer action when the entry, team membership or comment it targets doesn't exist or belongs to a different edition than the one being edited. The same applies when the person or account it targets doesn't exist. A refused action SHALL change nothing, SHALL show an error saying what's gone, and SHALL NOT add an audit log entry.

#### Scenario: Entry from another edition
- **WHEN** an organizer editing one edition changes the status of, fixes the link of, sets a placement for or adds an award to an entry that belongs to another edition
- **THEN** nothing changes, no audit log entry is added, and they see "That entry no longer exists."

#### Scenario: Entry that was deleted
- **WHEN** an organizer acts on an entry that no longer exists, for example from a page left open
- **THEN** nothing changes, no audit log entry is added, and they see "That entry no longer exists."

#### Scenario: Conflict approval outside the edition
- **WHEN** an organizer approves a team conflict for someone who isn't on a team in the edition being edited
- **THEN** nothing is approved, no audit log entry is added, and they see "That person is no longer on a team in this edition."

#### Scenario: Comment that isn't there
- **WHEN** an organizer hides or shows a comment that doesn't exist
- **THEN** nothing changes, no audit log entry is added, and they see "That comment no longer exists."

#### Scenario: Comment on another edition's entry
- **WHEN** an organizer editing one edition hides or shows a comment on an entry from another edition
- **THEN** nothing changes, no audit log entry is added, and they see "That entry no longer exists."

#### Scenario: Renaming a person who's gone
- **WHEN** an organizer renames a person who no longer exists
- **THEN** nothing changes, no audit log entry is added, and they see "That person no longer exists."

#### Scenario: Changing the role of an account that's gone
- **WHEN** an owner changes the site role of an account that no longer exists
- **THEN** nothing changes, no audit log entry is added, and they see "That account no longer exists."

### Requirement: Spreadsheet export
The system SHALL let organizers export site-wide data (editions, entries and results, comments, and people credits) and individual editions as UTF-8 CSV spreadsheets from the organizer area. Exports SHALL never include scores, placements, awards, or ballot comments for an edition while its voting is still open, and non-organizers SHALL be refused access to the export endpoints.

#### Scenario: Export published edition spreadsheet
- **WHEN** an organizer downloads the CSV export for an edition whose results are published
- **THEN** the system returns a UTF-8 CSV attachment containing entries, team members, per-criterion scores, weighted overall score, awards, and links

#### Scenario: Export while voting is open
- **WHEN** an organizer downloads the entries, comments, or edition CSV export while voting is open for an edition
- **THEN** the exported spreadsheet omits scores, placements, awards, and ballot comments for that edition

#### Scenario: Non-organizer requests export
- **WHEN** a signed-out visitor or regular member requests an organizer CSV download
- **THEN** the request is refused with HTTP 403

### Requirement: Archive scores and award scores
The system SHALL let organizers enter and edit placements, per-criterion scores (`0` to `5`), and optional overall scores (`0` to `5`) for entries in archive editions, automatically computing the weighted overall average when `overall` is left blank and every criterion has a score. Organizers SHALL also be able to attach an optional rubric criterion and score (`0` to `5`) when adding manual awards.

#### Scenario: Auto-computed weighted overall on archive entry
- **WHEN** an organizer saves a placement and valid `0–5` scores for every rubric criterion on an archive entry with `overall` left blank
- **THEN** the system stores the criterion scores and automatically computes and stores the rounded weighted overall average

#### Scenario: Reject scores without a placement or out of range
- **WHEN** an organizer enters scores without a placement, or enters a score below `0` or above `5`
- **THEN** nothing is saved, no audit log entry is added, and an inline validation error explains what to fix

#### Scenario: Manual award with category and score
- **WHEN** an organizer adds a manual award with a label, an entry of that edition, an optional criterion of that edition, and an optional `0–5` score
- **THEN** the award is saved with the criterion and score, recorded in the audit log, and displayed with its score in the awards list

### Requirement: Per-entry credit management
The system SHALL let organizers add credits (picking an existing person or creating a new name-only credit, with optional roles) and remove existing credits on entries in `/organize/editions/[id]`. Adding a person who is already credited on the entry SHALL merge their roles rather than duplicating the membership.

#### Scenario: Add and merge credits on an entry
- **WHEN** an organizer adds an existing person with roles to an entry, and later adds the same person again with additional roles
- **THEN** the first action adds the membership, the second merges and deduplicates the roles on the existing membership, and both changes are recorded in the audit log

#### Scenario: Remove credit from an entry
- **WHEN** an organizer removes an existing membership credit from an entry in the edition being edited
- **THEN** that membership is deleted and recorded in the audit log; attempting to remove a credit that does not belong to that entry is refused with no audit log entry

### Requirement: Save confirmation toast with undo
The system SHALL show a timed confirmation toast after saving changes on `/organize/editions/[id]` with a countdown timer that pauses while hovered or focused and an **Undo** button for reversible actions that restores the previous state from the audit log snapshot, refusing duplicate, cross-edition, or non-reversible undo requests.

#### Scenario: Undo a saved change from the toast
- **WHEN** an organizer saves a reversible change on `/organize/editions/[id]` and clicks **Undo** in the confirmation toast
- **THEN** the previous database state is restored, an `action.undo` entry is recorded in the audit log, the form controls immediately reflect the restored values, and attempting to undo the same change a second time is refused

### Requirement: Unsaved form change warning
The system SHALL warn before reloading, closing the tab, or following an outgoing link from `/organize/editions/[id]` while any form has unsaved edits, without prompting when submitting a form or reverting edits back to their initial values.

#### Scenario: Warn before leaving with unsaved edits
- **WHEN** an organizer edits a form field on `/organize/editions/[id]` without saving and attempts to reload or follow a link to another route
- **THEN** the browser prompts before leaving, while submitting the form or restoring the field to its initial value clears the warning
