import { describe, expect, it } from 'vitest'
import { checkAvailability, FIXED_NOW, ROOM_A101 } from './availability'

describe('checkAvailability', () => {
  it('accepts a free slot that touches an existing booking', () => {
    expect(checkAvailability(ROOM_A101, { start: 660, end: 720 }, FIXED_NOW)).toEqual({
      verdict: 'Available',
      reasons: [],
    })
  })

  it('rejects a blocked room', () => {
    const blockedRoom = { ...ROOM_A101, blocked: true }
    expect(checkAvailability(blockedRoom, { start: 660, end: 720 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Room A101 is blocked.'],
    })
  })

  it('rejects a slot that overlaps an existing booking', () => {
    const result = checkAvailability(ROOM_A101, { start: 630, end: 690 }, FIXED_NOW)
    expect(result.verdict).toBe('Unavailable')
    expect(result.reasons).toEqual([
      'Overlaps an existing booking from 10:00 to 11:00.',
    ])
  })

  it('allows a 120-minute booking and rejects 121 minutes', () => {
    expect(checkAvailability(ROOM_A101, { start: 660, end: 780 }, FIXED_NOW).verdict).toBe(
      'Available',
    )
    expect(checkAvailability(ROOM_A101, { start: 660, end: 781 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Bookings cannot be longer than 120 minutes.'],
    })
  })
})
