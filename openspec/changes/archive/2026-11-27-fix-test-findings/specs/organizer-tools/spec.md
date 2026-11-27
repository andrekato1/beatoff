# Spec Delta

## ADDED Requirements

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
