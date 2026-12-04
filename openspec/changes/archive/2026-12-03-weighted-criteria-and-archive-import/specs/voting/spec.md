## MODIFIED Requirements

### Requirement: Rubric per edition
The system SHALL give each edition its own list of criteria, scored in whole numbers from 0 to 5, each with a positive weight multiplier defaulting to 1. New editions start with editable criteria pre-populated with Originality, Execution and Use of the theme, which organizers can rename, describe, weight, remove, or extend when creating the edition. The rubric and weights SHALL be locked once voting opens, except on archive editions.

#### Scenario: Editing the rubric during voting
- **WHEN** an organizer tries to change a criterion or its weight after voting opens
- **THEN** the change is refused

#### Scenario: Creating an edition with custom criteria and weights
- **WHEN** an organizer creates a new edition after customizing, removing, or adding criteria and positive weights
- **THEN** the edition's rubric is created with those criteria and weights and recorded in the audit log
