// ============================================================
// The line a drill of rounds ends on, under its score
// ============================================================
//
// "Avg Accuracy: 74% · Best Round: 92% · Rounds: 6", from the numbers such a
// drill files with its result.

import type { JSX } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { DRILL_WORDS } from './drill-words.messages'
import type { ExerciseResult } from './types'

export const roundsLine = (result: () => ExerciseResult | null): JSX.Element =>
  withSlots(DRILL_WORDS.rounds(slots('average', 'best', 'rounds')), {
    average: () => result()?.metrics.avgAccuracy,
    best: () => result()?.metrics.bestRound,
    rounds: () => result()?.metrics.roundsCompleted,
  })
