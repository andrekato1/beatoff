## ADDED Requirements

### Requirement: Responsive site navigation and hero-aware header brand
The system SHALL hide the header's `BEATOFF` brand lockup (pairing the `BrandMark` B-Pulse icon with `BEATOFF` and `a JLR event`) on the home page while the hero logo is visible, reveal it smoothly on scroll, pulse its waveform on hover/focus, and smoothly scroll to top when clicked on `/`. Mobile viewports SHALL stay overflow-free with an expandable navigation menu.

#### Scenario: Home page hero visible on desktop
- **WHEN** a visitor is at the top of the home page on desktop with the hero `BEAT OFF` logo visible
- **THEN** the right sidebar brand mark is smoothly collapsed until the visitor scrolls past the hero logo

#### Scenario: Clicking the brand logo on the home page
- **WHEN** a visitor scrolled down on the home page clicks the header brand link
- **THEN** the page scrolls smoothly back to the top instead of triggering a redundant reload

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
