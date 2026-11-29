# Shared requirements: Smart Campus Room Availability Checker

Both solutions (code-based and low-code) implement this sheet without changes.

## User story

As a student, I want to choose a future start time and a duration for Room A101,
so that I can see whether the room is available and why.

## Fixed fictional data

| Item | Value |
|---|---|
| Room | Room A101 (fictional) |
| Current time | 09:00 (fixed, so tests are repeatable) |
| Existing bookings | 10:00–11:00 |
| Default room status | Open |

The data is read-only. No real people, login, payment or database.

## Inputs

| Input | Type | Rule |
|---|---|---|
| Start time | text `HH:MM`, 24-hour | required; not before the current time |
| Duration | whole minutes | 1–120 |
| Blocked flag | Open / Blocked | Blocked makes the room unavailable |
| Bookings | list of `start–end` intervals | fixed data above |

## Outputs

| Output | Type | Example |
|---|---|---|
| Availability | boolean | `false` |
| Reason code | text | `OVERLAP` |
| Visible message | text | `Overlaps an existing booking from 10:00 to 11:00.` |

Checks run in this order; the first failing check sets the reason code.

| Order | Reason code | Availability | Visible message |
|---|---|---|---|
| 1 | `INVALID_START` | false | Enter the start time as HH:MM (24-hour). |
| 2 | `PAST_START` | false | Start time cannot be before the current time (09:00). |
| 3 | `INVALID_DURATION` | false | Duration must be a whole number from 1 to 120 minutes. |
| 4 | `ENDS_AFTER_MIDNIGHT` | false | The booking must end by 24:00. |
| 5 | `ROOM_BLOCKED` | false | Room A101 is blocked. |
| 6 | `OVERLAP` | false | Overlaps an existing booking from 10:00 to 11:00. |
| 7 | `AVAILABLE` | true | Room A101 is available from 12:00 to 13:00. |

Codes 1–4 are validation errors and are shown as "Invalid input".
Two intervals overlap when `start < bookingEnd` and `bookingStart < end`,
so an interval that ends or starts exactly at a booking boundary does not overlap.

## Acceptance criteria

- AC1: Start time must be in the future (not before the current time, 09:00).
- AC2: Duration must be greater than zero and at most 120 minutes.
- AC3: Overlapping bookings are unavailable.
- AC4: Blocked room is unavailable.
- AC5: Display a clear decision without changing existing bookings.
- AC6: Invalid input receives understandable feedback.

## Common test inputs

| ID | Start | Duration | Status | Expected availability | Expected reason code | AC |
|---|---|---|---|---|---|---|
| T1 | 12:00 | 60 | Open | true | `AVAILABLE` | AC5 |
| T2 | 10:30 | 60 | Open | false | `OVERLAP` | AC3 |
| T3 | 12:00 | 60 | Blocked | false | `ROOM_BLOCKED` | AC4 |
| T4 | 12:00 | 0 | Open | false | `INVALID_DURATION` | AC2, AC6 |
| T5 | 12:00 | 121 | Open | false | `INVALID_DURATION` | AC2, AC6 |
| T6 | 08:00 | 30 | Open | false | `PAST_START` | AC1, AC6 |
| T7 | 11:00 | 30 | Open | true | `AVAILABLE` | AC3 |
| T8 | run T1–T7 | | | bookings still `10:00–11:00` | | AC5 |
