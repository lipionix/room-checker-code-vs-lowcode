import { useState, type FormEvent } from 'react'
import './App.css'
import {
  checkAvailability,
  FIXED_NOW,
  formatTime,
  parseTime,
  ROOM_A101,
  type AvailabilityResult,
} from './availability'

function App() {
  const [startInput, setStartInput] = useState('11:00')
  const [endInput, setEndInput] = useState('12:00')
  const [result, setResult] = useState<AvailabilityResult | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(
      checkAvailability(
        ROOM_A101,
        { start: parseTime(startInput), end: parseTime(endInput) },
        FIXED_NOW,
      ),
    )
  }

  return (
    <main className="page">
      <section className="panel" aria-labelledby="room-title">
        <h1 id="room-title">Room availability</h1>
        <p className="muted">{ROOM_A101.name}</p>

        <dl className="facts">
          <div>
            <dt>Current time</dt>
            <dd>{formatTime(FIXED_NOW)}</dd>
          </div>
          <div>
            <dt>Room status</dt>
            <dd>{ROOM_A101.blocked ? 'Blocked' : 'Open'}</dd>
          </div>
        </dl>

        <section className="section" aria-labelledby="bookings-title">
          <h2 id="bookings-title">Existing bookings</h2>
          {ROOM_A101.bookings.length === 0 ? (
            <p className="muted">No bookings.</p>
          ) : (
            <ul className="bookings">
              {ROOM_A101.bookings.map((booking) => (
                <li key={`${booking.start}-${booking.end}`}>
                  {formatTime(booking.start)} to {formatTime(booking.end)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <form className="section" onSubmit={handleSubmit}>
          <h2>Check a time</h2>
          <div className="form-grid">
            <div>
              <label htmlFor="start-time">Start</label>
              <input
                id="start-time"
                name="start"
                type="text"
                inputMode="numeric"
                placeholder="HH:MM"
                maxLength={5}
                autoComplete="off"
                aria-describedby="time-hint"
                value={startInput}
                onChange={(event) => {
                  setStartInput(event.target.value)
                  setResult(null)
                              }}
              />
            </div>
            <div>
              <label htmlFor="end-time">End</label>
              <input
                id="end-time"
                name="end"
                type="text"
                inputMode="numeric"
                placeholder="HH:MM"
                maxLength={5}
                autoComplete="off"
                aria-describedby="time-hint"
                value={endInput}
                onChange={(event) => {
                  setEndInput(event.target.value)
                  setResult(null)
                              }}
              />
            </div>
          </div>
          <p id="time-hint" className="hint">
            Use 24-hour HH:MM. 24:00 is allowed as an end time.
          </p>
          <button type="submit" className="primary">
            Check availability
          </button>
        </form>

        <div className="result-region" role="status" aria-live="polite">
          {result && (
            <div
              className={`result ${result.verdict === 'Available' ? 'result-available' : 'result-unavailable'}`}
            >
              <p className="result-title">{result.verdict}</p>
              {result.reasons.length > 0 && (
                <ul>
                  {result.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default App
