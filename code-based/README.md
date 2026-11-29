# Smart Campus room availability checker

A single-room availability checker for a fictional campus. Enter a start and
end time to see whether the room is available, based on fixed booking rules.

## Booking rules

- Times are 24-hour `HH:MM`. `24:00` is allowed as an end time.
- Start must be before end.
- Start must not be in the past (relative to a fixed current time).
- A booking may not be longer than 120 minutes.
- A blocked room is always unavailable.
- The slot must not overlap any existing booking.

## Scripts

- `npm ci` — install dependencies
- `npm test` — run the test suite
- `npm run typecheck` — type-check the project
- `npm run build` — build for production
- `npm run lint` — lint the project
