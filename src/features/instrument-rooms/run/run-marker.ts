// ============================================================
// Run marker: what decides whether a note landed
// ============================================================
//
// The Piano room's is its keys, the Guitar room's the microphone. A room
// with nothing to mark by has none, and its run counts nothing.

import type { RoomScore } from './room-score'

export interface RunMarker {
  /** The song sounds from here: ask for what follows. */
  begin(score: RoomScore, beat: number): void
  /** Once a frame while it sounds. */
  frame(beat: number, speed: number): void
  /** It paused here: what was not yet decided is not counted. */
  rest(beat: number): void
  /** It ran out: what is still open was missed. */
  finish(beat: number, speed: number): void
}
