import { formatTime, parseTime, type TimeRange } from './availability'

export const MAX_DURATION_MINUTES = 120
const END_OF_DAY = 1440
const WHOLE_NUMBER = /^\d+$/

export type ValidationCode =
  | 'INVALID_START'
  | 'PAST_START'
  | 'INVALID_DURATION'
  | 'ENDS_AFTER_MIDNIGHT'

export type ValidationResult =
  | { ok: true; range: TimeRange }
  | { ok: false; code: ValidationCode; message: string }

export interface SlotRequest {
  startTime: string
  durationMinutes: string
}

export function validateRequest(
  { startTime, durationMinutes }: SlotRequest,
  now: number,
): ValidationResult {
  const start = parseTime(startTime.trim())
  if (Number.isNaN(start) || start === END_OF_DAY) {
    return fail('INVALID_START', 'Enter the start time as HH:MM (24-hour).')
  }
  if (start < now) {
    return fail(
      'PAST_START',
      `Start time cannot be before the current time (${formatTime(now)}).`,
    )
  }

  const duration = durationMinutes.trim()
  const minutes = Number(duration)
  if (!WHOLE_NUMBER.test(duration) || minutes < 1 || minutes > MAX_DURATION_MINUTES) {
    return fail(
      'INVALID_DURATION',
      `Duration must be a whole number from 1 to ${MAX_DURATION_MINUTES} minutes.`,
    )
  }
  if (start + minutes > END_OF_DAY) {
    return fail('ENDS_AFTER_MIDNIGHT', 'The booking must end by 24:00.')
  }

  return { ok: true, range: { start, end: start + minutes } }
}

function fail(code: ValidationCode, message: string): ValidationResult {
  return { ok: false, code, message }
}
