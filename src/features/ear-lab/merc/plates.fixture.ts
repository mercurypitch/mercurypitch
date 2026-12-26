// ============================================================
// The plates a run can end on, for the tests of their words
// ============================================================
//
// Each is what a drill hands the room (stage-room.ts): numbers, and the
// drill's own words for what it counted. Those words come from the drill's
// messages, which it reads as it builds the plate; `drillSays` stands for
// them, so that a walk in the pseudo-language finds the plate's words and not
// the stand-in's.

import { readingText } from '@/features/ear-lab/reading-text'
import type { PlateSlip, PracticePlate, RatingPlate, ThresholdPlate, TracePoint, } from '@/features/ear-lab/stage-room'
import { centSign } from '@/lib/i18n/format'
import { appLocale, PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'

/** A drill's word as its message would say it in the app's language. */
export function drillSays(english: string): string {
  return appLocale() === PSEUDO_LOCALE ? pseudoLocalize(english) : english
}

/** A practice run's way down a staircase, with one miss in it. */
export const RUN: readonly TracePoint[] = [
  { level: 50, turn: false, correct: true },
  { level: 42, turn: false, correct: true },
  { level: 35, turn: true, correct: false },
  { level: 42, turn: false, correct: true },
  { level: 42, turn: true, correct: true },
  { level: 35, turn: false, correct: true },
]

/** Hairline's reading after a practice run. */
export function readingPlate(
  over: Partial<ThresholdPlate> = {},
): ThresholdPlate {
  return {
    kind: 'threshold',
    value: 9.4,
    format: (value) => readingText('hairline', value),
    unit: drillSays('cents'),
    unitShort: centSign(),
    lowerIsBetter: true,
    previous: 11.2,
    calibration: false,
    provisional: false,
    note: drillSays(
      'Practice run: the glass is not marked. A sealed calibration marks it.',
    ),
    trace: RUN,
    trials: 6,
    turns: 2,
    replays: 1,
    ...over,
  }
}

/** Its sealed calibration: three tracks, and the Index they marked. */
export function sealPlate(over: Partial<ThresholdPlate> = {}): ThresholdPlate {
  return readingPlate({
    value: 9.9,
    calibration: true,
    markedIndex: 251,
    tracks: [9.4, 10.2, 9.9],
    trials: 58,
    trace: [0, 1, 2].flatMap((track) =>
      RUN.map((point) => ({ ...point, track })),
    ),
    ...over,
  })
}

/** The four rounds of a rated run: right, missed, right and skipped. */
const rounds = (): RatingPlate['outcomes'] => [
  { correct: true, title: drillSays('Round 1') },
  { correct: false, title: drillSays('Round 2') },
  { correct: true, title: drillSays('Round 3') },
  { correct: false, skipped: true, title: drillSays('Round 4') },
]

/** A slip between two of a drill's items, offered as a practice. */
export function slipOnItems(over: Partial<PlateSlip> = {}): PlateSlip {
  return {
    expected: drillSays('Minor 6th'),
    answered: drillSays('Perfect 5th'),
    count: 2,
    practise: () => undefined,
    ...over,
  }
}

/** A rated run's plate. */
export function ratingPlate(over: Partial<RatingPlate> = {}): RatingPlate {
  return {
    kind: 'rating',
    rating: 1203,
    before: 1184,
    source: drillSays('Leap rating'),
    settling: null,
    rounds: 4,
    right: 2,
    outcomes: rounds(),
    slips: [],
    ...over,
  }
}

/** A pair practice's tally. */
export function practicePlate(
  over: Partial<PracticePlate> = {},
): PracticePlate {
  return {
    kind: 'practice',
    against: [drillSays('Minor 6th'), drillSays('Perfect 5th')],
    rating: 1203,
    source: drillSays('Leap rating'),
    owner: { drill: drillSays('Leap'), set: false },
    rounds: 4,
    right: 2,
    outcomes: rounds(),
    slips: [],
    ...over,
  }
}
