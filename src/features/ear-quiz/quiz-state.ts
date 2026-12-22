// ============================================================
// The Ear Quiz so far: what each round has heard, and what it asks next
// ============================================================
//
// The tones and the clicks are read by quick-read.ts. The tune is a plain
// ladder, a note longer after a catch and shorter after a miss, and its
// reading is the longest tune caught.
//
// Pure: an answer makes a new state.

import type { QuickReadState } from '@/lib/ear/quick-read'
import { answerQuickRead, quickReading, startQuickRead, } from '@/lib/ear/quick-read'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { CLICKS, ROUNDS, TONES, TUNE } from '@/lib/ear/quiz-rounds'
import type { EarReadings } from './quiz-ear'
import { NO_TUNE, roundReading } from './quiz-ear'

export interface QuizState {
  readonly tones: QuickReadState
  readonly clicks: QuickReadState
  /** Notes in the next tune, and in the longest one caught. */
  readonly tune: { readonly notes: number; readonly longest: number }
  /** Every answer so far, right or not, in order. */
  readonly marks: Readonly<Record<RoundId, readonly boolean[]>>
}

export function startQuiz(): QuizState {
  return {
    tones: startQuickRead(TONES),
    clicks: startQuickRead(CLICKS),
    tune: { notes: TUNE.start, longest: NO_TUNE },
    marks: { tones: [], clicks: [], tune: [] },
  }
}

/** What the round asks next: cents, milliseconds or notes. */
export function nextSize(quiz: QuizState, round: RoundId): number {
  return round === 'tune' ? quiz.tune.notes : quiz[round].level
}

export function answerQuiz(
  quiz: QuizState,
  round: RoundId,
  right: boolean,
): QuizState {
  const marks = { ...quiz.marks, [round]: [...quiz.marks[round], right] }
  if (round !== 'tune') {
    return { ...quiz, [round]: answerQuickRead(quiz[round], right), marks }
  }
  const { notes, longest } = quiz.tune
  return {
    ...quiz,
    tune: {
      notes: Math.min(TUNE.max, Math.max(TUNE.min, notes + (right ? 1 : -1))),
      longest: right ? Math.max(longest, notes) : longest,
    },
    marks,
  }
}

/** The ear as heard so far, rounded as it is shown and shared. */
export function quizEar(quiz: QuizState): EarReadings {
  return {
    cents: roundReading(quickReading(quiz.tones).value),
    ms: roundReading(quickReading(quiz.clicks).value),
    notes: quiz.tune.longest,
  }
}

/** The band a reading stands in, rounded as it is. A tune is a count and
 *  has none. */
export function bandOf(
  quiz: QuizState,
  round: RoundId,
): { low: number; high: number } | null {
  if (round === 'tune') return null
  const { low, high } = quickReading(quiz[round])
  return { low: roundReading(low), high: roundReading(high) }
}

/** Right answers in a row, up to the last one given. */
export function streakOf(quiz: QuizState, round: RoundId): number {
  const marks = quiz.marks[round]
  return marks.length - 1 - marks.lastIndexOf(false)
}

/** Wrong answers so far, in the whole quiz. */
export function missesOf(quiz: QuizState): number {
  return ROUNDS.flatMap((round) => quiz.marks[round]).filter((ok) => !ok).length
}
