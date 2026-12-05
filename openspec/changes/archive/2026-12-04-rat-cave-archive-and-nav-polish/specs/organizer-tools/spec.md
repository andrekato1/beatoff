## MODIFIED Requirements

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
