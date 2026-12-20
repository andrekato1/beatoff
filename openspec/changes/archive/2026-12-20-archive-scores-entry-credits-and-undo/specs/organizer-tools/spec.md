## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Entry review
The system SHALL let organizers fix entry links, manage team credits (add, update roles, and remove), mark entries hidden or disqualified, and approve team conflicts.

#### Scenario: Disqualify an entry
- **WHEN** an organizer disqualifies an entry during review
- **THEN** it no longer appears in the edition's public entries, on ballots or in results
