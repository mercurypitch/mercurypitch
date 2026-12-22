// ============================================================
// A recorded riff, for the tests that show one
// ============================================================
//
// The riff tracker's own state, brought to a phase on a clock of its own, so
// a riff's times are the same in every run.

import { vi } from 'vitest'
import type { RiffTrackerState } from './RiffTrackerState'
import { createRiffTracker } from './RiffTrackerState'

/** How far a riff has come. */
type RiffAt = 'recording' | 'reviewing' | 'scoring'

/**
 * A riff that heard `midis`, a note every 700 ms from half a second on, and
 * was stopped 1.4 s after the last: brought as far as `until`, with `target`
 * set once it stopped.
 */
export function riffAt(
  until: RiffAt,
  midis: readonly number[] = [64, 67],
  target: readonly number[] = [],
): RiffTrackerState {
  let now = 0
  const clock = vi.spyOn(performance, 'now').mockImplementation(() => now)
  const riff = createRiffTracker()
  riff.startRecording()
  midis.forEach((midi, i) => {
    now = 500 + i * 700
    riff.addNote(midi, 440 * 2 ** ((midi - 69) / 12), 0.9)
  })
  if (until !== 'recording') {
    now += 1400
    riff.stopRecording()
    riff.setTargetMelody([...target])
  }
  if (until === 'scoring') riff.scoreRiff()
  clock.mockRestore()
  return riff
}
