# accounts-and-roles Specification

## Purpose
Who can sign in, how people are credited, and what each site role can do. Sign-in is Discord only. People who are credited on entries are tracked apart from accounts, so the archive can credit people who never sign in.

## Requirements

### Requirement: Discord-only sign-in
The system SHALL offer Discord OAuth as the only way to sign in. Accounts SHALL be keyed on the Discord user ID, not the username, which can change.

#### Scenario: Returning member changed their Discord username
- **WHEN** a member who changed their Discord username signs in
- **THEN** they get the same account, with the new username and display name

### Requirement: Profile refreshed at sign-in
The system SHALL refresh the account's username, display name and avatar from Discord every time the person signs in.

#### Scenario: New avatar
- **WHEN** a member changes their Discord avatar and signs in again
- **THEN** the site shows the new avatar

### Requirement: Server membership checked at sign-in
The system SHALL check at each sign-in whether the person is a member of the JLR Discord server, using the `guilds.members.read` scope, and SHALL store the result. When no server ID is configured (development only), the check SHALL be skipped.

#### Scenario: Someone joins the server after signing in
- **WHEN** a person joins the JLR server while already signed in
- **THEN** they count as a member only after signing out and back in

### Requirement: Sessions
The system SHALL keep people signed in with a database-backed session in an httpOnly cookie that expires after 30 days.

#### Scenario: Session expires
- **WHEN** 30 days pass since sign-in
- **THEN** the person is signed out and has to sign in again

### Requirement: People are separate from accounts
The system SHALL let a person be credited by name with no account, and SHALL let that credit be linked to an account later. Once linked, the person's full history SHALL show on their profile.

#### Scenario: Past participant signs in for the first time
- **WHEN** an organizer merges an existing name credit into the member's linked person
- **THEN** every entry credited to that name appears on the member's profile

### Requirement: Site roles
The system SHALL have three site roles: owner, organizer and member. Owners and organizers can use the organizer area. Only owners can grant or revoke the organizer role. Discord user IDs listed in `OWNER_DISCORD_IDS` SHALL get the owner role at sign-in.

#### Scenario: Organizer opens owner tools
- **WHEN** an organizer who is not an owner tries to manage organizers
- **THEN** the action is refused

#### Scenario: Configured owner signs in
- **WHEN** a person whose Discord ID is in `OWNER_DISCORD_IDS` signs in
- **THEN** their account has the owner role

### Requirement: Development sign-in
The system SHALL offer sign-in as a seeded sample user only when `DEV_LOGIN` is true and the app isn't running in production.

#### Scenario: Production
- **WHEN** the app runs with `NODE_ENV=production`
- **THEN** the sample-user sign-in isn't available, even if `DEV_LOGIN` is set
