// ============================================================
// The ear a quiz reads: its three numbers, its name, its link, and a match
// ============================================================
//
// The link is what a friend opens, so it says its units: a bare "12-18-6"
// would be read wrongly the day a round changes what it counts. It holds
// three rounded numbers and nothing about who made it.
//
// The name comes from the strongest of the three on the Ear Lab's own
// scales (drills.ts), the one place cents, milliseconds and notes are put
// side by side. The quiz says what is best about the ear it heard. One that
// found all three rounds hard gets a joke and not a compliment: praise beside
// a reading of 90 cents would make every other name worth less.

import { THRESHOLD_DRILLS } from '@/lib/ear/drills'
import { scoreReading } from '@/lib/ear/mercury-index'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { CLICKS, ROUNDS, TONES, TUNE } from '@/lib/ear/quiz-rounds'

export interface EarReadings {
  /** The smallest gap between two tones this ear catches, in cents. */
  cents: number
  /** The smallest slip of a click off the beat, in milliseconds. */
  ms: number
  /** The longest tune it caught a changed note in. NO_TUNE when none. */
  notes: number
}

/** `notes` when no tune was caught: one under the shortest asked. */
export const NO_TUNE = TUNE.min - 1

export type EarName = 'tuner' | 'drummer' | 'mockingbird' | 'bandleader' | 'cat'

/** Under 30 to the whole unit, above to the nearest five: a dozen questions
 *  do not know an ear any closer. */
export function roundReading(value: number): number {
  return value < 30 ? Math.round(value) : Math.round(value / 5) * 5
}

// ── The link ───────────────────────────────────────────────────

const LINK = /^(\d{1,3})c-(\d{1,3})ms-(\d)n$/u

const within = (value: number, min: number, max: number): boolean =>
  value >= min && value <= max

export function earLink(ear: EarReadings): string {
  return `${ear.cents}c-${ear.ms}ms-${ear.notes}n`
}

/** The ear a link carries, or null when it carries none that can be real. */
export function earFromLink(text: string | null): EarReadings | null {
  const found = LINK.exec(text ?? '')
  if (found === null) return null
  const [cents, ms, notes] = found.slice(1).map(Number)
  const real =
    within(cents, TONES.min, TONES.max) &&
    within(ms, CLICKS.min, CLICKS.max) &&
    within(notes, NO_TUNE, TUNE.max)
  return real ? { cents, ms, notes } : null
}

// ── The name ───────────────────────────────────────────────────

/** Each round's reading and the Ear Lab drill whose scale it stands on. */
const DRILL: Readonly<Record<RoundId, string>> = {
  tones: 'hairline',
  clicks: 'the-grid',
  tune: 'span',
}

const NAME: Readonly<Record<RoundId, EarName>> = {
  tones: 'tuner',
  clicks: 'drummer',
  tune: 'mockingbird',
}

/** Three scores this close together (of 1000) are one all-round ear. */
const ALL_ROUND = 160
/** No round reached this: about 24 cents, 39 ms or 5 notes. */
const HARD_ROUND = 200

/** The widest gap or slip the round asks. An ear that misses even that one
 *  reads as this: there is no telling how far past it. */
export function atWidest(round: RoundId, value: number): boolean {
  if (round === 'tune') return false
  return value >= (round === 'tones' ? TONES : CLICKS).max
}

export function readingOf(ear: EarReadings, round: RoundId): number {
  if (round === 'tones') return ear.cents
  return round === 'clicks' ? ear.ms : ear.notes
}

/** Where a round's reading stands on the Ear Lab's scale, 0 to 1000. */
export function scoreOf(ear: EarReadings, round: RoundId): number {
  const drill = THRESHOLD_DRILLS.find((d) => d.id === DRILL[round])
  return drill === undefined
    ? 0
    : scoreReading(readingOf(ear, round), drill.scale)
}

const roundScoring = (
  ear: EarReadings,
  pick: (...scores: number[]) => number,
): RoundId => {
  const scores = ROUNDS.map((round) => scoreOf(ear, round))
  return ROUNDS[scores.indexOf(pick(...scores))]
}

export function bestRound(ear: EarReadings): RoundId {
  return roundScoring(ear, Math.max)
}

export function weakestRound(ear: EarReadings): RoundId {
  return roundScoring(ear, Math.min)
}

export function nameEar(ear: EarReadings): EarName {
  const best = scoreOf(ear, bestRound(ear))
  if (best < HARD_ROUND) return 'cat'
  if (best - scoreOf(ear, weakestRound(ear)) <= ALL_ROUND) return 'bandleader'
  return NAME[bestRound(ear)]
}

// ── The match ──────────────────────────────────────────────────

export type RoundWinner = 'you' | 'them' | 'even'

export type EarMatch = Readonly<Record<RoundId, RoundWinner>> & {
  /** Rounds won, of three. */
  you: number
  them: number
  /** One round apart, and won with one that was too near to call: had that
   *  gone the other way, so would the match. */
  close: boolean
}

/** Two readings of one round nearer than this may be the same ear twice: a
 *  short round is good to about this much (docs/plans/ear-quiz.md § 3). */
const SAME_EAR = 1.7

export function matchEars(mine: EarReadings, theirs: EarReadings): EarMatch {
  const winner = (round: RoundId): RoundWinner => {
    const gap = readingOf(mine, round) - readingOf(theirs, round)
    if (gap === 0) return 'even'
    // Fewer cents and milliseconds are finer; more notes are longer.
    return gap > 0 === (round === 'tune') ? 'you' : 'them'
  }
  const rounds = {
    tones: winner('tones'),
    clicks: winner('clicks'),
    tune: winner('tune'),
  }
  const won = (who: RoundWinner): readonly RoundId[] =>
    ROUNDS.filter((round) => rounds[round] === who)
  const near = (round: RoundId): boolean => {
    const [a, b] = [readingOf(mine, round), readingOf(theirs, round)]
    return round === 'tune'
      ? Math.abs(a - b) <= 1
      : Math.max(a, b) / Math.min(a, b) < SAME_EAR
  }
  const [you, them] = [won('you').length, won('them').length]
  return {
    ...rounds,
    you,
    them,
    close:
      Math.abs(you - them) === 1 && won(you > them ? 'you' : 'them').some(near),
  }
}

// ── The track a reading is drawn on ────────────────────────────

/** The easy end and the hard end of each round's track. The easy one is the
 *  widest gap asked, so that no reading or its band runs off the drawing. */
const TRACK: Readonly<Record<RoundId, readonly [easy: number, hard: number]>> =
  {
    tones: [TONES.max, 2],
    clicks: [CLICKS.max, 5],
    tune: [NO_TUNE, TUNE.max],
  }

/** Where a value stands on its track: 0 at the easy end, 1 at the hard one.
 *  Cents and milliseconds by ratio, notes by count. */
export function trackPlace(round: RoundId, value: number): number {
  const [easy, hard] = TRACK[round]
  const place =
    round === 'tune'
      ? (value - easy) / (hard - easy)
      : Math.log(value / easy) / Math.log(hard / easy)
  return Math.min(1, Math.max(0, place))
}

// ── What a reading is like ─────────────────────────────────────

/** A gap against a piano's step, the 100 cents from one key to the next: how
 *  many of it make a step, or a word for half of one and for one no smaller
 *  than that. */
export function pianoStepOf(
  cents: number,
): 'wider' | 'whole' | 'half' | number {
  if (cents > 140) return 'wider'
  const parts = Math.round(100 / cents)
  if (parts <= 1) return 'whole'
  return parts === 2 ? 'half' : parts
}
