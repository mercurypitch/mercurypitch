// ============================================================
// First note's level: the room kit's level control, with First note's lines
// ============================================================
//
// The pill in the bar (RoomBar.tsx) and the sheet it opens
// (LevelControl.tsx). First note reads the level as when the note's line
// shows, and how close to the note the voice must hold
// (FIRST_NOTE_LEVELS); these lines say so, one per level.

import type { JSX } from 'solid-js'
import { LevelControl } from '@/components/room-kit/LevelControl'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { FIRST_NOTE } from './first-note.messages'

/**
 * What each level asks of the singer in this room, each read in the app's
 * language when the control shows it.
 */
const LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return FIRST_NOTE.levelLearning
  },
  get singer() {
    return FIRST_NOTE.levelSinger
  },
  get professional() {
    return FIRST_NOTE.levelProfessional
  },
}

export interface FirstNoteLevelProps {
  /** A class of the room's own for the pill, if it places it itself. */
  class?: string
}

export function FirstNoteLevel(props: FirstNoteLevelProps): JSX.Element {
  return (
    <LevelControl
      class={props.class}
      lines={LEVEL_LINES}
      testId="first-note-level"
    />
  )
}
