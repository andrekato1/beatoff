# edition-lifecycle Specification

## Purpose
How an edition moves through its phases, from draft to published results. Phases follow from deadlines that organizers set, so they change without anyone pressing a button. The one exception is publishing results.

## Requirements

### Requirement: Phases derived from deadlines
The system SHALL derive an edition's phase from its deadline timestamps, with no manual step or scheduled job. In order, the phases are: draft, announced (from `announced_at`), submissions open (from `submissions_open_at`), review (from `submissions_close_at`), voting open (from `voting_open_at`), and tallying (from `voting_close_at`).

#### Scenario: Phase flips when a deadline passes
- **WHEN** the current time passes an edition's `voting_open_at`
- **THEN** the edition is in the voting phase on the next page load, with no organizer action

#### Scenario: Edition without an announcement date
- **WHEN** an edition has no `announced_at`, or it is still in the future
- **THEN** the edition is a draft, and only organizers can see it

### Requirement: Results are published deliberately
The system SHALL move an edition to the results phase only when an organizer publishes results, never automatically when a deadline passes.

#### Scenario: Voting closes
- **WHEN** an edition's `voting_close_at` passes
- **THEN** the edition is in tallying, and the results stay private until an organizer clicks Publish

### Requirement: Deadlines run in order
The system SHALL reject a set of deadlines in which a later step is earlier than an earlier one. The steps in order are: announcement, submissions open, submissions close, voting opens, voting closes. Unset dates are skipped.

#### Scenario: Voting opens before submissions close
- **WHEN** an organizer saves dates where voting opens before submissions close
- **THEN** the dates are not saved, and the organizer sees "Voting opens can't be earlier than submissions close."

### Requirement: Deadline changes are logged
The system SHALL let organizers change deadlines and SHALL record every change in the audit log with its before and after values.

#### Scenario: Organizer extends submissions
- **WHEN** an organizer moves `submissions_close_at` later
- **THEN** the new date takes effect, and the audit log records who changed it, when, and the old and new values

### Requirement: Public timeline
The system SHALL show each public edition's timeline with every phase and its date, and a countdown to the next deadline.

#### Scenario: Announced edition
- **WHEN** a visitor opens an announced edition
- **THEN** they see the theme, the rules, the timeline and a countdown to submissions opening

### Requirement: Dates are real dates and times
The system SHALL accept a date that organizers enter, meaning a deadline or an archive edition's original results date, only in the form the date picker sends: year, month, day, hours and minutes, optionally with seconds. The date SHALL exist on the calendar and is read as UTC. An empty field means unset. Any other value SHALL be rejected with an error, and nothing on the form SHALL be saved.

#### Scenario: Date from the date picker
- **WHEN** an organizer saves `2026-12-01T18:00` as the submissions close date
- **THEN** submissions close at 18:00 UTC on 1 December 2026

#### Scenario: Time with seconds
- **WHEN** the schedule form sends `2026-12-01T18:00:30`
- **THEN** the deadline is 18:00:30 UTC on 1 December 2026

#### Scenario: Empty field
- **WHEN** an organizer saves the schedule with the voting closes field empty
- **THEN** that deadline is unset

#### Scenario: Free text instead of a date
- **WHEN** the schedule form sends `tomorrow` for the submissions close date
- **THEN** nothing is saved, and the organizer sees "Pick a real date and time for submissions close."

#### Scenario: A date that doesn't exist
- **WHEN** the schedule form sends `2026-02-30T18:00` for the voting opens date
- **THEN** nothing is saved, rather than rolling over to 2 March, and the organizer sees "Pick a real date and time for voting opens."

#### Scenario: Malformed original results date
- **WHEN** an organizer publishes an archive edition with an original results date that isn't a real date and time
- **THEN** the edition isn't published, and they see "Pick a real date and time for the original results date, or leave it empty."
