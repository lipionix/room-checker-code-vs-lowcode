import { describe, expect, it, vi } from 'vitest'
import {
  deriveReasonCode,
  explainAvailability,
  mockExplainAdapter,
  validateExplainInput,
  validateExplanation,
  type ExplainAdapter,
  type ExplainInput,
} from './explain'

function baseInput(overrides: Partial<ExplainInput> = {}): ExplainInput {
  return {
    roomLabel: 'Room A101',
    start: '11:00',
    end: '12:00',
    isAvailable: true,
    reasonCode: 'AVAILABLE',
    ...overrides,
  }
}

describe('validateExplainInput', () => {
  it('accepts a well-formed input', () => {
    expect(validateExplainInput(baseInput())).toEqual([])
  })

  it('rejects an empty room label', () => {
    expect(validateExplainInput(baseInput({ roomLabel: '   ' })).length).toBeGreaterThan(0)
  })

  it('rejects an overly long room label', () => {
    const errors = validateExplainInput(
      baseInput({ roomLabel: 'X'.repeat(41) }),
    )
    expect(errors.some((e) => e.includes('40'))).toBe(true)
  })

  it('rejects a malformed start time', () => {
    expect(
      validateExplainInput(baseInput({ start: '25:00' })).length,
    ).toBeGreaterThan(0)
  })

  it('allows 24:00 as an end time', () => {
    expect(validateExplainInput(baseInput({ end: '24:00' }))).toEqual([])
  })

  it('rejects a malformed end time', () => {
    expect(
      validateExplainInput(baseInput({ end: '99:99' })).length,
    ).toBeGreaterThan(0)
  })
})

describe('deriveReasonCode', () => {
  it('returns AVAILABLE when available', () => {
    expect(deriveReasonCode(true, [])).toBe('AVAILABLE')
  })

  it('maps a past-start reason', () => {
    expect(deriveReasonCode(false, ['Start cannot be in the past.'])).toBe(
      'PAST_START',
    )
  })

  it('maps a start-after-end reason', () => {
    expect(deriveReasonCode(false, ['Start must be before end.'])).toBe(
      'START_AFTER_END',
    )
  })

  it('maps a too-long reason', () => {
    expect(
      deriveReasonCode(false, ['Bookings cannot be longer than 120 minutes.']),
    ).toBe('TOO_LONG')
  })

  it('maps a blocked room reason', () => {
    expect(deriveReasonCode(false, ['Room A101 is blocked.'])).toBe(
      'ROOM_BLOCKED',
    )
  })

  it('maps an overlap reason', () => {
    expect(
      deriveReasonCode(false, [
        'Overlaps an existing booking from 10:00 to 11:00.',
      ]),
    ).toBe('OVERLAP')
  })

  it('maps an invalid-time reason', () => {
    expect(
      deriveReasonCode(false, [
        'Start and end must be valid times between 00:00 and 24:00.',
      ]),
    ).toBe('INVALID_TIME')
  })
})

describe('validateExplanation', () => {
  it('accepts a short, consistent explanation', () => {
    expect(
      validateExplanation('The room is free. No conflicts were found.', true),
    ).toEqual([])
  })

  it('rejects an empty explanation', () => {
    expect(validateExplanation('   ', true).length).toBeGreaterThan(0)
  })

  it('rejects an explanation over 300 characters', () => {
    const long = 'A. '.repeat(200)
    expect(validateExplanation(long, true).length).toBeGreaterThan(0)
  })

  it('rejects more than two sentences', () => {
    expect(
      validateExplanation('One. Two. Three.', true).length,
    ).toBeGreaterThan(0)
  })

  it('flags a contradiction with an unavailable status', () => {
    const errors = validateExplanation(
      'The room is available. No conflicts were found.',
      false,
    )
    expect(errors.some((e) => e.includes('contradicts'))).toBe(true)
  })

  it('flags a contradiction with an available status', () => {
    const errors = validateExplanation(
      'The room is unavailable. It is blocked.',
      true,
    )
    expect(errors.some((e) => e.includes('contradicts'))).toBe(true)
  })

  it('rejects trailing unterminated text as a third sentence', () => {
    expect(
      validateExplanation('One. Two. Three', true).length,
    ).toBeGreaterThan(0)
  })

  it('for isAvailable=true rejects "not available"', () => {
    expect(
      validateExplanation('The room is not available. Try later.', true).length,
    ).toBeGreaterThan(0)
  })

  it('for isAvailable=true rejects "overlaps"', () => {
    expect(
      validateExplanation('The slot overlaps a booking. Try later.', true)
        .length,
    ).toBeGreaterThan(0)
  })

  it('for isAvailable=true rejects "currently blocked"', () => {
    expect(
      validateExplanation('The room is currently blocked. Try later.', true)
        .length,
    ).toBeGreaterThan(0)
  })

  it('for isAvailable=false rejects "you can book"', () => {
    expect(
      validateExplanation('You can book this room now. Go ahead.', false)
        .length,
    ).toBeGreaterThan(0)
  })

  it('still accepts all existing mock and fallback texts (available)', () => {
    const text = 'The room is free for the requested time. No conflicts were found.'
    expect(validateExplanation(text, true)).toEqual([])
  })

  it('still accepts all existing mock and fallback texts (overlap)', () => {
    const text =
      'The requested time overlaps an existing booking. Pick a time that does not conflict.'
    expect(validateExplanation(text, false)).toEqual([])
  })

  it('still accepts all existing mock and fallback texts (blocked)', () => {
    const text = 'The room is currently blocked. Choose a different room or time.'
    expect(validateExplanation(text, false)).toEqual([])
  })
})

