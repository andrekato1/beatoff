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
- **THEN** they see a full-screen randomized vertical video feed loaded in batches of six (excluding private/non-embeddable videos, which remain listed in the archive), locking inner scroll until snapped flush, snapping one slide at a time with muted autoplay, mute/unmute control, and an archive CTA slide

#### Scenario: Active edition poster backdrop
- **WHEN** the active edition has poster artwork configured
- **THEN** the home hero renders the poster on the right side fading into the background without obstructing the logo or copy, and attaches it to Open Graph and Twitter metadata

### Requirement: Responsive site navigation and hero-aware header brand
The system SHALL hide the header's `BEATOFF` brand lockup on the home page while the hero logo is visible, reveal it smoothly on scroll, pulse its waveform on hover/focus, and smooth-scroll to top on `/`. The current edition link SHALL show its theme above `Beatoff #N`, desktop visitors SHALL be able to persistently collapse/reopen the vertical marquee into a slim full-height edge rail, and mobile SHALL stay overflow-free with an expandable menu.

#### Scenario: Home page hero visible on desktop
- **WHEN** a visitor is at the top of the home page on desktop with the hero `BEAT OFF` logo visible
- **THEN** the right sidebar brand mark is smoothly collapsed until the visitor scrolls past the hero logo

#### Scenario: Clicking the brand logo on the home page
- **WHEN** a visitor scrolled down on the home page clicks the header brand link
- **THEN** the page scrolls smoothly back to the top instead of triggering a redundant reload

#### Scenario: Collapsing the desktop vertical marquee
- **WHEN** a desktop visitor clicks the vertical `BEATOFF` marquee strip beside the sidebar
- **THEN** the marquee smoothly collapses into a slim full-height clickable right-edge rail (reclaiming content width), persists across reloads, and smoothly reopens when clicked again

#### Scenario: Mobile navigation when signed in as organizer
- **WHEN** an organizer views the site on a narrow mobile viewport (such as 375px wide)
- **THEN** the top bar stays within the viewport with no horizontal overflow or clipped controls, and tapping the menu toggle reveals all navigation and account actions
