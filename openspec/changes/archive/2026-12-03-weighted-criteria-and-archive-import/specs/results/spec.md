## MODIFIED Requirements

### Requirement: Scores are averages
The system SHALL compute each entry's score on a criterion as the average of all counted ballots' scores for that criterion. The overall score SHALL be the weighted average of the entry's criterion scores using each criterion's positive weight multiplier (defaulting to 1, equal weights).

#### Scenario: Two criteria
- **WHEN** an entry averages 4.0 on Originality (weight 1) and 3.0 on Execution (weight 1)
- **THEN** its overall score is 3.5

#### Scenario: Weighted criteria
- **WHEN** an entry averages 4.0 on Originality (weight 1) and 5.0 on Theme (weight 2)
- **THEN** its overall score is 4.67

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
