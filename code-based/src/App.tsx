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
import {
  deriveReasonCode,
  explainAvailability,
  mockExplainAdapter,
  type ExplainInput,
} from './explain'

function App() {
  const [startInput, setStartInput] = useState('11:00')
  const [endInput, setEndInput] = useState('12:00')
  const [result, setResult] = useState<AvailabilityResult | null>(null)
  const [explanation, setExplanation] = useState<string | null>(null)
  const [explaining, setExplaining] = useState(false)

  function resetExplanation() {
    setExplanation(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    resetExplanation()
    setResult(
      checkAvailability(
        ROOM_A101,
        { start: parseTime(startInput), end: parseTime(endInput) },
        FIXED_NOW,
      ),
    )
  }

  async function handleExplain() {
    if (!result) return
    setExplaining(true)
    const input: ExplainInput = {
      roomLabel: ROOM_A101.name,
      start: startInput,
      end: endInput,
      isAvailable: result.verdict === 'Available',
      reasonCode: deriveReasonCode(
        result.verdict === 'Available',
        result.reasons,
      ),
    }
    const text = await explainAvailability(input, mockExplainAdapter)
    setExplanation(text)
    setExplaining(false)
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
                  resetExplanation()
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
                  resetExplanation()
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
              <button
                type="button"
                className="explain-toggle"
                onClick={handleExplain}
                disabled={explaining}
              >
                {explaining ? 'Explaining…' : 'Explain availability'}
              </button>
            </div>
          )}
        </div>

        {explanation && (
          <section className="explain-panel" aria-labelledby="explain-title">
            <h2 id="explain-title">AI-generated explanation (mock)</h2>
            <p className="muted explain-disclaimer">
              The status above is the confirmed decision.
            </p>
            <p className="explain-text">{explanation}</p>
          </section>
        )}
      </section>
    </main>
  )
}

export default App
