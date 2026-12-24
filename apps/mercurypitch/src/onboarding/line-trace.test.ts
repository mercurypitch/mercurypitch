// ============================================================
// The voice drawn over the line: what is heard, in the singer's turn only
// ============================================================

import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { LineTrace } from './line-trace'
import { createLineTrace, EARLY_SEC } from './line-trace'
import { lineNotes } from './sung-line'

/** The line from C4, its first note five seconds in. */
const NOTES = lineNotes(60, 5)

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)
/** `midi` heard from `from` to `to`, a frame every 10 ms. */
const sung = (from: number, to: number, midi: number): PitchFrame[] =>
  Array.from({ length: Math.round((to - from) * 100) }, (_, i) => ({
    t: from + i / 100,
    f0: hz(midi),
    conf: 0.95,
    rms: 0.1,
  }))

const trace = (): LineTrace => createRoot(() => createLineTrace())

describe('createLineTrace', () => {
  it("draws nothing of the count: the mic hears its tones, not the singer's", () => {
    const drawn = trace()
    drawn.follow(sung(2, 5 - EARLY_SEC, 60), NOTES)
    expect(drawn.points()).toEqual([])
    drawn.follow([...sung(2, 5 - EARLY_SEC, 60), ...sung(5, 5.4, 60)], NOTES)
    expect(drawn.points().length).toBeGreaterThan(5)
    expect(drawn.points()[0].at).toBeGreaterThanOrEqual(-EARLY_SEC)
  })

  it('folds the voice to the octave of the note it answers', () => {
    const drawn = trace()
    // An octave under C4, on the line's first note.
    drawn.follow(sung(5, 5.4, 48), NOTES)
    expect(drawn.points().every((point) => Math.round(point.midi) === 60)).toBe(
      true,
    )
  })

  it('starts a new stroke after a gap, and reads each frame once', () => {
    const drawn = trace()
    const first = sung(5, 5.2, 60)
    drawn.follow(first, NOTES)
    const before = drawn.points().length
    drawn.follow(first, NOTES)
    expect(drawn.points()).toHaveLength(before)
    drawn.follow([...first, ...sung(5.6, 5.8, 62)], NOTES)
    expect(drawn.points().filter((point) => point.fresh)).toHaveLength(2)
  })

  it('is empty again for a new window', () => {
    const drawn = trace()
    drawn.follow(sung(5, 5.2, 60), NOTES)
    drawn.clear()
    expect(drawn.points()).toEqual([])
    drawn.follow(sung(5, 5.2, 60), NOTES)
    expect(drawn.points().length).toBeGreaterThan(0)
  })
})
