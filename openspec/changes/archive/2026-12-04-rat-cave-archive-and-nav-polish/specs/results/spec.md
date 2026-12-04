## MODIFIED Requirements

### Requirement: Results page
The system SHALL show published results as a showcase: podium, collapsed ranking rows with per-criterion scores (without exposing individual category weight multipliers publicly), criterion awards, playable entries, and poster header when set. The ranking table SHALL highlight each criterion's top score, lower-ranked standouts, and winning overall score with a star, underline and tooltip.

#### Scenario: Visitor opens results
- **WHEN** anyone opens a published edition's results
- **THEN** they see the podium, the ranking with scores per criterion (collapsed by default until expanded, without individual category weight multipliers), the awards, the edition poster header when set, and a player for each entry

#### Scenario: Category standout in the ranking table
- **WHEN** a lower-ranked entry holds the highest score in a criterion (or wins a criterion tie via higher overall)
- **THEN** its winning criterion score is underlined with a star and tooltip, and a star highlights the entry row

#### Scenario: Winning overall score in the ranking table
- **WHEN** an edition has a ranked winner with an overall score
- **THEN** the winner's overall score in the ranking table is underlined with a star and a winner tooltip
