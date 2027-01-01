// ============================================================
// Level health: what an input's level says to a player, in one line
// ============================================================
//
// How a level reads is level-state.ts's; this gives each reading its words.
// They are still Guitar Night's ("the guitar"), and the types keep its name to
// say so; a room that shows them for another instrument gives them its own
// words first. A room that shows none reads level-state.ts and carries none.

import { LEVEL_HEALTH } from './level-health.messages'
import type { GuitarInputHealth } from './level-state'
import { inputLevelState } from './level-state'

export type { GuitarInputHealth } from './level-state'
export { createNoiseFloorFollower } from './level-state'

export interface GuitarInputHealthReading {
  state: GuitarInputHealth
  /** Plain-language, one line, no numbers the player cannot act on. */
  readonly hint: string
}

/** Turn a level and a background estimate into something worth showing. The
 *  hint is read where it is drawn, so it follows a change of language. */
export function describeInputHealth(
  peak: number,
  noiseFloor: number,
): GuitarInputHealthReading {
  const state = inputLevelState(peak, noiseFloor)
  return {
    state,
    get hint() {
      return LEVEL_HEALTH[state]
    },
  }
}
