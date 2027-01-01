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
// The web has no shell: its pages read a room's name from the messages
// beside this file, which say the same words in every language.

import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_NAMES } from './exercise-names.messages'
import { nativeShellApi } from './native-shell-store'

/** Each room's name where no shell names it: the web's, each word a getter
 *  under its exercise's id. */
const WEB_NAMES: Readonly<Record<PremiumExerciseId, string>> = EXERCISE_NAMES

/** Whether an exercise's id is one of the nine. The web runs others too. */
export const isRoomExercise = (id: string): id is PremiumExerciseId =>
  Object.hasOwn(WEB_NAMES, id)

/**
 * An exercise's name, as its room's bar says it: the shell's title on the
 * phone, the messages' on the web. Read each time it is called, so it follows
 * the language.
 */
export function exerciseName(id: PremiumExerciseId): string {
  return nativeShellApi()?.exerciseName?.(id) ?? WEB_NAMES[id]
}
