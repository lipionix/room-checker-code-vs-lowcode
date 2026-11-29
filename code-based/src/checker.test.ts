import { describe, expect, it } from 'vitest'
import { ROOM_A101 } from './availability'
import { checkSlot } from './checker'

const open = { blocked: false }

describe('shared test cases T1-T8', () => {
  it('T1: valid free interval is available', () => {
    expect(checkSlot({ startTime: '12:00', durationMinutes: '60', ...open })).toEqual({
      available: true,
      reasonCode: 'AVAILABLE',
      message: 'Room A101 is available from 12:00 to 13:00.',
    })
  })

  it('T2: overlap with an existing booking is unavailable', () => {
    expect(checkSlot({ startTime: '10:30', durationMinutes: '60', ...open })).toEqual({
      available: false,
      reasonCode: 'OVERLAP',
      message: 'Overlaps an existing booking from 10:00 to 11:00.',
    })
  })

  it('T3: blocked room is unavailable', () => {
    expect(checkSlot({ startTime: '12:00', durationMinutes: '60', blocked: true })).toEqual({
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      message: 'Room A101 is blocked.',
    })
  })

  it('T4: duration 0 is a validation error', () => {
    expect(checkSlot({ startTime: '12:00', durationMinutes: '0', ...open })).toMatchObject({
      available: false,
      reasonCode: 'INVALID_DURATION',
    })
  })

  it('T5: duration 121 is a validation error', () => {
    expect(checkSlot({ startTime: '12:00', durationMinutes: '121', ...open })).toMatchObject({
      available: false,
      reasonCode: 'INVALID_DURATION',
    })
  })

  it('T6: past start time is a validation error', () => {
    expect(checkSlot({ startTime: '08:00', durationMinutes: '30', ...open })).toEqual({
      available: false,
      reasonCode: 'PAST_START',
      message: 'Start time cannot be before the current time (09:00).',
    })
  })

  it('T7: adjacent non-overlapping interval is available', () => {
    expect(checkSlot({ startTime: '11:00', durationMinutes: '30', ...open })).toMatchObject({
      available: true,
      reasonCode: 'AVAILABLE',
    })
  })

  it('T8: booking data is unchanged after checks', () => {
    const before = JSON.stringify(ROOM_A101)
    for (const input of [
      { startTime: '12:00', durationMinutes: '60', ...open },
      { startTime: '10:30', durationMinutes: '60', ...open },
      { startTime: '12:00', durationMinutes: '60', blocked: true },
      { startTime: '12:00', durationMinutes: '0', ...open },
      { startTime: '12:00', durationMinutes: '121', ...open },
      { startTime: '08:00', durationMinutes: '30', ...open },
      { startTime: '11:00', durationMinutes: '30', ...open },
    ]) {
      checkSlot(input)
    }
    expect(JSON.stringify(ROOM_A101)).toBe(before)
    expect(ROOM_A101.bookings).toEqual([{ start: 600, end: 660 }])
  })
})
