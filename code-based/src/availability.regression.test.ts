import { describe, expect, it } from 'vitest'
import { checkAvailability, FIXED_NOW, ROOM_A101, type Room } from './availability'

describe('availability regression', () => {
  it('rejects a start time before the current time', () => {
    expect(checkAvailability(ROOM_A101, { start: 480, end: 540 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Start cannot be in the past.'],
    })
  })

  it('rejects an interval whose end is before its start', () => {
    expect(checkAvailability(ROOM_A101, { start: 720, end: 660 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Start must be before end.'],
    })
  })

  it('rejects a 121-minute booking that is otherwise free', () => {
    expect(checkAvailability(ROOM_A101, { start: 800, end: 921 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Bookings cannot be longer than 120 minutes.'],
    })
  })

  it('reports a blocked room alongside an overlap', () => {
    const blockedRoom: Room = { ...ROOM_A101, blocked: true }
    expect(checkAvailability(blockedRoom, { start: 610, end: 650 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: [
        'Room A101 is blocked.',
        'Overlaps an existing booking from 10:00 to 11:00.',
      ],
    })
  })

  it('rejects a slot fully contained within an existing booking', () => {
    expect(checkAvailability(ROOM_A101, { start: 610, end: 650 }, FIXED_NOW)).toEqual({
      verdict: 'Unavailable',
      reasons: ['Overlaps an existing booking from 10:00 to 11:00.'],
    })
  })

  it('accepts a slot that ends exactly when a booking starts', () => {
    expect(checkAvailability(ROOM_A101, { start: 540, end: 600 }, FIXED_NOW)).toEqual({
      verdict: 'Available',
      reasons: [],
    })
  })

  it('keeps the room fixture unchanged after checks run', () => {
    checkAvailability(ROOM_A101, { start: 610, end: 650 }, FIXED_NOW)
    checkAvailability(ROOM_A101, { start: 660, end: 720 }, FIXED_NOW)

    expect(ROOM_A101).toEqual({
      id: 'A101',
      name: 'Room A101',
      blocked: false,
      bookings: [{ start: 600, end: 660 }],
    })
    expect(Object.isFrozen(ROOM_A101)).toBe(true)
    expect(Object.isFrozen(ROOM_A101.bookings)).toBe(true)
  })
})
