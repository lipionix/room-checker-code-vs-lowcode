# Smart Campus room availability checker

Code-based solution of the shared contract in [`../docs/requirements.md`](../docs/requirements.md).
Enter a start time, a duration and the room status to get availability,
a reason code and a message. Data is fictional and read-only.

## Structure

| File | Layer |
|---|---|
| `src/validation.ts` | input validation (start time, duration) |
| `src/availability.ts` | fixed data, overlap calculation and the Practice 11 `checkAvailability` |
| `src/checker.ts` | contract: `checkSlot(input) -> { available, reasonCode, message }` |
| `src/App.tsx`, `src/App.css` | UI display, responsive down to 375 px |
| `src/checker.test.ts` | shared test cases T1–T8 |

## Scripts

- `npm ci` — install dependencies
- `npm test` — run the test suite
- `npm run typecheck` — type-check the project
- `npm run build` — build for production
- `npm run lint` — lint the project
