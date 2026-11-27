# submissions Specification

## Purpose
How teams submit an entry to an edition: a YouTube link with a title, a description and a team. It also covers how captains invite teammates, and how people on several teams get flagged for organizers.

## Requirements

### Requirement: YouTube links only
The system SHALL accept an entry's video only as a YouTube link, stored as the 11-character video ID. Every common link form SHALL be accepted (watch, youtu.be, embed, shorts, live, music and mobile). Unlisted videos SHALL count, as long as they can be embedded.

#### Scenario: Short link
- **WHEN** a member submits `https://youtu.be/<id>`
- **THEN** the entry stores the video ID `<id>`

#### Scenario: Not a YouTube link
- **WHEN** a member submits a link to another site
- **THEN** the entry isn't saved, and they're told only YouTube links are accepted

### Requirement: Video details fetched from YouTube
The system SHALL fetch the video's title, channel and thumbnail through YouTube oEmbed, with no API key. If the video can't be embedded, the site SHALL show a plain link and flag the entry for organizers.

#### Scenario: Embedding disabled
- **WHEN** oEmbed reports that embedding is disabled for the video
- **THEN** the entry shows a plain link instead of a player, and organizers see it flagged

### Requirement: Entry contents
The system SHALL require a title, a description and a YouTube link for each entry, and SHALL allow optional notes.

#### Scenario: Missing title
- **WHEN** a member submits an entry without a title
- **THEN** the entry isn't saved, and they're asked to add one

### Requirement: Captain and team
The system SHALL make the member who creates an entry its captain. The team is one or more people, each with one or more role tags: guitar, bass, drums, vocals, keys, production, mix, arrangement, video, other.

#### Scenario: Member creates an entry
- **WHEN** a signed-in member creates an entry while submissions are open
- **THEN** they are its captain and the first member of its team

### Requirement: Adding teammates
The system SHALL let the captain add a teammate in two ways. One is an invite link: the teammate signs in and joins, which links their account. The other is a name credit, which has no account and can be linked later. Invite links SHALL expire after 14 days.

#### Scenario: Teammate uses an invite link
- **WHEN** a teammate opens a valid invite link and signs in
- **THEN** they join the entry's team with their account linked

#### Scenario: Expired invite
- **WHEN** someone opens an invite link more than 14 days after it was created
- **THEN** they can't join with it, and the captain has to send a new one

### Requirement: Editing until submissions close
The system SHALL let the captain and linked teammates edit their entry until submissions close, and SHALL lock entries after that.

#### Scenario: Edit during review
- **WHEN** a teammate tries to edit an entry after `submissions_close_at`
- **THEN** the change is refused

### Requirement: Team conflicts are flagged, not blocked
The system SHALL let a person be on more than one team. In each edition's exempt roles (vocals and drums by default), that's allowed freely. In any other role, the organizer dashboard SHALL list it as a conflict for an organizer to approve or get fixed. Unlinked name credits can't be matched reliably, so they SHALL NOT be checked.

#### Scenario: Guitarist on two teams
- **WHEN** a linked person plays guitar on two entries in the same edition
- **THEN** the organizer dashboard lists the conflict until an organizer approves it

#### Scenario: Drummer on two teams
- **WHEN** a linked person plays only drums on two entries, and drums is an exempt role
- **THEN** no conflict is listed
