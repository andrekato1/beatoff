# voting Specification

## Purpose
Who can vote, what a ballot looks like, and when a ballot counts. Members of the JLR server score every entry against the edition's rubric.

## Requirements

### Requirement: Who can vote
The system SHALL let a person vote only while the edition is in the voting phase, and only if they're signed in and were a member of the JLR Discord server at their last sign-in.

#### Scenario: Not a server member
- **WHEN** a signed-in person who isn't in the JLR server opens the ballot
- **THEN** they see "Voting is for members of the JLR Discord server. Join the server, then sign out and back in."

#### Scenario: Voting not open
- **WHEN** a member opens the ballot outside the voting phase
- **THEN** they see "Voting isn’t open for this edition."

### Requirement: Rubric per edition
The system SHALL give each edition its own list of criteria, scored in whole numbers from 0 to 5, each with a positive weight multiplier defaulting to 1. New editions start with editable criteria pre-populated with Originality, Execution and Use of the theme, which organizers can rename, describe, weight, remove, or extend when creating the edition. The rubric and weights SHALL be locked once voting opens, except on archive editions.

#### Scenario: Editing the rubric during voting
- **WHEN** an organizer tries to change a criterion or its weight after voting opens
- **THEN** the change is refused

#### Scenario: Creating an edition with custom criteria and weights
- **WHEN** an organizer creates a new edition after customizing, removing, or adding criteria and positive weights
- **THEN** the edition's rubric is created with those criteria and weights and recorded in the audit log

### Requirement: One ballot page
The system SHALL give voters a ballot overview page showing progress, submit controls and a per-entry score/comment summary, paired with a dedicated full-screen voting session page that presents one entry at a time with its video, 0–5 criterion scores, optional comment, previous/next controls and a jump-to-entry drawer.

#### Scenario: Voter opens the ballot
- **WHEN** an eligible voter opens the ballot overview
- **THEN** they see their progress, a launch action into the full-screen voting session, and a summary of every eligible entry with direct links to score or edit each entry

#### Scenario: Voter scores in the full-screen session
- **WHEN** an eligible voter enters the full-screen voting session
- **THEN** they score one entry at a time with its player, 0–5 scores, optional comment, previous/next controls and a drawer to jump directly to any entry

### Requirement: No voting on your own entry
The system SHALL NOT let a voter score an entry whose team they're on.

#### Scenario: Voter is on a team
- **WHEN** a voter on an entry's team opens the ballot
- **THEN** that entry can't be scored, and it doesn't count toward their ballot being complete

### Requirement: Only complete ballots count
The system SHALL count a ballot only once every entry the voter is allowed to score has a score for every criterion. Progress SHALL be saved as the voter goes, so they can vote over several sittings.

#### Scenario: Partial ballot when voting closes
- **WHEN** voting closes and a ballot is missing scores for some entries
- **THEN** that ballot isn't counted in the results

### Requirement: Changing a ballot
The system SHALL let voters change their scores and comments until voting closes.

#### Scenario: Voter changes their mind
- **WHEN** a voter changes a score while voting is still open
- **THEN** the new score replaces the old one

### Requirement: No running totals
The system SHALL NOT show scores or totals to anyone, organizers included, while voting is open. Organizers SHALL see only the turnout count. Voting isn't blind: team names are visible on the ballot.

#### Scenario: Organizer checks the dashboard during voting
- **WHEN** an organizer opens the edition while voting is open
- **THEN** they see how many ballots exist and how many are complete, but no scores
