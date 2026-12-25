// ============================================================
// What a run is called on Progress, from the name it was saved under
// ============================================================
//
// The saved names are the ones the app writes: an exercise's comes from its
// own payload here, so a change of what is saved shows in what is drawn.

import { afterEach, describe, expect, it } from 'vitest'
import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_VIBRATO, EXERCISE_WARM_UP_PATH, } from '@/features/exercises/types'
import { withLocale } from '@/lib/i18n/testing'
import { loadMarkWords } from '@/lib/mark-words'
import type { ExerciseHistoryEntry } from '@/stores/exercise-history-store'
import { exerciseSessionPayload } from '@/stores/exercise-history-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { shownRunName } from './run-name'

/** The name a finished run of an exercise is saved under. */
const savedFor = (type: ExerciseHistoryEntry['type']): string =>
  exerciseSessionPayload({ type, score: 82, metrics: {}, completedAt: 1 }, 5200)
    .melodyName

const ROOMS = [
  [EXERCISE_LONG_NOTE_LANTERN, 'Exercise: Long Note Lantern', 'Long note'],
  [EXERCISE_ECHO_STARS, 'Exercise: Echo Stars', 'Echo'],
  [EXERCISE_WARM_UP_PATH, 'Exercise: Warm Up Path', 'Warm-up'],
  [EXERCISE_LIP_ROLL_BAY, 'Exercise: Lip Roll Bay', 'Lip roll'],
  [EXERCISE_NG_SLIDES_BRIDGE, 'Exercise: Ng Slides Bridge', 'Ng slides'],
  [
    EXERCISE_HOME_NOTE_LIGHTHOUSE,
    'Exercise: Home Note Lighthouse',
    'Home note',
  ],
  [EXERCISE_FIRST_NOTE_STAGE, 'Exercise: First Note Stage', 'First note'],
  [EXERCISE_LEAP_CLIFFS, 'Exercise: Leap Cliffs', 'Leap'],
  [EXERCISE_HARMONY_LAKE, 'Exercise: Harmony Lake', 'Harmony'],
] as const

let leave: (() => void) | undefined
afterEach(() => {
  leave?.()
  leave = undefined
})

describe("a run of one of Merc's exercises", () => {
  it.each(ROOMS)('goes by the name of its room: %s', (type, saved, room) => {
    expect(savedFor(type)).toBe(saved)
    expect(shownRunName(saved)).toBe(room)
  })

  it('goes by the title the phone gives the room, in its language', () => {
    leave = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: (id) => `la sala de ${id}`,
    })
    expect(shownRunName(savedFor(EXERCISE_LONG_NOTE_LANTERN))).toBe(
      'la sala de long-note-lantern',
    )
  })
})

describe('any other run', () => {
  /** What it is saved under, and drawn as in English and in Spanish. */
  const SHOWN = [
    // The web's own exercises, one of them older than the room beside it.
    [savedFor(EXERCISE_VIBRATO), 'Exercise: Vibrato', 'Ejercicio: Vibrato'],
    [
      savedFor(EXERCISE_LONG_NOTE),
      'Exercise: Long Note',
      'Ejercicio: Long Note',
    ],
    // Sung in one of its forms.
    [
      'Exercise: Chord Stacker · Triads',
      'Exercise: Chord Stacker · Triads',
      'Ejercicio: Chord Stacker · Triads',
    ],
    [
      'Challenge: Hold the line',
      'Challenge: Hold the line',
      'Reto: Hold the line',
    ],
    // "Legend" is a name in every language, and a title reads as its room has
    // it, where the app knows it.
    [
      'Legend: Hold the Night',
      'Legend: Hold the Night',
      'Legend: La noche más larga',
    ],
    ['Legend: Ode to Joy', 'Legend: Ode to Joy', 'Legend: Ode to Joy'],
    // One of the app's own scales, and what a singer named.
    ['C Major Scale', 'C Major Scale', 'Escala de C mayor'],
    ['Evening song', 'Evening song', 'Evening song'],
    ['My Exercise: Vibrato', 'My Exercise: Vibrato', 'My Exercise: Vibrato'],
  ] as const
  const shown = (): string[] => SHOWN.map(([saved]) => shownRunName(saved))

  it('says in English what it says on the record', () => {
    expect(shown()).toEqual(SHOWN.map(([, english]) => english))
    expect(shown()).toEqual(SHOWN.map(([saved]) => saved))
  })

  it("says what it was in the app's language", async () => {
    await loadMarkWords()
    await import('@/lib/legends.messages.es')
    await import('@/lib/saved-names.messages.es')
    expect(withLocale('es', shown)).toEqual(
      SHOWN.map(([, , spanish]) => spanish),
    )
  })
})
