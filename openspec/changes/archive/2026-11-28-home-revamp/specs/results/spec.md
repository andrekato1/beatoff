## MODIFIED Requirements

### Requirement: Comments after results
The system SHALL show voters' comments on each entry's page only after results are published. Comments SHALL default to anonymous, and each voter SHALL be able to choose whether to show their name on a comment. Organizers can hide a comment. Individual voters' scores SHALL never be shown, only averages.

#### Scenario: Anonymous comment
- **WHEN** a voter writes a comment on the ballot without opting to show their name and results are published
- **THEN** the comment shows on the entry's page without the voter's name

#### Scenario: Signed comment
- **WHEN** a voter opts to show their name on their comment and results are published
- **THEN** the comment shows on the entry's page with the voter's display name

### Requirement: Results page
The system SHALL show published results as a showcase: a podium, the full ranking with each entry's score breakdown, the criterion awards, and every entry playable on the page. In the full ranking table, the system SHALL highlight each criterion's top score with a star, an underline and a tooltip—breaking ties in favour of the entry with the higher overall score—and mark lower-ranked category standouts with a star next to the entry.

#### Scenario: Visitor opens results
- **WHEN** anyone opens a published edition's results
- **THEN** they see the podium, the ranking with scores per criterion, the awards and a player for each entry

#### Scenario: Category standout in the ranking table
- **WHEN** a lower-ranked entry holds the highest score in a criterion (or wins a criterion tie via higher overall)
- **THEN** its winning criterion score is underlined with a star and tooltip, and a star highlights the entry row