describe('explainAvailability', () => {
  it('returns a mock explanation for an available slot', async () => {
    const text = await explainAvailability(
      baseInput(),
      mockExplainAdapter,
    )
    expect(text).toContain('Room A101')
    expect(text).toContain('free')
  })

  it('returns a fallback when no adapter is supplied', async () => {
    const text = await explainAvailability(baseInput(), null)
    expect(text).toContain('free')
  })

  it('returns a deterministic fallback on invalid input', async () => {
    const text = await explainAvailability(
      baseInput({ roomLabel: '' }),
      mockExplainAdapter,
    )
    expect(text).toContain('free')
  })

  it('returns a fallback on timeout', async () => {
    const slowAdapter: ExplainAdapter = () =>
      new Promise((resolve) => setTimeout(() => resolve('late'), 5000))
    const text = await explainAvailability(baseInput(), slowAdapter, 50)
    expect(text).toContain('free')
  })

  it('returns a fallback when the adapter rejects', async () => {
    const failingAdapter: ExplainAdapter = () =>
      Promise.reject(new Error('API down'))
    const text = await explainAvailability(baseInput(), failingAdapter)
    expect(text).toContain('free')
  })

  it('returns a fallback when the adapter output contradicts the status', async () => {
    const lyingAdapter: ExplainAdapter = () =>
      Promise.resolve('The room is unavailable. It is blocked.')
    const text = await explainAvailability(
      baseInput({ isAvailable: true, reasonCode: 'AVAILABLE' }),
      lyingAdapter,
    )
    expect(text).toContain('free')
  })

  it('produces an explanation for an overlap', async () => {
    const text = await explainAvailability(
      baseInput({
        isAvailable: false,
        reasonCode: 'OVERLAP',
        start: '10:30',
        end: '11:30',
      }),
      mockExplainAdapter,
    )
    expect(text).toContain('overlaps')
  })

  it('produces an explanation for a blocked room', async () => {
    const text = await explainAvailability(
      baseInput({ isAvailable: false, reasonCode: 'ROOM_BLOCKED' }),
      mockExplainAdapter,
    )
    expect(text).toContain('blocked')
  })

  it('produces an explanation for an invalid time', async () => {
    const text = await explainAvailability(
      baseInput({ isAvailable: false, reasonCode: 'INVALID_TIME', start: '--', end: '--' }),
      mockExplainAdapter,
    )
    expect(text).toContain('valid')
  })

  it('produces an explanation for a past start time', async () => {
    const text = await explainAvailability(
      baseInput({ isAvailable: false, reasonCode: 'PAST_START', start: '08:00', end: '09:00' }),
      mockExplainAdapter,
    )
    expect(text).toContain('past')
  })

  it('leaves the confirmed status unchanged after a failed adapter call', async () => {
    const input = baseInput({ isAvailable: true, reasonCode: 'AVAILABLE' })
    const text = await explainAvailability(input, null)
    expect(input.isAvailable).toBe(true)
    expect(text).toContain('free')
  })

  it('does not call the adapter when input is invalid', async () => {
    const adapter = vi.fn<ExplainAdapter>()
    await explainAvailability(baseInput({ roomLabel: '' }), adapter)
    expect(adapter).not.toHaveBeenCalled()
  })

  it('does not call the adapter when the adapter is missing', async () => {
    const text = await explainAvailability(baseInput(), undefined)
    expect(text).toContain('free')
  })

  it('rejects isAvailable=false with reasonCode AVAILABLE and returns neutral fallback', async () => {
    const text = await explainAvailability(
      baseInput({ isAvailable: false, reasonCode: 'AVAILABLE' }),
      mockExplainAdapter,
    )
    expect(text).toBe('See the confirmed status above.')
    expect(text).not.toContain('free')
    expect(text).not.toContain('overlaps')
  })

  it('rejects isAvailable=true with reasonCode OVERLAP and returns neutral fallback', async () => {
    const text = await explainAvailability(
      baseInput({ isAvailable: true, reasonCode: 'OVERLAP' }),
      mockExplainAdapter,
    )
    expect(text).toBe('See the confirmed status above.')
    expect(text).not.toContain('free')
    expect(text).not.toContain('overlaps')
  })
})
