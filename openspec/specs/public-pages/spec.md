# public-pages Specification

## Purpose
The pages visitors and members see, and what each one shows depending on the edition's phase.

## Requirements

### Requirement: Home page
The system SHALL show the current edition first on the home page: its theme, its phase, a countdown, and the main action for that phase (submit, vote or see results). Past editions SHALL be listed below.

#### Scenario: Voting is open
- **WHEN** a visitor opens the home page while the current edition is in voting
- **THEN** they see the edition's theme, a countdown to voting closing, and a Vote action

### Requirement: Edition page
The system SHALL show an edition's theme, rules and timeline. Its entries SHALL be shown only from the voting phase onward, so organizers can fix things during review first.

#### Scenario: During review
- **WHEN** a visitor opens an edition that is in review
- **THEN** they see the theme, the rules and the timeline, but no entries

### Requirement: Entry page
The system SHALL give each active entry a public page with its video, team, description and notes, from the voting phase onward. Scores and comments SHALL be added once results are published.

#### Scenario: Hidden entry
- **WHEN** a visitor opens the page of an entry an organizer has hidden
- **THEN** the entry isn't shown to them

### Requirement: Archive page
The system SHALL list every published edition with its winners.

#### Scenario: Visitor opens the archive
- **WHEN** a visitor opens the archive
- **THEN** they see each past edition with its winning entry

### Requirement: Profile page
The system SHALL give each person a profile with their history across editions: entries, placements, awards and YouTube channels.

#### Scenario: Member with several editions
- **WHEN** someone opens the profile of a person credited on entries in three editions
- **THEN** all three entries appear, with their placements and any awards

### Requirement: English only
The site SHALL be in English only.

#### Scenario: Any page
- **WHEN** anyone opens any page
- **THEN** all interface text is in English
