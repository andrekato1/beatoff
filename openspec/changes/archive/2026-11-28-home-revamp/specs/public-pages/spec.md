## MODIFIED Requirements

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
