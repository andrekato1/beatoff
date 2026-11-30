# public-pages Specification

## Purpose
The pages visitors and members see, and what each one shows depending on the edition's phase.

## Requirements

### Requirement: Home page
The system SHALL show the current edition first on the home page: its theme, phase, countdown where applicable, main action, stage-specific spotlight without exposing hidden entries during review, and—when the active edition has poster artwork—its right-side atmospheric poster backdrop and social preview metadata. Below the current edition, the home page SHALL show a randomized vertical scroll-snap video feed of earlier published editions alongside a link to the full archive.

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
- **THEN** they see a full-screen randomized vertical video feed loaded in batches of six without position indicators, locking inner scroll until snapped flush, snapping cleanly one slide at a time even when scrolling over embedded videos, with muted autoplay, mute/unmute control, and an archive CTA slide

#### Scenario: Active edition poster backdrop
- **WHEN** the active edition has poster artwork configured
- **THEN** the home hero renders the poster on the right side fading into the background without obstructing the logo or copy, and attaches it to Open Graph and Twitter metadata

### Requirement: Edition page
The system SHALL show an edition's theme, rules and timeline, plus its right-side atmospheric poster header (with artist credit, fullscreen lightbox and download) and social preview metadata when poster artwork is set. Its entries SHALL be shown only from the voting phase onward, so organizers can fix things during review first.

#### Scenario: During review
- **WHEN** a visitor opens an edition that is in review
- **THEN** they see the theme, the rules and the timeline, but no entries

#### Scenario: Edition with poster artwork
- **WHEN** a visitor opens an edition that has poster artwork
- **THEN** they see the right-side atmospheric poster with artist credit and can open it full screen or download the image

### Requirement: Entry page
The system SHALL give each active entry a public page with its video, team, description and notes, from the voting phase onward. Scores and comments SHALL be added once results are published.

#### Scenario: Hidden entry
- **WHEN** a visitor opens the page of an entry an organizer has hidden
- **THEN** the entry isn't shown to them

### Requirement: Archive page
The system SHALL list every published edition with its winners (using its poster artwork when set) and SHALL include a masonry Posters gallery of editions with artwork, revealing edition metadata on hover or focus with a fullscreen carousel and image download.

#### Scenario: Visitor opens the archive
- **WHEN** a visitor opens the archive
- **THEN** they see each past edition with its winning entry and, when posters exist, a masonry Posters gallery where each poster can be viewed full screen in a carousel or downloaded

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
