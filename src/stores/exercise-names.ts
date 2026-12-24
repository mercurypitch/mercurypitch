// ============================================================
// Merc's nine exercises by name, as the shell titles their rooms
// ============================================================
//
// An exercise opens as a room the shell pushes, and the room's name is
// that screen's title (screen-titles.messages.ts, in the app). Everything
// under src/ that names a room reads the name here: the picker's cards,
// the Sing screen's pill, the Ear Lab's cards, the Warm-up's chip and the
// runs on Progress. On the phone it is the shell's title, read through the
// shell's API (`exerciseName`, which premium-exercise-wiring.ts registers
// with the rooms' way in), so a room is named as its bar names it, in the
// app's language. That file lives in the app package, which nothing here
// can import, so the name crosses at the seam as the Legend card's words do.
//
// The web has no shell: its pages name a room in the English below, as
// they did, until the web's own pages move to the language layer.

import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import { nativeShellApi } from './native-shell-store'

/** Each room's name where no shell names it: the web's. */
const WEB_NAMES: Readonly<Record<PremiumExerciseId, string>> = {
  [EXERCISE_LONG_NOTE_LANTERN]: 'Long note',
  [EXERCISE_ECHO_STARS]: 'Echo',
  [EXERCISE_WARM_UP_PATH]: 'Warm-up',
  [EXERCISE_LIP_ROLL_BAY]: 'Lip roll',
  [EXERCISE_NG_SLIDES_BRIDGE]: 'Ng slides',
  [EXERCISE_HOME_NOTE_LIGHTHOUSE]: 'Home note',
  [EXERCISE_FIRST_NOTE_STAGE]: 'First note',
  [EXERCISE_LEAP_CLIFFS]: 'Leap',
  [EXERCISE_HARMONY_LAKE]: 'Harmony',
}

/** Whether an exercise's id is one of the nine. The web runs others too. */
export const isRoomExercise = (id: string): id is PremiumExerciseId =>
  Object.hasOwn(WEB_NAMES, id)

/**
 * An exercise's name, as its room's bar says it: the shell's title on the
 * phone, read each time it is called, so it follows the app's language.
 */
export function exerciseName(id: PremiumExerciseId): string {
  return nativeShellApi()?.exerciseName?.(id) ?? WEB_NAMES[id]
}
