// ============================================================
// The premium exercises the Sing screen offers, one entry each
// ============================================================
//
// The exercise row and the picker read only this list: a name, one line
// about the exercise, its glyph, and three live reads (the note it opens
// on, its best there, and whether its demo plays by itself). This is the
// one file that reaches into an exercise's own feature, so a new exercise
// is one entry here and nothing in the row or the picker. Echo's, Lip
// roll's, Ng slides' and the Warm-up's reads sit beside it (echo-entry.ts,
// lip-entry.ts, ng-entry.ts, warm-entry.ts): they need their stores, not
// their rooms.
//
// Each entry names its group, and the picker draws the groups under
// headings in the Karaoke library's style: Pitch (Long note, Echo), then
// Warm-ups (the Warm-up heading its group, then Lip roll and Ng slides),
// then Ear (Home note, First note, Leap and Harmony, the Ear rooms:
// docs/plans/ear-rooms.md).
// Catalogue order is the order the picker lists them, so a group's entries
// sit together here, in its heading's order (catalogue.test.ts holds that).
// There is no card for an exercise that is not built: a card that does
// nothing is a dead tap.
//
// The words are messages (exercises.messages.ts), and each entry's name is
// its room's title (exerciseName, src/stores/exercise-names.ts): every one
// is a getter, read where a card or the row draws it, so it is said in the
// app's language. Spread an entry only where it is shown.

import type { Component } from 'solid-js'
import { EchoGlyph, GlideGlyph, HarmonyGlyph, LanternGlyph, LeapGlyph, LighthouseGlyph, SpotlightGlyph, WarmUpGlyph, WaveGlyph, } from '@/components/room-kit/exercise-glyphs'
import { longNoteEntry } from '@/features/long-note/long-note-entry'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import type { WeekDot } from '@/lib/warm-up-days'
import { exerciseName } from '@/stores/exercise-names'
import { echoEntry } from './echo-entry'
import { EXERCISES } from './exercises.messages'
import { firstEntry } from './first-entry'
import { harmonyEntry } from './harmony-entry'
import { homeEntry } from './home-entry'
import { leapEntry } from './leap-entry'
import { lipEntry } from './lip-entry'
import { ngEntry } from './ng-entry'
import { warmEntry } from './warm-entry'

/** The headings the picker sorts its cards under. */
export type ExerciseGroupId = 'pitch' | 'warm-ups' | 'ear'

export interface ExerciseGroup {
  readonly id: ExerciseGroupId
  /** The heading's words, as a screen reader says them (CSS sets the caps). */
  readonly title: string
}

/** The picker's headings, in the order it draws them. */
export const EXERCISE_GROUPS: readonly ExerciseGroup[] = [
  {
    id: 'pitch',
    get title(): string {
      return EXERCISES.pitch
    },
  },
  {
    id: 'warm-ups',
    get title(): string {
      return EXERCISES.warmUps
    },
  },
  {
    id: 'ear',
    get title(): string {
      return EXERCISES.ear
    },
  },
]

export interface PremiumExercise {
  readonly id: PremiumExerciseId
  readonly name: string
  /** The heading its card sits under in the picker. */
  readonly group: ExerciseGroupId
  /** One line about it, under the name on its card. */
  readonly line: string
  readonly Glyph: Component
  /** The note it opens on ("A3"), or null. */
  note: () => string | null
  /** Its best, as its result card prints it ("Best 9.4 s"), or null. */
  progress: () => string | null
  /**
   * This week's days, as seven dots beside its progress (the Warm-up's
   * days warmed up), or null: none yet this week. Left out by an exercise
   * that keeps no days.
   */
  week?: () => readonly WeekDot[] | null
  /**
   * Its best belongs to the note it opens on (Long note: "Best 9.4 s on
   * A3"), not to the level (Echo: "Best 18 of 20", at the card's level).
   */
  readonly bestOnNote: boolean
  /** Its demo plays by itself on the way in. */
  demoAutoPlays: () => boolean
}

