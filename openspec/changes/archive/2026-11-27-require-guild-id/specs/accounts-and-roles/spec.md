## MODIFIED Requirements

### Requirement: Server membership checked at sign-in
The system SHALL check at each sign-in whether the person is a member of the JLR Discord server, using the `guilds.members.read` scope, and SHALL store the result. When no server ID is configured outside production, the check SHALL be skipped. In production, Discord sign-in SHALL be unavailable until a server ID is configured, and the rest of the site SHALL keep working.

#### Scenario: Someone joins the server after signing in
- **WHEN** a person joins the JLR server while already signed in
- **THEN** they count as a member only after signing out and back in

#### Scenario: Production without a server ID
- **WHEN** the app runs in production with no server ID configured and a person opens the sign-in page
- **THEN** there is no "Sign in with Discord" button, and the page says "Discord sign-in isn't set up on this server yet. An organizer needs to add the Discord settings."

#### Scenario: Finishing sign-in in production without a server ID
- **WHEN** a person reaches the Discord sign-in callback while the app runs in production with no server ID configured
- **THEN** they are sent back to the sign-in page with the same notice, and no account or session is created

#### Scenario: Public pages without a server ID
- **WHEN** the app runs in production with no server ID configured and a visitor opens the archive or a results page
- **THEN** the page loads as usual

#### Scenario: Development without a server ID
- **WHEN** the app runs outside production with no server ID configured and a person signs in with Discord
- **THEN** sign-in works and the person counts as a server member
