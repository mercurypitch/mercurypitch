// ============================================================
// Party stage clock — a song that plays, waits for its sound or stands still
// ============================================================
//
// The app's stage knows a song that plays and one that stands still, and over
// one that stands still it lays its paused screen. A song that was told to
// play takes a moment to sound, and nobody paused it. So to the stage that one
// plays too, on a clock that stands.
//
// Tests: stage/song-start.test.ts.

import type { TvStageFrame } from '@/lib/tv-stage/protocol'

/** As slow as the stage's clock goes, which takes 0 for no rate at all: a tenth
 * of a second in a day. */
const STANDS = 1e-6

export function stageClock(
  at: number,
  position: number,
  playing: boolean,
  waits: boolean,
): Pick<TvStageFrame, 'at' | 'position' | 'playing' | 'rate'> {
  return {
    at,
    position,
    playing: playing || waits,
    rate: waits && !playing ? STANDS : 1,
  }
}