export const EXERCISE_CATALOGUE: readonly PremiumExercise[] = [
  {
    id: EXERCISE_LONG_NOTE_LANTERN,
    get name(): string {
      return exerciseName(EXERCISE_LONG_NOTE_LANTERN)
    },
    group: 'pitch',
    get line(): string {
      return EXERCISES.longNoteLine
    },
    Glyph: LanternGlyph,
    bestOnNote: true,
    ...longNoteEntry(),
  },
  {
    id: EXERCISE_ECHO_STARS,
    get name(): string {
      return exerciseName(EXERCISE_ECHO_STARS)
    },
    group: 'pitch',
    get line(): string {
      return EXERCISES.echoLine
    },
    Glyph: EchoGlyph,
    bestOnNote: false,
    ...echoEntry(),
  },
  {
    id: EXERCISE_WARM_UP_PATH,
    get name(): string {
      return exerciseName(EXERCISE_WARM_UP_PATH)
    },
    group: 'warm-ups',
    get line(): string {
      return EXERCISES.warmUpLine
    },
    Glyph: WarmUpGlyph,
    bestOnNote: false,
    ...warmEntry(),
  },
  {
    id: EXERCISE_LIP_ROLL_BAY,
    get name(): string {
      return exerciseName(EXERCISE_LIP_ROLL_BAY)
    },
    group: 'warm-ups',
    get line(): string {
      return EXERCISES.lipRollLine
    },
    Glyph: WaveGlyph,
    bestOnNote: false,
    ...lipEntry(),
  },
  {
    id: EXERCISE_NG_SLIDES_BRIDGE,
    get name(): string {
      return exerciseName(EXERCISE_NG_SLIDES_BRIDGE)
    },
    group: 'warm-ups',
    get line(): string {
      return EXERCISES.ngSlidesLine
    },
    Glyph: GlideGlyph,
    bestOnNote: false,
    ...ngEntry(),
  },
  {
    id: EXERCISE_HOME_NOTE_LIGHTHOUSE,
    get name(): string {
      return exerciseName(EXERCISE_HOME_NOTE_LIGHTHOUSE)
    },
    group: 'ear',
    get line(): string {
      return EXERCISES.homeNoteLine
    },
    Glyph: LighthouseGlyph,
    bestOnNote: false,
    ...homeEntry(),
  },
  {
    id: EXERCISE_FIRST_NOTE_STAGE,
    get name(): string {
      return exerciseName(EXERCISE_FIRST_NOTE_STAGE)
    },
    group: 'ear',
    get line(): string {
      return EXERCISES.firstNoteLine
    },
    Glyph: SpotlightGlyph,
    bestOnNote: false,
    ...firstEntry(),
  },
  {
    id: EXERCISE_LEAP_CLIFFS,
    get name(): string {
      return exerciseName(EXERCISE_LEAP_CLIFFS)
    },
    group: 'ear',
    get line(): string {
      return EXERCISES.leapLine
    },
    Glyph: LeapGlyph,
    bestOnNote: false,
    ...leapEntry(),
  },
  {
    id: EXERCISE_HARMONY_LAKE,
    get name(): string {
      return exerciseName(EXERCISE_HARMONY_LAKE)
    },
    group: 'ear',
    get line(): string {
      return EXERCISES.harmonyLine
    },
    Glyph: HarmonyGlyph,
    bestOnNote: false,
    ...harmonyEntry(),
  },
]

export function catalogueEntry(id: PremiumExerciseId): PremiumExercise | null {
  return EXERCISE_CATALOGUE.find((exercise) => exercise.id === id) ?? null
}

/** A heading and its cards, in catalogue order. */
export interface CatalogueGroup extends ExerciseGroup {
  readonly exercises: readonly PremiumExercise[]
}

/**
 * The catalogue under its headings, in the headings' order. A heading with
 * no card is left out: a heading over nothing reads as a missing list.
 */
export function catalogueGroups(): readonly CatalogueGroup[] {
  return EXERCISE_GROUPS.map((group) => ({
    ...group,
    exercises: EXERCISE_CATALOGUE.filter((one) => one.group === group.id),
  })).filter((group) => group.exercises.length > 0)
}

/**
 * A card's line about the singer's best: "Best 9.4 s on A3" for a best on a
 * note, "Best 18 of 20" for a best at the card's level; null with no best
 * (or no note to have it on). The native picker's cards and the web's say
 * it the same way.
 */
export function bestLine(exercise: PremiumExercise): string | null {
  const best = exercise.progress()
  if (best === null || !exercise.bestOnNote) return best
  const note = exercise.note()
  return note === null ? null : EXERCISES.bestOnNote({ best, note })
}

/** A card's line, in the best's place, while Merc still sings first there. */
export const mercFirstLine = (): string => EXERCISES.mercFirst
