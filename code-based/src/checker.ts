import {
  findConflict,
  FIXED_NOW,
  formatTime,
  ROOM_A101,
  type Room,
} from './availability'
import { validateRequest, type SlotRequest, type ValidationCode } from './validation'

export type ReasonCode = ValidationCode | 'ROOM_BLOCKED' | 'OVERLAP' | 'AVAILABLE'

export interface CheckInput extends SlotRequest {
  blocked: boolean
}

export interface CheckResult {
  available: boolean
  reasonCode: ReasonCode
  message: string
}

export function checkSlot(
  input: CheckInput,
  room: Readonly<Room> = ROOM_A101,
  now: number = FIXED_NOW,
): CheckResult {
  const validation = validateRequest(input, now)
  if (!validation.ok) {
    return { available: false, reasonCode: validation.code, message: validation.message }
  }

  if (input.blocked) {
    return { available: false, reasonCode: 'ROOM_BLOCKED', message: `${room.name} is blocked.` }
  }

  const { range } = validation
  const conflict = findConflict(room.bookings, range)
  if (conflict) {
    return {
      available: false,
      reasonCode: 'OVERLAP',
      message: `Overlaps an existing booking from ${formatTime(conflict.start)} to ${formatTime(conflict.end)}.`,
    }
  }

  return {
    available: true,
    reasonCode: 'AVAILABLE',
    message: `${room.name} is available from ${formatTime(range.start)} to ${formatTime(range.end)}.`,
  }
}

export function isValidationError(code: ReasonCode): code is ValidationCode {
  return (
    code === 'INVALID_START' ||
    code === 'PAST_START' ||
    code === 'INVALID_DURATION' ||
    code === 'ENDS_AFTER_MIDNIGHT'
  )
}
