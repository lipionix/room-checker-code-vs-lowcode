import { useState, type FormEvent } from 'react'
import './App.css'
import { FIXED_NOW, formatTime, ROOM_A101 } from './availability'
import { checkSlot, isValidationError, type CheckResult } from './checker'
import { MAX_DURATION_MINUTES } from './validation'

const START_ERRORS = new Set(['INVALID_START', 'PAST_START'])
const DURATION_ERRORS = new Set(['INVALID_DURATION', 'ENDS_AFTER_MIDNIGHT'])

function resultTitle(result: CheckResult): string {
  if (isValidationError(result.reasonCode)) return 'Invalid input'
  return result.available ? 'Available' : 'Unavailable'
}

function resultClass(result: CheckResult): string {
  if (isValidationError(result.reasonCode)) return 'result-invalid'
  return result.available ? 'result-available' : 'result-unavailable'
}

function App() {
  const [startTime, setStartTime] = useState('12:00')
  const [durationMinutes, setDurationMinutes] = useState('60')
  const [blocked, setBlocked] = useState(false)
  const [result, setResult] = useState<CheckResult | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(checkSlot({ startTime, durationMinutes, blocked }))
  }

  const startInvalid = result !== null && START_ERRORS.has(result.reasonCode)
  const durationInvalid = result !== null && DURATION_ERRORS.has(result.reasonCode)

  return (
    <main className="page">
      <section className="panel" aria-labelledby="room-title">
        <h1 id="room-title">Room availability</h1>
        <p className="muted">{ROOM_A101.name} · fictional data</p>

        <dl className="facts">
          <div>
            <dt>Current time</dt>
            <dd>{formatTime(FIXED_NOW)}</dd>
          </div>
          <div>
            <dt>Maximum duration</dt>
            <dd>{MAX_DURATION_MINUTES} min</dd>
          </div>
        </dl>

        <section className="section" aria-labelledby="bookings-title">
          <h2 id="bookings-title">Existing bookings</h2>
          <ul className="bookings" data-testid="bookings">
            {ROOM_A101.bookings.map((booking) => (
              <li key={`${booking.start}-${booking.end}`}>
                {formatTime(booking.start)} to {formatTime(booking.end)}
              </li>
            ))}
          </ul>
        </section>

        <form className="section" onSubmit={handleSubmit} noValidate>
          <h2>Check a time</h2>
          <div className="form-grid">
            <div>
              <label htmlFor="start-time">Start time</label>
              <input
                id="start-time"
                type="text"
                inputMode="numeric"
                placeholder="HH:MM"
                maxLength={5}
                autoComplete="off"
                aria-describedby="start-hint"
                aria-invalid={startInvalid}
                value={startTime}
                onChange={(event) => {
                  setStartTime(event.target.value)
                  setResult(null)
                }}
              />
              <p id="start-hint" className="hint">24-hour HH:MM</p>
            </div>
            <div>
              <label htmlFor="duration">Duration (minutes)</label>
              <input
                id="duration"
                type="text"
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                aria-describedby="duration-hint"
                aria-invalid={durationInvalid}
                value={durationMinutes}
                onChange={(event) => {
                  setDurationMinutes(event.target.value)
                  setResult(null)
                }}
              />
              <p id="duration-hint" className="hint">1 to {MAX_DURATION_MINUTES}</p>
            </div>
            <div>
              <label htmlFor="room-status">Room status</label>
              <select
                id="room-status"
                value={blocked ? 'blocked' : 'open'}
                onChange={(event) => {
                  setBlocked(event.target.value === 'blocked')
                  setResult(null)
                }}
              >
                <option value="open">Open</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
          <button type="submit" className="primary">
            Check availability
          </button>
        </form>

        <div className="result-region" role="status" aria-live="polite">
          {result && (
            <div className={`result ${resultClass(result)}`} data-testid="result">
              <p className="result-title">{resultTitle(result)}</p>
              <p className="result-message">{result.message}</p>
              <p className="result-code">Reason code: {result.reasonCode}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default App
