// ============================================================
// The score and the combo on the falling-notes canvas, side by side
// ============================================================
//
// They share a line: the score at the left, a combo in the middle. On a phone
// 320 px wide the end of "Score: 385" was under the start of "4x Combo!", and
// a score of five digits reached a combo on every phone.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CanvasText } from './falling-notes-canvas.fixture'
import { canvasAt, readableCanvas } from './falling-notes-canvas.fixture'
import { FallingNotesCanvas } from './FallingNotesCanvas'

/** The score and the combo of a frame, on a canvas `width` px wide. */
function readouts(width: number, score: number, combo: number): CanvasText[] {
  const canvas = readableCanvas()
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width)
  render(() => (
    <FallingNotesCanvas
      {...canvasAt({ score: () => score, combo: () => combo })}
    />
  ))
  return canvas.frame().filter((run) => run.font.startsWith('bold'))
}

const size = (run: CanvasText): number => Number(/(\d+)px/u.exec(run.font)?.[1])

/** How wide the canvas's stand-in measures a run: half its size a letter. */
const wide = (run: CanvasText): number => (run.text.length * size(run)) / 2

/** What is left between the score's end and the combo's start. */
const between = ([score, combo]: CanvasText[]): number =>
  combo.x - wide(combo) / 2 - (score.x + wide(score))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the score and the combo on the falling-notes canvas', () => {
  it('keeps the size it has on a phone 390 px wide', () => {
    expect(readouts(390, 3240, 4).map(size)).toEqual([20, 20])
  })

  it.each([
    [320, 385, 4],
    [320, 3240, 12],
    [320, 32400, 12],
    [375, 32400, 12],
    [390, 324000, 88],
  ])(
    'stands a combo clear of the score at %i px: %i and %i',
    (width, score, combo) => {
      const runs = readouts(width, score, combo)

      expect(between(runs)).toBeGreaterThanOrEqual(8)
      // As one line reads: both in one size, and no smaller than the counts
      // at the right.
      expect(size(runs[0])).toBe(size(runs[1]))
      expect(size(runs[0])).toBeGreaterThanOrEqual(13)
    },
  )

  it('holds the score still when a combo comes or goes', () => {
    const [alone] = readouts(320, 3240, 0)
    cleanup()
    const [beside] = readouts(320, 3240, 12)

    expect(beside).toEqual(alone)
  })
})
