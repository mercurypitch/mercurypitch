// ============================================================
// The falling-tab canvas in English, word for word
// ============================================================
//
// What the Guitar room's Practice view draws over the strings, held to its
// whole English, and to where and how each word stands: the line in the
// middle while a run counts in, is paused or has ended, with the score under
// it, in the two sizes a phone and a wide screen have, and the judgment that
// flies up beside the play line for each note hit or missed. Written before
// the English moved into messages, and left as it was by the move.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CanvasText } from '@/components/falling-notes-canvas.fixture'
import type { TabProps } from './guitar-fretboard-canvas.fixture'
import { judged, readableTab, tabAt } from './guitar-fretboard-canvas.fixture'
import { GuitarFretboardCanvas } from './GuitarFretboardCanvas'

let canvas: ReturnType<typeof readableTab>

/** The words of the canvas's first frame, with where and how they stand: not
 *  the strings' names, their keys, the bars' beats nor the score's number. */
function drawn(over: Partial<TabProps> = {}): CanvasText[] {
  render(() => <GuitarFretboardCanvas {...tabAt(over)} />)
  return canvas.frame().filter((run) => /\p{L}{3}/u.test(run.text))
}

beforeEach(() => {
  canvas = readableTab()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the falling-tab canvas's English", () => {
  it.each([
    ['countdown', 'GET READY'],
    ['paused', 'PAUSED'],
  ])('says in the middle what a run waits for: %s', (state, line) => {
    expect(drawn({ gameState: () => state })).toEqual([
      {
        text: line,
        font: 'bold 32px monospace',
        align: 'center',
        x: 195,
        y: 300,
      },
    ])
  })

  it('says a run has ended, with its score under that', () => {
    expect(drawn({ gameState: () => 'finished', score: () => 3240.7 })).toEqual(
      [
        {
          text: 'FINISHED',
          font: 'bold 32px monospace',
          align: 'center',
          x: 195,
          y: 300,
        },
        {
          text: 'Score: 3240',
          font: '14px monospace',
          align: 'center',
          x: 195,
          y: 340,
        },
      ],
    )
  })

  it('says the same larger on a wide screen', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(812)

    expect(drawn({ gameState: () => 'finished' })).toEqual([
      {
        text: 'FINISHED',
        font: 'bold 48px monospace',
        align: 'center',
        x: 406,
        y: 300,
      },
      {
        text: 'Score: 0',
        font: '18px monospace',
        align: 'center',
        x: 406,
        y: 340,
      },
    ])
  })

  it('judges each note hit or missed beside the play line', () => {
    const said = drawn({
      gameState: () => 'playing',
      hitResults: () => judged('perfect', 'great', 'good', 'miss'),
    })

    expect(said.map(({ text, font, align }) => [text, font, align])).toEqual([
      ['PERFECT', 'bold 16px monospace', 'left'],
      ['GREAT', 'bold 16px monospace', 'left'],
      ['GOOD', 'bold 16px monospace', 'left'],
      ['MISS', 'bold 16px monospace', 'left'],
    ])
  })

  it('says nothing else while a run plays, nor before one', () => {
    const playing = drawn({
      gameState: () => 'playing',
      score: () => 480,
      combo: () => 12,
    })
    cleanup()

    expect([playing, drawn()]).toEqual([[], []])
  })
})
