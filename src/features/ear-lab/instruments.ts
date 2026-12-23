// ============================================================
// The bench's instruments — one row per drill, and what each one
// currently reads. The dashboard's strip and the rack drawer both
// draw from this list, so an instrument cannot exist in one and
// not the other.
//
// The words are messages, each a getter read where a screen draws it: a
// drill's name is its catalogue's (lib/ear/drills.messages.ts), and the
// rest are the bench's own (instruments.messages.ts). What only the older
// bench draws, which no build ships, stays here in English: every
// `measures` line, and Calibration's row and its reading.
// ============================================================

import { EAR_INSTRUMENTS } from '@/features/ear-lab/instruments.messages'
import { readingText } from '@/features/ear-lab/reading-text'
import type { FacultyId } from '@/lib/ear/drills'
import { findThresholdDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { isProvisional } from '@/lib/ear/elo'
import { scoreReading } from '@/lib/ear/mercury-index'
import { clearedSubdivision } from '@/lib/ear/rhythm-take'
import { WILD_DRILLS, WILD_TRACKS } from '@/lib/ear/wild'
import { formatDate } from '@/lib/i18n/format'
import { earPlayerRating, latestCalibration, latestThresholdReading, } from '@/stores/ear-lab-store'

export type InstrumentView =
  | 'hairline'
  | 'home'
  | 'grid'
  | 'leap'
  | 'stack'
  | 'desk'
  | 'contour'
  | 'echo'
  | 'span'
  | 'beat-hunt'
  | 'drift'
  | 'gravity'
  | 'the-pull'
  | 'cadence'
  | 'bassline'
  | 'pulse'
  | 'chart'
  | 'subdivide'
  | 'calibration'

export interface Instrument {
  view: InstrumentView
  /** Store id; 'the-grid' is not 'grid'. Calibration has none. */
  drillId: string | null
  name: string
  faculty: FacultyId | null
  /** What the instrument measures, as a bench caption. */
  measures: string
  /** How the answer is given. */
  answer: string
}

export interface InstrumentReading {
  /** The number, already formatted for the unit. */
  value: string
  /** Unit or qualifier rendered small after the value; '' for Elo. */
  unit: string
  /** True while an Elo rating is still settling. */
  settling: boolean
}

export const INSTRUMENTS: readonly Instrument[] = [
  {
    view: 'hairline',
    drillId: 'hairline',
    get name(): string {
      return EAR_DRILLS.hairline
    },
    faculty: 'resolution',
    measures: 'Resolution · cents',
    get answer(): string {
      return EAR_INSTRUMENTS.answerHairline
    },
  },
  {
    view: 'beat-hunt',
    drillId: 'beat-hunt',
    get name(): string {
      return EAR_DRILLS.beatHunt
    },
    faculty: 'resolution',
    measures: 'Resolution · beats',
    get answer(): string {
      return EAR_INSTRUMENTS.answerBeatHunt
    },
  },
  {
    view: 'home',
    drillId: 'home',
    get name(): string {
      return EAR_DRILLS.home
    },
    faculty: 'function',
    measures: 'Function · degree',
    get answer(): string {
      return EAR_INSTRUMENTS.answerHome
    },
  },
  {
    view: 'gravity',
    drillId: 'gravity',
    get name(): string {
      return EAR_DRILLS.gravity
    },
    faculty: 'function',
    measures: 'Function · chromatic',
    get answer(): string {
      return EAR_INSTRUMENTS.answerGravity
    },
  },
  {
    view: 'the-pull',
    drillId: 'the-pull',
    get name(): string {
      return EAR_DRILLS.thePull
    },
    faculty: 'function',
    measures: 'Function · tendency',
    get answer(): string {
      return EAR_INSTRUMENTS.answerThePull
    },
  },
  {
    view: 'cadence',
    drillId: 'cadence',
    get name(): string {
      return EAR_DRILLS.cadence
    },
    faculty: 'function',
    measures: 'Function · progression',
    get answer(): string {
      return EAR_INSTRUMENTS.answerCadence
    },
  },
  {
    view: 'bassline',
    drillId: 'bassline',
    get name(): string {
      return EAR_DRILLS.bassline
    },
    faculty: 'function',
    measures: 'Function · root motion',
    get answer(): string {
      return EAR_INSTRUMENTS.answerBassline
    },
  },
  {
    view: 'grid',
    drillId: 'the-grid',
    get name(): string {
      return EAR_DRILLS.theGrid
    },
    faculty: 'time',
    measures: 'Time · milliseconds',
    get answer(): string {
      return EAR_INSTRUMENTS.answerTheGrid
    },
  },
  {
    view: 'drift',
    drillId: 'drift',
    get name(): string {
      return EAR_DRILLS.drift
    },
    faculty: 'time',
    measures: 'Time · tempo',
    get answer(): string {
      return EAR_INSTRUMENTS.answerDrift
    },
  },
  {
    view: 'leap',
    drillId: 'leap',
    get name(): string {
      return EAR_DRILLS.leap
    },
    faculty: 'shape',
    measures: 'Shape · interval',
    get answer(): string {
      return EAR_INSTRUMENTS.answerLeap
    },
  },
  {
    view: 'stack',
    drillId: 'stack',
    get name(): string {
      return EAR_DRILLS.stack
    },
    faculty: 'colour',
    measures: 'Color · chord quality',
    get answer(): string {
      return EAR_INSTRUMENTS.answerStack
    },
  },
  {
    view: 'desk',
    drillId: 'desk-colour',
    get name(): string {
      return EAR_INSTRUMENTS.desk
    },
    faculty: 'colour',
    measures: 'Color · the mixing desk',
    get answer(): string {
      return EAR_INSTRUMENTS.answerDesk
    },
  },
  {
    view: 'contour',
    drillId: 'contour',
    get name(): string {
      return EAR_DRILLS.contour
    },
    faculty: 'shape',
    measures: 'Shape · direction',
    get answer(): string {
      return EAR_INSTRUMENTS.answerContour
    },
  },
  {
    view: 'echo',
    drillId: 'echo',
    get name(): string {
      return EAR_DRILLS.echo
    },
    faculty: 'shape',
    measures: 'Shape · dictation',
    get answer(): string {
      return EAR_INSTRUMENTS.answerEcho
    },
  },
  {
    view: 'span',
    drillId: 'span',
    get name(): string {
      return EAR_DRILLS.span
    },
    faculty: 'shape',
    measures: 'Shape · span',
    get answer(): string {
      return EAR_INSTRUMENTS.answerSpan
    },
  },
  {
    view: 'pulse',
    drillId: 'pulse',
    get name(): string {
      return EAR_DRILLS.pulse
    },
    faculty: 'time',
    measures: 'Time · rhythm',
    get answer(): string {
      return EAR_INSTRUMENTS.answerPulse
    },
  },
  {
    view: 'chart',
    drillId: 'chart',
    get name(): string {
      return EAR_DRILLS.theChart
    },
    faculty: 'time',
    measures: 'Time · reading',
    get answer(): string {
      return EAR_INSTRUMENTS.answerTheChart
    },
  },
  {
    view: 'subdivide',
    drillId: 'subdivide',
    get name(): string {
      return EAR_DRILLS.subdivide
    },
    faculty: 'time',
    measures: 'Time · meter',
    get answer(): string {
      return EAR_INSTRUMENTS.answerSubdivide
    },
  },
  {
    view: 'calibration',
    drillId: null,
    name: 'Calibration',
    faculty: null,
    measures: 'Sealed · three pooled tracks',
    answer: 'About three minutes. The only reading that marks the glass.',
  },
]

function thresholdReading(drillId: string): InstrumentReading | null {
  const reading = latestThresholdReading(drillId)
  if (!reading) return null
  const unit = findThresholdDrill(drillId)?.unitShort ?? ''
  return {
    value: readingText(drillId, reading.value),
    unit,
    settling: reading.provisional === true,
  }
}

function ratingReading(drillId: string): InstrumentReading | null {
  const rating = earPlayerRating(drillId)
  if (rating.attempts === 0) return null
  return {
    value: String(Math.round(rating.rating)),
    unit: '',
    settling: isProvisional(rating),
  }
}

export function dateLabel(at: number): string {
  return formatDate(at, { month: 'short', day: 'numeric' })
}

/** What the instrument reads now, or null when it has never been used. */
export function instrumentReading(
  instrument: Instrument,
): InstrumentReading | null {
  switch (instrument.view) {
    // The desk is the one view whose reading is not its own drill's.
    // Keep it on its own line: it once slipped into the group below and
    // three catalogue tiles read the desk's Colour threshold instead.
    case 'desk':
      return thresholdReading('desk-colour')
    case 'hairline':
    case 'grid':
    case 'span':
    case 'beat-hunt':
    case 'drift':
      return thresholdReading(instrument.drillId ?? '')
    case 'home':
    case 'gravity':
    case 'echo': {
      const ear = ratingReading(instrument.view)
      if (ear === null) return null
      const voice = earPlayerRating(`${instrument.view}-sing`)
      return voice.attempts > 0
        ? {
            ...ear,
            unit: EAR_INSTRUMENTS.voice({ rating: Math.round(voice.rating) }),
          }
        : ear
    }
    case 'leap':
    case 'stack':
    case 'contour':
    case 'the-pull':
    case 'cadence':
    case 'bassline':
    case 'subdivide':
      return ratingReading(instrument.drillId ?? '')
    case 'pulse':
    case 'chart': {
      const id = instrument.drillId ?? 'pulse'
      const rating = ratingReading(id)
      if (rating === null) return null
      const cleared = clearedSubdivision(earPlayerRating(id).rating)
      return cleared
        ? {
            ...rating,
            unit: EAR_INSTRUMENTS.cleared({
              value: EAR_INSTRUMENTS.clearedValue(cleared),
            }),
          }
        : rating
    }
    case 'calibration': {
      const sealed = latestCalibration()
      if (!sealed) return null
      return { value: dateLabel(sealed.at), unit: 'sealed', settling: false }
    }
  }
}

/** The faculty readout in the drill's own unit, for the sub-dials. */
export function facultyReadout(faculty: FacultyId): InstrumentReading | null {
  switch (faculty) {
    case 'resolution':
      return thresholdReading('hairline')
    case 'time':
      return thresholdReading('the-grid')
    case 'function': {
      const home = INSTRUMENTS.find((i) => i.view === 'home')
      return home ? instrumentReading(home) : null
    }
    case 'colour':
      return ratingReading('stack')
    case 'shape': {
      // Leap, Contour and Echo average into the faculty; the readout
      // shows whichever exist. Span reads in notes, so it stays on its
      // own instrument.
      const parts = ['leap', 'contour', 'echo']
        .map((id) => earPlayerRating(id))
        .filter((rating) => rating.attempts > 0)
      if (parts.length === 0) return null
      const mean =
        parts.reduce((sum, rating) => sum + rating.rating, 0) / parts.length
      return {
        value: String(Math.round(mean)),
        unit: '',
        settling: parts.some((rating) => isProvisional(rating)),
      }
    }
    case 'wild': {
      const mean = wildMeanRating()
      if (mean === null) return null
      return {
        value: String(Math.round(mean)),
        unit: '',
        settling: WILD_TRACKS.map((track) => earPlayerRating(track)).some(
          (rating) => rating.attempts > 0 && isProvisional(rating),
        ),
      }
    }
  }
}

/** The Field Book's own rating: the mean of the wild tracks played so
 *  far, or null. It reads on the sixth dial and never in the Column. */
export function wildMeanRating(): number | null {
  const played = WILD_TRACKS.map((track) => earPlayerRating(track)).filter(
    (rating) => rating.attempts > 0,
  )
  if (played.length === 0) return null
  return played.reduce((sum, rating) => sum + rating.rating, 0) / played.length
}

/** The dial's needle for In The Wild, on the Elo scale the wild drills
 *  borrow from Home. */
export function wildFacultyScore(): number | null {
  const mean = wildMeanRating()
  return mean === null
    ? null
    : scoreReading(mean, WILD_DRILLS['wild-home'].scale)
}
