# results Specification

## Purpose
How results are computed from ballots, frozen at publishing, and shown on the results page, the showcase of each edition.

## Requirements

### Requirement: Scores are averages
The system SHALL compute each entry's score on a criterion as the average of all counted ballots' scores for that criterion. The overall score SHALL be the weighted average of the entry's criterion scores using each criterion's positive weight multiplier (defaulting to 1, equal weights).

#### Scenario: Two criteria
- **WHEN** an entry averages 4.0 on Originality (weight 1) and 3.0 on Execution (weight 1)
- **THEN** its overall score is 3.5

#### Scenario: Weighted criteria
- **WHEN** an entry averages 4.0 on Originality (weight 1) and 5.0 on Theme (weight 2)
- **THEN** its overall score is 4.67

### Requirement: Ranking with shared placements
The system SHALL rank entries by overall score. Tied entries SHALL share a placement, and the next placement SHALL skip accordingly.

#### Scenario: Tie for second
- **WHEN** two entries tie for the second-highest overall score
- **THEN** both are placed 2nd, and the next entry is placed 4th

### Requirement: Criterion awards
The system SHALL give an award for each criterion to the entry with the top average on it, for example "Best Originality". Tied entries SHALL share the award.

#### Scenario: Tie on a criterion
- **WHEN** two entries share the top average on Execution
- **THEN** both get the Execution award

### Requirement: Results are a frozen snapshot
The system SHALL compute results when an organizer publishes and store them as a snapshot, so later changes to entries or ballots don't change published history (unless an organizer unpublishes and publishes again). Each result SHALL record its source: computed from ballots, or entered by hand.

#### Scenario: Entry edited after publishing
- **WHEN** an organizer edits an entry after its edition's results are published
- **THEN** the published placements and scores stay as they were

### Requirement: Organizers preview before publishing
The system SHALL let organizers preview the computed results privately while the edition is tallying.

#### Scenario: Preview
- **WHEN** an organizer opens the results preview during tallying
- **THEN** they see the computed podium, ranking and awards, while visitors still can't see them

### Requirement: Comments after results
The system SHALL show voters' comments (and any imported archive comments) on each entry's page only after results are published. Voter comments SHALL default to anonymous, and each voter SHALL be able to choose whether to show their name on a comment. Organizers can hide a comment. Individual voters' scores SHALL never be shown, only averages.

#### Scenario: Anonymous comment
- **WHEN** a voter writes a comment on the ballot without opting to show their name and results are published
- **THEN** the comment shows on the entry's page without the voter's name

#### Scenario: Signed comment
- **WHEN** a voter opts to show their name on their comment and results are published
- **THEN** the comment shows on the entry's page with the voter's display name

#### Scenario: Imported archive comment
- **WHEN** an archive edition includes imported community or judge comments and its results are published
- **THEN** those comments show on the results and entry pages with their recorded attribution or as Anonymous

### Requirement: Results page
The system SHALL show published results as a responsive showcase: podium, collapsed ranking rows with per-criterion scores (without exposing weight multipliers publicly), criterion awards, playable entries, and poster header when set. The ranking table SHALL highlight category standouts and the winning overall score with a star, underline and tooltip, and show per-criterion averages inside expanded rows on mobile.

#### Scenario: Visitor opens results
- **WHEN** anyone opens a published edition's results
- **THEN** they see the podium, the ranking with scores per criterion (collapsed by default until expanded, without individual category weight multipliers), the awards, the edition poster header when set, and a player for each entry

#### Scenario: Category standout in the ranking table
- **WHEN** a lower-ranked entry holds the highest score in a criterion (or wins a criterion tie via higher overall)
- **THEN** its winning criterion score is underlined with a star and tooltip, and a star highlights the entry row

#### Scenario: Winning overall score in the ranking table
- **WHEN** an edition has a ranked winner with an overall score
- **THEN** the winner's overall score in the ranking table is underlined with a star and a winner tooltip

#### Scenario: Mobile visitor opens results
- **WHEN** a visitor opens a published edition's results on a narrow mobile viewport (such as 375px wide)
- **THEN** the ranking summary rows stay cleanly legible without horizontal overflow, and expanding any row reveals the full per-criterion score breakdown with category standout stars

### Requirement: Team avatars in results
The system SHALL show the Discord avatars of each team's members on the podium, in every ranking row and next to each member in the entry details. Unlinked name credits, and avatars that fail to load, SHALL fall back to Discord's default avatar.

#### Scenario: Unlinked teammate
- **WHEN** a team includes a name credit with no account
- **THEN** that person shows with Discord's default avatar
