// ============================================================
// Long note's level: the room kit's level control, with Long note's lines
// ============================================================
//
// The pill in the bar, beside "?" (RoomBar.tsx), and the sheet it opens
// (LevelControl.tsx). Long note reads the level as the room around
// the note and the steadiness the lantern's top asks for (LANTERN_LEVELS);
// these lines say so, one per level.

import type { JSX } from 'solid-js'
import { LevelControl } from '@/components/room-kit/LevelControl'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { LONG_NOTE } from './long-note.messages'

/**
 * What each level asks of a held note in this room, each read in the app's
 * language when the control shows it.
 */
const LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return LONG_NOTE.levelLearning
  },
  get singer() {
    return LONG_NOTE.levelSinger
  },
  get professional() {
    return LONG_NOTE.levelProfessional
  },
}

export interface LongNoteLevelProps {
  /** A class of the room's own for the pill, if it places it itself. */
  class?: string
}

export function LongNoteLevel(props: LongNoteLevelProps): JSX.Element {
  return (
    <LevelControl
      class={props.class}
      lines={LEVEL_LINES}
      testId="long-note-level"
    />
  )
}
