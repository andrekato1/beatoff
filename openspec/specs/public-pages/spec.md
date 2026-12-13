# public-pages Specification

## Purpose
The pages visitors and members see, and what each one shows depending on the edition's phase.

## Requirements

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

### Requirement: Credits page and community Discord link
The system SHALL provide a public `/credits` page listing the site's collaborators and community roles alongside a permanent invite link to the JoseLuRu Discord server, and SHALL expose both `Join Discord` and `Credits` links in the global site footer.

#### Scenario: Visitor opens credits page
- **WHEN** a visitor opens `/credits` from the footer or directly
- **THEN** they see the JoseLuRu Discord invite call to action and the credited contributors (server owner, backend/infra, frontend, poster artist, and helpers & feedback)

### Requirement: Page transition route labels
The system SHALL display destination-specific labels on the page transition curtain when navigating between sub-routes (including `/organize` tabs such as `Editions`, `People`, `Organizers`, `Export`, `Audit log`, individual edition pages, `/organize/editions/[id]/preview`, `/invite/[token]`, `/editions/[slug]/vote/session`, and `/credits`) rather than repeating a parent section name.

#### Scenario: Navigating between organizer tabs
- **WHEN** an organizer clicks `People`, `Organizers`, `Export`, or `Audit log` inside `/organize`
- **THEN** the transition curtain shows that specific destination's name instead of repeating `Organize`
