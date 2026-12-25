// ============================================================
// Unheard hint: a drill given up at its start, on an iPhone's browser
// ============================================================
//
// While the mic is open an iPhone plays at a volume of its own, kept apart
// from the one for music, and tells a web page neither. Turned down there,
// Merc sings and nobody hears him, whatever the volume was a moment before.
// The app reads the volume and says so in its rooms (RoomVolumeHint.tsx); a
// page can only take a singer's leaving for a sign: a run stopped in its
// first seconds, in a drill where Merc sings first. The hint says what to
// try, once a visit, and to a singer who heard him well it asks nothing.
//
// A sound that will not start is another matter, seen to before a run begins
// and all through it (src/lib/sound-start.ts). Where nothing brings it back
// the page says to reload, and no hint speaks against that.

import { createEffect, on } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { isAppleTouchDevice } from '@/lib/device-tier'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { soundPastHelp } from '@/lib/sound-start'
import { showNotification } from '@/stores/notifications-store'
import type { ExerciseStatus, ExerciseType } from './types'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CALL_RESPONSE, EXERCISE_CHORD_STACKER, EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_INTERVAL_TRAINER, EXERCISE_MIRROR_MELODY, EXERCISE_ROUTINE_RUNNER, EXERCISE_SCALE_RUNNER, EXERCISE_SING_IN_TIME, EXERCISE_SIREN, EXERCISE_STACCATO, } from './types'

/** The drills that play to the singer from a run's start, with the mic open.
 *  Not the warm-up, which begins with a breath. */
export const PLAYS_IN_A_RUN: ReadonlySet<ExerciseType> = new Set<ExerciseType>([
  EXERCISE_ARPEGGIO_JUMPER,
  EXERCISE_CALL_RESPONSE,
  EXERCISE_CHORD_STACKER,
  EXERCISE_DRONE_INTONATION,
  EXERCISE_DYNAMIC_SWELL,
  EXERCISE_INTERVAL_TRAINER,
  EXERCISE_MIRROR_MELODY,
  EXERCISE_ROUTINE_RUNNER,
  EXERCISE_SCALE_RUNNER,
  EXERCISE_SING_IN_TIME,
  EXERCISE_SIREN,
  EXERCISE_STACCATO,
])

/** A run stopped this soon was given up at its start, ms. */
export const GIVEN_UP_WITHIN_MS = 20_000
/** How long the hint stays: two sentences to read, ms. */
const HINT_MS = 10_000

/** The website's alone, so English, as the website is. */
export const unheardHint = (): string =>
  `Could not hear Merc? Start again and press volume up while he sings. Your ${deviceNoun()} keeps a separate volume for when the mic is on.`

let said = false

export interface UnheardHintRun {
  type: () => ExerciseType
  status: () => ExerciseStatus
  /** The finished run was stopped before its end. */
  stoppedEarly: () => boolean
}

/** Watches a drill's runs, for as long as the drill is open. */
export function useUnheardHint(run: UnheardHintRun): void {
  if (IS_NATIVE_BUILD || !isAppleTouchDevice()) return
  let began = 0
  createEffect(
    on(run.status, (now, before) => {
      if (now === 'active') began = performance.now()
      if (now !== 'complete' || before !== 'active' || said) return
      if (!run.stoppedEarly() || !PLAYS_IN_A_RUN.has(run.type())) return
      if (performance.now() - began > GIVEN_UP_WITHIN_MS) return
      if (soundPastHelp()) return
      said = true
      showNotification(unheardHint(), 'info', { durationMs: HINT_MS })
    }),
  )
}
