## MODIFIED Requirements

### Requirement: One ballot page
The system SHALL give voters a ballot overview page showing progress, submit controls and a per-entry score/comment summary, paired with a dedicated full-screen voting session page that presents one entry at a time with its video, 0–5 criterion scores, optional comment, previous/next controls and a jump-to-entry drawer.

#### Scenario: Voter opens the ballot
- **WHEN** an eligible voter opens the ballot overview
- **THEN** they see their progress, a launch action into the full-screen voting session, and a summary of every eligible entry with direct links to score or edit each entry

#### Scenario: Voter scores in the full-screen session
- **WHEN** an eligible voter enters the full-screen voting session
- **THEN** they score one entry at a time with its player, 0–5 scores, optional comment, previous/next controls and a drawer to jump directly to any entry
