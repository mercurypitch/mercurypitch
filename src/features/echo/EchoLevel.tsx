// ============================================================
// Echo's level: the room kit's level control, with Echo's lines
// ============================================================
//
// The pill in the bar, beside "?" (RoomBar.tsx), and the sheet it opens
// (LevelControl.tsx). Echo reads the level as its phrases and their rules
// (ECHO_LEVELS, DESIGN-echo.md 3): how many notes, how fast Merc sings
// them, how much room each note has, whether another octave counts, and
// how often Merc sings a phrase again. These lines say so, one per level.

import type { JSX } from 'solid-js'
import { LevelControl } from '@/components/room-kit/LevelControl'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { ECHO } from './echo.messages'

/**
 * What each level asks of an echo in this room, each read in the app's
 * language when the control shows it.
 */
const LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return ECHO.levelLearning
  },
  get singer() {
    return ECHO.levelSinger
  },
  get professional() {
    return ECHO.levelProfessional
  },
}

export interface EchoLevelProps {
  /** A class of the room's own for the pill, if it places it itself. */
  class?: string
}

export function EchoLevel(props: EchoLevelProps): JSX.Element {
  return (
    <LevelControl class={props.class} lines={LEVEL_LINES} testId="echo-level" />
  )
}
