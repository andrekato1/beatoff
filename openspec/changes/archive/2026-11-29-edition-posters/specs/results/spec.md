## MODIFIED Requirements

### Requirement: Results page
The system SHALL show published results as a showcase: a podium, full ranking with per-criterion scores (rows collapsed by default), criterion awards, playable entries, and—when set—the edition's poster header and social metadata. In the ranking table, the system SHALL highlight each criterion's top score (ties broken by higher overall), lower-ranked category standouts, and the winning overall score with a star, underline and tooltip.

#### Scenario: Visitor opens results
- **WHEN** anyone opens a published edition's results
- **THEN** they see the podium, the ranking with scores per criterion (collapsed by default until expanded), the awards, the edition poster header when set, and a player for each entry

#### Scenario: Category standout in the ranking table
- **WHEN** a lower-ranked entry holds the highest score in a criterion (or wins a criterion tie via higher overall)
- **THEN** its winning criterion score is underlined with a star and tooltip, and a star highlights the entry row

#### Scenario: Winning overall score in the ranking table
- **WHEN** an edition has a ranked winner with an overall score
- **THEN** the winner's overall score in the ranking table is underlined with a star and a winner tooltip
