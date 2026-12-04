# archive Specification

## Purpose
How past editions from before the site existed are entered by hand and shown alongside new ones. It also covers keeping the archive online between editions.

## Requirements

### Requirement: Archive editions entered by hand
The system SHALL let organizers create an edition marked as an archive import, with an optional community label (such as `Rat Cave`) to distinguish unofficial or partner-server editions from official JoseLuRu editions. Its entries have YouTube links, titles, team credits and descriptions where available.

#### Scenario: Organizer creates an archive edition
- **WHEN** an organizer creates an edition and marks it as an archive import
- **THEN** it starts with no default rubric, and its placements can be typed in

#### Scenario: Community-hosted archive edition
- **WHEN** an archive edition has a community label such as `Rat Cave`
- **THEN** that badge is displayed alongside the edition across public archive, edition, results, entry and home reel views

### Requirement: Optional rubric and manual results
The system SHALL let an archive edition have an optional rubric (with optional weights), with scores entered if they still exist. Its placements and awards SHALL be set by hand and stored as manual results, and historical comments (anonymous or attributed) MAY be imported alongside them.

#### Scenario: No scores survive
- **WHEN** an archive edition has placements but no scores
- **THEN** its results show placements and awards without a score breakdown

#### Scenario: Imported historical comments
- **WHEN** an archive edition has imported historical comments
- **THEN** they appear on its results and entry pages without requiring synthetic Discord accounts

### Requirement: Archive editions look like new ones
The system SHALL display an archive edition exactly like a new one.

#### Scenario: Visitor browses the archive
- **WHEN** a visitor opens an archive edition's results
- **THEN** they see the same podium and ranking layout as for a computed edition

### Requirement: Archive always online
The site's public archive pages SHALL stay available through idle months without paid hosting or keep-alive jobs.

#### Scenario: Months without an edition
- **WHEN** nobody visits the site for several months
- **THEN** the archive still loads on the next visit
