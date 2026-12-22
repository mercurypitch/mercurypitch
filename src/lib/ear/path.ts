// ============================================================
// The Ear Path — the going train on the bench.
//
// A regulator's going train carries the mainspring's power to the
// escapement one wheel at a time; the Lab's carries a listener from
// the first reading to a month of regulation one milestone at a
// time. Every orb is lit from what the store already holds, and
// nothing is locked: the next dark orb points at its instrument, it
// does not gate it. The order is the order a listener tends to meet
// them in, not a syllabus — a desk reading before a seal lights the
// desk's orb and leaves the seal's dark.
//
// The words are messages (path.messages.ts). `earPath` reads each as it
// lays the path out, so call it where the path is drawn: in a memo or in
// JSX, which lays it out again in a new language.
// ============================================================

import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import { DESK_TRACKS } from './desk'
import { EAR_LAB_CLOUD } from './ear-lab.cloud.messages'
import type { ColumnFaculty } from './mercury-index'
import { EAR_PATH } from './path.messages'
import { WILD_TRACKS } from './wild'

/** Where an orb points. `regulation` is the bench's own Today plate. */
export type PathView =
  | 'hairline'
  | 'calibration'
  | 'home'
  | 'contour'
  | 'stack'
  | 'grid'
  | 'pulse'
  | 'field-book'
  | 'desk'
  | 'regulation'

export interface PathMilestone {
  id: string
  label: string
  /** What lights it, in the bench's words. */
  note: string
  view: PathView
  lit: boolean
  /** A count toward the milestone, for the one that takes a month. */
  progress?: { done: number; of: number }
}

/** What the path reads from the store. */
export interface PathSnapshot {
  /** Drill and track ids with at least one reading or answer. */
  attempted: ReadonlySet<string>
  /** The faculties each Calibration seal carried, newest first. */
  seals: ReadonlyArray<ReadonlyArray<string>>
  /** Days with a finished regulation. */
  regulationDays: number
}

export const REGULATION_DAYS = 30

/** The Column's faculties, in the order the dials show them. */
export const PATH_FACULTIES: readonly ColumnFaculty[] = [
  'resolution',
  'function',
  'shape',
  'colour',
  'time',
]

/** The instrument a faculty's orb opens: the one with a Calibration
 *  pad where there is one, Home for Function (its calibrated reading
 *  rides on the next seal). */
const FACULTY_VIEW: Record<ColumnFaculty, PathView> = {
  resolution: 'hairline',
  function: 'home',
  shape: 'contour',
  colour: 'stack',
  time: 'grid',
}

/** The Time drills — any take on one is the first rhythm take. */
const RHYTHM_DRILLS = [
  'pulse',
  'chart',
  'subdivide',
  'drift',
  'the-grid',
] as const

function any(attempted: ReadonlySet<string>, ids: readonly string[]): boolean {
  return ids.some((id) => attempted.has(id))
}

export function earPath(snapshot: PathSnapshot): PathMilestone[] {
  const { attempted, seals, regulationDays } = snapshot
  const days = Math.max(0, Math.floor(regulationDays))
  return [
    {
      id: 'first-reading',
      label: EAR_PATH.firstReading,
      note: EAR_PATH.firstReadingNote,
      view: 'hairline',
      lit: attempted.size > 0,
    },
    {
      id: 'first-seal',
      label: EAR_PATH.firstSeal,
      note: EAR_PATH.firstSealNote,
      view: 'calibration',
      lit: seals.length > 0,
    },
    ...PATH_FACULTIES.map(
      (faculty): PathMilestone => ({
        id: `sealed-${faculty}`,
        label: EAR_PATH.sealed(faculty),
        note: EAR_PATH.sealedNote(faculty),
        view: FACULTY_VIEW[faculty],
        lit: seals.some((parts) => parts.includes(faculty)),
      }),
    ),
    {
      id: 'first-rhythm',
      label: EAR_PATH.firstRhythm,
      note: EAR_PATH.firstRhythmNote,
      view: 'pulse',
      lit: any(attempted, RHYTHM_DRILLS),
    },
    {
      id: 'first-wild',
      label: EAR_PATH.firstWild,
      // A native build without Cloud cannot import a song of one's own, so
      // its Field Book reads the examples: a conditional that build folds.
      note:
        IS_NATIVE_BUILD && !KARAOKE_IMPORT
          ? EAR_PATH.firstWildNote
          : EAR_LAB_CLOUD.firstWildNote,
      view: 'field-book',
      lit: any(attempted, WILD_TRACKS),
    },
    {
      id: 'first-desk',
      label: EAR_PATH.firstDesk,
      note: EAR_PATH.firstDeskNote,
      view: 'desk',
      lit: any(attempted, DESK_TRACKS),
    },
    {
      id: 'regulation',
      label: EAR_PATH.regulation,
      note: EAR_PATH.regulationNote,
      view: 'regulation',
      lit: days >= REGULATION_DAYS,
      progress: { done: Math.min(days, REGULATION_DAYS), of: REGULATION_DAYS },
    },
  ]
}

/** The first dark orb, or null once the train is complete. */
export function nextOnPath(
  milestones: readonly PathMilestone[],
): PathMilestone | null {
  return milestones.find((milestone) => !milestone.lit) ?? null
}

/** How many orbs are lit, and how many there are. */
export function pathCount(milestones: readonly PathMilestone[]): {
  lit: number
  of: number
} {
  return {
    lit: milestones.filter((milestone) => milestone.lit).length,
    of: milestones.length,
  }
}
