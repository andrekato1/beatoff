## ADDED Requirements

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
