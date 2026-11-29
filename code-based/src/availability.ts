export type Verdict = 'Available' | 'Unavailable'

export interface TimeRange {
  start: number
  end: number
}

export type Booking = TimeRange

export interface Room {
  id: string
  name: string
  blocked: boolean
  bookings: readonly Booking[]
}

export interface AvailabilityResult {
  verdict: Verdict
  reasons: string[]
}

const MINUTES_PER_DAY = 1440
const MAX_DURATION_MINUTES = 120
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export const FIXED_NOW = 540

export const ROOM_A101: Readonly<Room> = Object.freeze({
  id: 'A101',
  name: 'Room A101',
  blocked: false,
  bookings: Object.freeze([Object.freeze({ start: 600, end: 660 })]),
})

function isMinuteOfDay(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= MINUTES_PER_DAY
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

export function parseTime(value: string): number {
  if (value === '24:00') return MINUTES_PER_DAY
  const match = TIME_PATTERN.exec(value)
  if (!match) return Number.NaN
  return Number(match[1]) * 60 + Number(match[2])
}

export function findConflict(
  bookings: readonly Booking[],
  { start, end }: TimeRange,
): Booking | undefined {
  return bookings.find((booking) => start < booking.end && booking.start < end)
}

export function checkAvailability(
  room: Room,
  range: TimeRange,
  now: number,
): AvailabilityResult {
  const { start, end } = range

  if (!isMinuteOfDay(start) || !isMinuteOfDay(end)) {
    return {
      verdict: 'Unavailable',
      reasons: ['Start and end must be valid times between 00:00 and 24:00.'],
    }
  }

  const reasons: string[] = []

  if (start >= end) {
    reasons.push('Start must be before end.')
  }
  if (start < now) {
    reasons.push('Start cannot be in the past.')
  }
  if (end - start > MAX_DURATION_MINUTES) {
    reasons.push(`Bookings cannot be longer than ${MAX_DURATION_MINUTES} minutes.`)
  }
  if (room.blocked) {
    reasons.push(`${room.name} is blocked.`)
  }

  const conflict = findConflict(room.bookings, range)
  if (conflict) {
    reasons.push(
      `Overlaps an existing booking from ${formatTime(conflict.start)} to ${formatTime(conflict.end)}.`,
    )
  }

  return {
    verdict: reasons.length === 0 ? 'Available' : 'Unavailable',
    reasons,
  }
}
