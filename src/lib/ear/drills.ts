// ============================================================
// Ear Lab — the drill catalogue (data, not code).
//
// Two kinds of drill, one per ruler. Threshold drills produce a
// difference limen in a physical unit and are run by the staircase;
// identification drills produce an Elo rating against the item bank.
// Everything the Mercury Index needs to turn either into a 0–1000
// sub-score lives here, so the scales are auditable in one place.
//
// The words are messages (drills.messages.ts), and each is a getter, read
// where a screen draws it, so it is said in the app's language. Never
// spread a drill at module scope: a spread reads its words once, in
// English, and keeps them.
// ============================================================

import { EAR_DRILLS } from './drills.messages'
import type { StaircaseConfig } from './staircase'
import { DEFAULT_STAIRCASE } from './staircase'

export type FacultyId =
  | 'resolution'
  | 'function'
  | 'shape'
  | 'colour'
  | 'time'
  | 'wild'

/** A faculty's name. The sixth is drawn by the older bench alone and stays
 *  in English with it: the store's bench says Wild (stations.messages.ts). */
export const FACULTY_LABEL: Record<FacultyId, string> = {
  get resolution(): string {
    return EAR_DRILLS.facultyResolution
  },
  get function(): string {
    return EAR_DRILLS.facultyFunction
  },
  get shape(): string {
    return EAR_DRILLS.facultyShape
  },
  get colour(): string {
    return EAR_DRILLS.facultyColor
  },
  get time(): string {
    return EAR_DRILLS.facultyTime
  },
  wild: 'In The Wild',
}

/** How a raw reading maps onto the 0–1000 Mercury scale. `novice` is
 *  the 0 end and `expert` the 1000 end, so the pair also encodes the
 *  direction of improvement — 50¢→3¢ falls, 3→9 notes rises. */
export interface ReadingScale {
  novice: number
  expert: number
  /** Ratio-scaled readings (cents, ms) interpolate in log space;
   *  counts and Elo points interpolate linearly. */
  curve: 'log' | 'linear'
}

export interface ThresholdDrill {
  id: string
  faculty: FacultyId
  name: string
  /** Rendered next to the number: "9 cents", "18 ms". */
  unit: string
  /** Short unit for tight spaces — the column, the certificate. */
  unitShort: string
  /** How a reading is rounded (formatThresholdReading): to a whole number,
   *  or to one that keeps a tenth only under 3. Left out, it always keeps a
   *  tenth. It is said here and never read off the unit, which is copy and
   *  differs from one language to the next. */
  rounding?: 'whole' | 'tenthUnder3'
  staircase: StaircaseConfig
  scale: ReadingScale
}

export interface IdentificationDrill {
  id: string
  faculty: FacultyId
  name: string
  /** Answer options on screen. Sets the Elo guess floor, so it must
   *  match what the UI actually renders. */
  choices: number
  scale: ReadingScale
}

function staircase(overrides: Partial<StaircaseConfig>): StaircaseConfig {
  return { ...DEFAULT_STAIRCASE, ...overrides }
}

/** Elo readings share one scale: 800 is a first session, 2000 is a
 *  working musician who names it before the chord finishes. */
const ELO_SCALE: ReadingScale = { novice: 800, expert: 2000, curve: 'linear' }

export const THRESHOLD_DRILLS: ThresholdDrill[] = [
  {
    id: 'hairline',
    faculty: 'resolution',
    get name(): string {
      return EAR_DRILLS.hairline
    },
    get unit(): string {
      return EAR_DRILLS.unitCents
    },
    get unitShort(): string {
      return EAR_DRILLS.shortCents
    },
    staircase: staircase({ start: 50, min: 0.5, max: 200 }),
    scale: { novice: 40, expert: 3, curve: 'log' },
  },
  {
    id: 'beat-hunt',
    faculty: 'resolution',
    get name(): string {
      return EAR_DRILLS.beatHunt
    },
    get unit(): string {
      return EAR_DRILLS.unitCentsDetune
    },
    get unitShort(): string {
      return EAR_DRILLS.shortCents
    },
    staircase: staircase({ start: 40, min: 0.5, max: 100 }),
    scale: { novice: 30, expert: 4, curve: 'log' },
  },
  {
    id: 'the-grid',
    faculty: 'time',
    get name(): string {
      return EAR_DRILLS.theGrid
    },
    get unit(): string {
      return EAR_DRILLS.unitMilliseconds
    },
    get unitShort(): string {
      return EAR_DRILLS.shortMilliseconds
    },
    rounding: 'whole',
    staircase: staircase({ start: 80, min: 2, max: 300 }),
    scale: { novice: 55, expert: 10, curve: 'log' },
  },
  {
    id: 'drift',
    faculty: 'time',
    get name(): string {
      return EAR_DRILLS.drift
    },
    get unit(): string {
      return EAR_DRILLS.unitTempo
    },
    get unitShort(): string {
      return EAR_DRILLS.shortTempo
    },
    rounding: 'tenthUnder3',
    staircase: staircase({ start: 10, min: 0.3, max: 40 }),
    scale: { novice: 7, expert: 1.2, curve: 'log' },
  },
  {
    id: 'colour',
    faculty: 'colour',
    get name(): string {
      return EAR_DRILLS.color
    },
    get unit(): string {
      return EAR_DRILLS.unitBoost
    },
    get unitShort(): string {
      return EAR_DRILLS.shortDecibels
    },
    staircase: staircase({ start: 12, min: 0.5, max: 24 }),
    scale: { novice: 10, expert: 2, curve: 'log' },
  },
  {
    id: 'span',
    faculty: 'shape',
    get name(): string {
      return EAR_DRILLS.span
    },
    get unit(): string {
      return EAR_DRILLS.unitNotesHeld
    },
    get unitShort(): string {
      return EAR_DRILLS.shortNotes
    },
    rounding: 'whole',
    staircase: staircase({
      start: 3,
      min: 2,
      max: 16,
      harderIs: 'higher',
      stepMode: 'linear',
      // A melody is a whole number of notes either way, so both
      // steps are 1 and the fine/coarse split does no work here.
      coarseStep: 1,
      fineStep: 1,
      narrowAfterReversals: 0,
    }),
    scale: { novice: 3, expert: 9, curve: 'linear' },
  },
]

