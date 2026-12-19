// ============================================================
// Leap's level: the room kit's level control, with Leap's lines
// ============================================================
//
// The pill in the bar (RoomBar.tsx) and the sheet it opens
// (LevelControl.tsx). Leap reads the level as which leaps a run asks for,
// how much Merc gives before the singer's turn, and how close to the target
// the voice must hold (LEAP_LEVELS); these lines say so, one per level.

import type { JSX } from 'solid-js'
import { LevelControl } from '@/components/room-kit/LevelControl'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { LEAP } from './leap.messages'

/** What each level asks of the singer in this room, read where it is drawn. */
const LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return LEAP.levelLearning
  },
  get singer() {
    return LEAP.levelSinger
  },
  get professional() {
    return LEAP.levelProfessional
  },
}

export interface LeapLevelProps {
  /** A class of the room's own for the pill, if it places it itself. */
  class?: string
}

export function LeapLevel(props: LeapLevelProps): JSX.Element {
  return (
    <LevelControl class={props.class} lines={LEVEL_LINES} testId="leap-level" />
  )
}
