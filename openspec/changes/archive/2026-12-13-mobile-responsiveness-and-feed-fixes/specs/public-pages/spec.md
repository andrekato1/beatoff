## MODIFIED Requirements

### Requirement: Home page
The system SHALL show the current edition first on the home page: its theme, phase, countdown where applicable, main action, stage-specific spotlight without exposing hidden entries during review, and atmospheric poster backdrop with social metadata when set. Below it, the home page SHALL show a randomized vertical video feed of embeddable entries from earlier published editions alongside a link to the full archive.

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
- **WHEN** a visitor scrolls to the archive section on the home page when earlier published editions have active embeddable entries
- **THEN** they see a full-screen randomized vertical video feed loaded in batches of six (excluding private/non-embeddable videos, which remain listed in the archive), locking inner desktop scroll until snapped flush, snapping one slide at a time with muted autoplay, mute/unmute control, touch-swipe slide switching on mobile without restarting playback on partial drags back to the same slide, and an archive CTA slide

#### Scenario: Active edition poster backdrop
- **WHEN** the active edition has poster artwork configured
- **THEN** the home hero renders the poster on the right side of the top logo band on desktop (`lg+`) fading into the background without obstructing the logo or copy, fills the background of the second hero square (edition theme and action block) on mobile (`< lg`), and attaches it to Open Graph and Twitter metadata