export const IDENTIFICATION_DRILLS: IdentificationDrill[] = [
  // Faculty II — the spine. In-key, functional, cadence-primed.
  {
    id: 'home',
    faculty: 'function',
    get name(): string {
      return EAR_DRILLS.home
    },
    choices: 7,
    scale: ELO_SCALE,
  },
  {
    id: 'gravity',
    faculty: 'function',
    get name(): string {
      return EAR_DRILLS.gravity
    },
    choices: 12,
    scale: ELO_SCALE,
  },
  {
    id: 'the-pull',
    faculty: 'function',
    get name(): string {
      return EAR_DRILLS.thePull
    },
    choices: 2,
    scale: ELO_SCALE,
  },
  // Faculty III — melody and contour.
  {
    id: 'echo',
    faculty: 'shape',
    get name(): string {
      return EAR_DRILLS.echo
    },
    // Answered by playing the phrase back, not by picking — there is
    // no menu to guess from.
    choices: 0,
    scale: ELO_SCALE,
  },
  {
    id: 'contour',
    faculty: 'shape',
    get name(): string {
      return EAR_DRILLS.contour
    },
    choices: 3,
    scale: ELO_SCALE,
  },
  {
    id: 'leap',
    faculty: 'shape',
    get name(): string {
      return EAR_DRILLS.leap
    },
    choices: 12,
    scale: ELO_SCALE,
  },
  // Faculty IV — harmony.
  {
    id: 'stack',
    faculty: 'colour',
    get name(): string {
      return EAR_DRILLS.stack
    },
    choices: 6,
    scale: ELO_SCALE,
  },
  {
    id: 'cadence',
    faculty: 'colour',
    get name(): string {
      return EAR_DRILLS.cadence
    },
    choices: 4,
    scale: ELO_SCALE,
  },
  {
    id: 'bassline',
    faculty: 'colour',
    get name(): string {
      return EAR_DRILLS.bassline
    },
    choices: 7,
    scale: ELO_SCALE,
  },
  // Faculty V — time.
  {
    id: 'pulse',
    faculty: 'time',
    get name(): string {
      return EAR_DRILLS.pulse
    },
    choices: 0,
    scale: ELO_SCALE,
  },
  {
    id: 'chart',
    faculty: 'time',
    get name(): string {
      return EAR_DRILLS.theChart
    },
    choices: 0,
    scale: ELO_SCALE,
  },
  {
    id: 'subdivide',
    faculty: 'time',
    get name(): string {
      return EAR_DRILLS.subdivide
    },
    choices: 4,
    scale: ELO_SCALE,
  },
]

/** The Elo guess floor for a drill: 1/choices, or zero when the
 *  answer is played back rather than picked off a menu. */
export function guessRate(drill: IdentificationDrill): number {
  return drill.choices > 0 ? 1 / drill.choices : 0
}

export function findThresholdDrill(id: string): ThresholdDrill | undefined {
  return THRESHOLD_DRILLS.find((d) => d.id === id)
}

/**
 * A threshold reading as every place that shows one writes it, without its
 * unit: the drill room's plate and Merc's line under it, the day's close,
 * the bench's Today and stations, the station sheet, both Ear Reports and
 * the desk. One rounding, so one reading never reads two ways (Drift's
 * plate said "4 %" while its row on the station sheet said "4.0 %").
 * Milliseconds and notes are whole; a tempo keeps its tenth under 3 %,
 * where a whole number would say nothing; cents and decibels keep a tenth,
 * and so does a drill not in the catalogue (the desk's). The marks are the
 * ones code writes, as a day's moves keep them; a screen draws them in the
 * app language's (`readingText` in src/features/ear-lab/reading-text.ts).
 */
export function formatThresholdReading(drillId: string, value: number): string {
  switch (findThresholdDrill(drillId)?.rounding) {
    case 'whole':
      return value.toFixed(0)
    case 'tenthUnder3':
      return value < 3 ? value.toFixed(1) : value.toFixed(0)
    default:
      return value.toFixed(1)
  }
}

export function findIdentificationDrill(
  id: string,
): IdentificationDrill | undefined {
  return IDENTIFICATION_DRILLS.find((d) => d.id === id)
}
