// ============================================================
// The mic's four states: ready, wait, sing and done
// ============================================================
//
// A premium room's mic says two things at a glance: whether it is open,
// and whether it is the singer's turn. Until 15 Oct 2026 its ring pulsed
// the same while Merc sang and while the singer did, and the owner could
// not tell from the button whether it heard them. Each room now names
// the state from its own phases (echoMicState, lipMicState, ngMicState,
// longNoteMicState), and one drawing shows it everywhere (mic/MicFace.tsx):
//
//   ready  closed, waiting for the tap that starts a take: a hollow disc,
//          completely still. The room's hint sits over it (the demo kit's
//          tip, useExerciseDemo.ts).
//   wait   open, but not the singer's turn: a count-in, Merc's call, a cue
//          note, a breath between waves, the demo. Hollow, dimmed and still.
//   sing   open, and the singer's turn: lit in the room's colour, with
//          circles going out from it. They go out in silence too, because a
//          ring that stood still until a voice came did not look like
//          listening; a voice sends more of them, brighter
//          (mic/mic-waves.ts).
//   done   closed, at a result: an outline, still.

import { ROOM_KIT } from './room-kit.messages'

export type MicState = 'ready' | 'wait' | 'sing' | 'done'

/**
 * The mic's accessible name in a state: what it is doing, and what a tap
 * does. `start` is the room's own ready line ("Start: buzz your lips over
 * the waves"); a room says its own words where a phase has them (the mic
 * opening, the settle, Long note's hold).
 */
export function micLabel(state: MicState, start: string): string {
  switch (state) {
    case 'ready':
      return start
    case 'wait':
      return ROOM_KIT.micWait
    case 'sing':
      return ROOM_KIT.micListening
    case 'done':
      return ROOM_KIT.micOff
  }
}
