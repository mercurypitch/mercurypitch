// ============================================================
// Notes as the microphone hears them, for the tests of a sung answer
// ============================================================
//
// A drill that takes a sung answer reads it from the pitch stream's frames.
// ./phrase-drills-english.room.test.tsx and ./phrase-drills-pseudo.room.test.tsx
// stand in for the stream and hand it these.

import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { midiToFreq } from '@/lib/scale-data'

/** The frames of notes sung in free time: 350 ms each with a 150 ms breath
 *  between, at the stream's hop, then silence enough for the answer to close
 *  itself. */
export function sungNotes(midis: readonly number[]): PitchFrame[] {
  const frames: PitchFrame[] = []
  const push = (t: number, midi: number): void => {
    frames.push({
      t: Math.round(t * 1000) / 1000,
      f0: midi > 0 ? midiToFreq(midi) : 0,
      conf: midi > 0 ? 0.9 : 0,
      rms: midi > 0 ? 0.2 : 0.01,
    } as PitchFrame)
  }
  let t = 0.2
  for (const midi of midis) {
    for (let k = 0; k < 22; k++) push(t + k * 0.016, midi)
    t += 0.35
    for (let k = 0; k < 9; k++) push(t + k * 0.016, 0)
    t += 0.15
  }
  for (let k = 0; k < 90; k++) push(t + k * 0.016, 0)
  return frames
}
