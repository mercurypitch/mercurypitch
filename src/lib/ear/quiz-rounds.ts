// ============================================================
// The Ear Quiz's three rounds: what each asks, and how many times
// ============================================================
//
// The sizes open easy (a semitone, an eighth of a second, four notes) and
// close in on the player. The first two rounds are read by quick-read.ts;
// where people's thresholds are expected to sit comes from the pitch study
// and the Ear Lab's scales in docs/plans/ear-quiz.md § 3.

import type { QuickReadConfig } from './quick-read'

export type RoundId = 'tones' | 'clicks' | 'tune'

export const ROUNDS: readonly RoundId[] = ['tones', 'clicks', 'tune']

/** Questions in each round. */
export const QUESTIONS: Readonly<Record<RoundId, number>> = {
  tones: 12,
  clicks: 8,
  tune: 6,
}

export const ALL_QUESTIONS = QUESTIONS.tones + QUESTIONS.clicks + QUESTIONS.tune

/** Two tones, in cents apart: which is higher? */
export const TONES: QuickReadConfig = {
  start: 100,
  min: 1,
  max: 200,
  guess: 1 / 2,
  aim: 0.8,
  slope: 1.3,
  middle: 12,
  spread: 1.8,
}

/** Six clicks, one of the last four off the beat by milliseconds: which? */
export const CLICKS: QuickReadConfig = {
  start: 120,
  min: 4,
  max: 200,
  guess: 1 / 4,
  aim: 0.75,
  slope: 1.5,
  middle: 25,
  spread: 1.5,
}

/** A tune twice, in notes: which one moved? A note longer after a catch, a
 *  note shorter after a miss. */
export const TUNE = { start: 4, min: 3, max: 9 } as const
