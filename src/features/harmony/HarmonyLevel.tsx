// ============================================================
// Harmony's level: the room kit's level control, with Harmony's lines
// ============================================================
//
// The pill in the bar (RoomBar.tsx) and the sheet it opens
// (LevelControl.tsx). The pill says the short name: the way of singing has a
// pill beside it (HarmonyWays.tsx). Harmony reads the level as how long its
// lines are, how much Merc gives before the singer's turn, and how close to
// each note the voice must hold (HARMONY_LEVELS); these lines say so, one per
// level.

import type { JSX } from 'solid-js'
import { LevelControl } from '@/components/room-kit/LevelControl'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { HARMONY } from './harmony.messages'

/** What each level asks of the singer in this room, read where it is drawn. */
const LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return HARMONY.levelLearning
  },
  get singer() {
    return HARMONY.levelSinger
  },
  get professional() {
    return HARMONY.levelProfessional
  },
}

export interface HarmonyLevelProps {
  /** A class of the room's own for the pill, if it places it itself. */
  class?: string
}

export function HarmonyLevel(props: HarmonyLevelProps): JSX.Element {
  return (
    <LevelControl
      class={props.class}
      lines={LEVEL_LINES}
      short
      testId="harmony-level"
    />
  )
}
