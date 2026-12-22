// ============================================================
// A player's record in the Ear Lab, for the bench's and the report's tests
// ============================================================
//
// Written through the store's own writers, as if each run had happened some
// days before one fixed noon, so that a screen shows what it would show a
// player with that record. The caller holds the clock
// (`vi.useFakeTimers()`, then `vi.setSystemTime(NOW)`) and empties the store
// between its tests (`resetEarLabStore`).

import { vi } from 'vitest'
import { CONTOUR_BANK, LEAP_BANK, STACK_BANK } from '@/lib/ear/banks'
import { homeItemId } from '@/lib/ear/item-bank'
import type { ReadingSource } from '@/stores/ear-lab-store'
import { completeCalibrationRun, earPlayerRating, recordIdentificationAnswer, recordThresholdReading, } from '@/stores/ear-lab-store'

export const DAY = 24 * 60 * 60 * 1000

/** The noon every record here is written against: a Tuesday in November. */
export const NOW = Date.UTC(2026, 10, 3, 12)

/** Write as if it happened `days` days before NOW. */
export function daysAgo(days: number, write: () => void): void {
  vi.setSystemTime(NOW - days * DAY)
  write()
  vi.setSystemTime(NOW)
}

/** One reading of a staircase drill, from practice unless it is said. */
export function reading(
  drillId: string,
  value: number,
  source: ReadingSource = 'practice',
): void {
  recordThresholdReading({
    drillId,
    value,
    spread: 1,
    tracks: source === 'calibration' ? 3 : 1,
    source,
  })
}

/** A sealed calibration that read Hairline at `value` cents. */
export function seal(value: number): void {
  completeCalibrationRun([{ drillId: 'hairline', value, spread: 1 }])
}

/** One answer of a drill with a rating: `answered` where `expected` was
 *  played, both by the ids a mix-up is kept under. */
export function answer(
  drillId: string,
  itemId: string,
  expected: string,
  answered: string,
): void {
  recordIdentificationAnswer({
    drillId,
    itemId,
    itemDifficulty: earPlayerRating(drillId),
    correct: expected === answered,
    guessRate: 1 / 7,
    expected,
    answered,
  })
}

/** Home: the degree played, and the one answered. */
export function home(played: number, said: number): void {
  answer('home', homeItemId(played), `deg-${played}`, `deg-${said}`)
}

/** Leap and Stack: an item played, by its id, and the one answered. */
export function bankMix(
  drillId: 'leap' | 'stack',
  played: string,
  said: string,
): void {
  const bank = drillId === 'leap' ? LEAP_BANK : STACK_BANK
  if (![played, said].every((id) => bank.some((item) => item.itemId === id))) {
    throw new Error(`${drillId} has no ${played} or no ${said}`)
  }
  answer(drillId, played, played, said)
}

/** Contour: which way it went, and which way was answered. */
export function contour(
  went: 'up' | 'down' | 'same',
  said: 'up' | 'down' | 'same',
): void {
  answer('contour', CONTOUR_BANK[0].itemId, went, said)
}

/** `count` right answers of a rated drill, so that its rating has settled or
 *  is still settling. */
export function rated(drillId: string, count: number): void {
  for (let i = 0; i < count; i += 1) {
    answer(drillId, `${drillId}:one`, 'one', 'one')
  }
}
