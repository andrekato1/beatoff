# public-pages Specification

## Purpose
The pages visitors and members see, and what each one shows depending on the edition's phase.

## Requirements

### Requirement: Home page
The system SHALL show the current edition first on the home page: its theme, its phase, a countdown where applicable, the main action for that phase, and a stage-specific spotlight suited to the current phase without exposing hidden entries during review. Below the current edition, the home page SHALL show a randomized scrolling video feed of active entries from earlier published editions (never the current edition) alongside a link to the full archive page.

#### Scenario: Voting is open
- **WHEN** a visitor opens the home page while the current edition is in voting
- **THEN** they see the edition's theme, a countdown to voting closing, a Vote action, and the active entries to listen to

#### Scenario: Edition is under review
- **WHEN** a visitor opens the home page while the current edition is in review
- **THEN** they see the edition's theme, a countdown to voting opening, a review status notice, and no links advertising hidden entries

#### Scenario: Results are published
- **WHEN** a visitor opens the home page while the current edition's results are published
- **THEN** they see the edition's theme, a See the results action, and a podium spotlight of the winning entries

#### Scenario: Past entries video feed
- **WHEN** a visitor scrolls to the archive section on the home page when earlier published editions have active entries
- **THEN** they see a full-screen randomized vertical video feed loaded in batches of six without position indicators, with muted autoplay when focused, a mute/unmute control, and a final slide linking to the full archive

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
