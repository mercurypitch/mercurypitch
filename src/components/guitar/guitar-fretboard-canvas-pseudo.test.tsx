// ============================================================
// The falling-tab canvas in the pseudo-language
// ============================================================
//
// The words the canvas draws come through the language layer
// (guitar-room.messages.ts) and are read on every frame, so the frame after
// a change of language has none of them in plain English: the line in the
// middle while a run counts in, is paused or has ended, the score under it,
// and the judgments, those still flying from the frame before as well. The
// combo and the score in the corner are numbers alone, in its own marks.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { TabProps } from './guitar-fretboard-canvas.fixture'
import { judged, readableTab, tabAt } from './guitar-fretboard-canvas.fixture'
import { GuitarFretboardCanvas } from './GuitarFretboardCanvas'

let canvas: ReturnType<typeof readableTab>

/** The words of the next frame: not the strings' names, their keys, the
 *  bars' beats nor the score's number. */
const words = (): string[] =>
  canvas
    .frame()
    .map((run) => run.text)
    .filter((text) => /\p{L}{3}/u.test(text))

beforeEach(() => {
  canvas = readableTab()
  // A frame is told the time, as a browser tells it: a judgment flies for
  // most of a second, over many frames.
  const soon = globalThis.requestAnimationFrame
  vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
    soon(() => {
      draw(performance.now())
    }),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the falling-tab canvas in the pseudo-language', () => {
  it.each<[string, Partial<TabProps>, string[]]>([
    ['counting in', { gameState: () => 'countdown' }, ['GET READY']],
    ['paused', { gameState: () => 'paused' }, ['PAUSED']],
    [
      'at the end of a run',
      { gameState: () => 'finished', score: () => 3240 },
      ['FINISHED', 'Score: 3240'],
    ],
    [
      'over the notes it judges',
      { hitResults: () => judged('perfect', 'great', 'good', 'miss') },
      ['PERFECT', 'GREAT', 'GOOD', 'MISS'],
    ],
  ])('draws nothing in plain English %s', (_, over, english) => {
    render(() => <GuitarFretboardCanvas {...tabAt(over)} />)
    const before = words()
    setAppLocale('en-XA')
    const after = words()

    expect([
      before,
      after.length,
      after.filter((text) => holdsPlain(text)),
    ]).toEqual([english, english.length, []])
  })

  it('writes the numbers of a long run in the marks of the language shown', () => {
    const run = { score: () => 1_240_000, combo: () => 12_400 }
    const numbers = (['playing', 'finished'] as const).map((state) => {
      setAppLocale('en')
      const over = { ...run, gameState: () => state }
      const { unmount } = render(() => (
        <GuitarFretboardCanvas {...tabAt(over)} />
      ))
      setAppLocale('en-XA')
      const drawn = canvas.frame().map((run) => run.text)
      unmount()
      return drawn.filter((text) => /\d{2}/u.test(text))
    })

    expect(numbers.flat().filter((text) => holdsPlain(text, ['x']))).toEqual([])
    expect(numbers.map((drawn) => drawn.length)).toEqual([2, 3])
  })
})
