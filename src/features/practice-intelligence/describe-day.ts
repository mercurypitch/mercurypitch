// ============================================================
// A day of practice in words: the tip over a square of the calendar
// ============================================================
//
// In a file of its own. What a day held (practice-activity.ts) is read by the
// badges, which pages load long before they draw a calendar, and a page that
// draws none has no use for the words. The calendar has the days from here as
// well, so it knows one file of this feature.

import { formatHundredths } from '@/lib/i18n/format'
import type { DayActivity } from './practice-activity'
import { PRACTICE_ACTIVITY } from './practice-activity.messages'

export { localDayKey, usePracticeActivity } from './practice-activity'

/** Human summary for a calendar cell's tooltip. */
export function describeDay(day: DayActivity | undefined): string {
  if (day === undefined || day.count === 0) return PRACTICE_ACTIVITY.noPractice
  // A kind of run that has no name yet is said as it is stored.
  const kinds = [...day.sources].map((s) => PRACTICE_ACTIVITY.kind(s) || s)
  return PRACTICE_ACTIVITY.day(day.count, {
    kinds: kinds.sort().join(', '),
    percent: formatHundredths(day.bestScore),
  })
}
