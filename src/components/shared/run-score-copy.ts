// ============================================================
// A finished run's score: which words it takes
// ============================================================
//
// The Piano and Guitar rooms end a run on the same readout, so its grade
// and its line of facts are picked here once. The words are
// run-score.messages.ts.

import type { JSX } from 'solid-js'
import { formatPlain } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { RUN_SCORE } from './run-score.messages'

/** The grade for `percent` of the score, 0 to 100. */
export function runGrade(percent: number): string {
  if (percent >= 90) return RUN_SCORE.grade('perfect')
  if (percent >= 80) return RUN_SCORE.grade('excellent')
  if (percent >= 65) return RUN_SCORE.grade('good')
  if (percent >= 50) return RUN_SCORE.grade('okay')
  return RUN_SCORE.grade('practice')
}

/** The line under the grade: how many notes, and the longest combo. */
export const runFacts = (notes: number, maxCombo: number): JSX.Element =>
  withSlots(RUN_SCORE.facts(notes, slots('n', 'combo')), {
    n: () => formatPlain(notes),
    combo: () => formatPlain(maxCombo),
  })
