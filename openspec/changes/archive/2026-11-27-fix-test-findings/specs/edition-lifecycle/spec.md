# Spec Delta

## ADDED Requirements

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
