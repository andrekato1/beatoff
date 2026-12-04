## MODIFIED Requirements

### Requirement: Optional rubric and manual results
The system SHALL let an archive edition have an optional rubric (with optional weights), with scores entered if they still exist. Its placements and awards SHALL be set by hand and stored as manual results, and historical comments (anonymous or attributed) MAY be imported alongside them.

#### Scenario: No scores survive
- **WHEN** an archive edition has placements but no scores
- **THEN** its results show placements and awards without a score breakdown

#### Scenario: Imported historical comments
- **WHEN** an archive edition has imported historical comments
- **THEN** they appear on its results and entry pages without requiring synthetic Discord accounts
