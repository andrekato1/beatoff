## MODIFIED Requirements

### Requirement: Archive editions entered by hand
The system SHALL let organizers create an edition marked as an archive import, with an optional community label (such as `Rat Cave`) to distinguish unofficial or partner-server editions from official JoseLuRu editions. Its entries have YouTube links, titles, team credits and descriptions where available.

#### Scenario: Organizer creates an archive edition
- **WHEN** an organizer creates an edition and marks it as an archive import
- **THEN** it starts with no default rubric, and its placements can be typed in

#### Scenario: Community-hosted archive edition
- **WHEN** an archive edition has a community label such as `Rat Cave`
- **THEN** that badge is displayed alongside the edition across public archive, edition, results, entry and home reel views
