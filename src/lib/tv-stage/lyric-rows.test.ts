// ============================================================
// TV stage lyric rows — what of a row's two looks a frame stamps
// ============================================================

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlacedRow } from './lyric-rows'
import { drawLyricRow } from './lyric-rows'
import { recordingContext, recordingSprites } from './recording-context.fixture'
import { createStills } from './stills'

/** Three words of 100 pixels, 20 apart, from x = 200. */
const ROW: PlacedRow = {
  slot: 'row:0',
  row: {
    width: 340,
    pieces: ['one', 'two', 'three'].map((text, word) => ({
      text,
      word,
      x: word * 120,
      width: 100,
      offset: 0,
      wordWidth: 100,
    })),
  },
  left: 200,
  y: 500,
  px: 40,
  ellipsisX: null,
  width: 340,
}
/** Each look of the row is this tall. */
const TALL = 80

let stills = createStills(recordingSprites().factory)
beforeEach(() => {
  stills = createStills(recordingSprites().factory)
})

interface Stamp {
  readonly from: number
  readonly to: number
  readonly isLit: boolean
  readonly alpha: number
}

/** A frame with the words lit this far: the words written, and the stamps. */
function frame(
  fills: readonly number[],
  lit: string | null = '#fc0',
  placed = ROW,
) {
  const { ctx, texts } = recordingContext()
  const stamps: Stamp[] = []
  ctx.drawImage = vi.fn((_: unknown, ...at: number[]) => {
    const [, sy, , , x, , w] = at
    const isLit = sy >= TALL
    stamps.push({ from: x, to: x + w, isLit, alpha: ctx.globalAlpha })
  }) as unknown as typeof ctx.drawImage
  const fill = (word: number): number => fills[word]
  stills.frame()
  drawLyricRow(ctx, stills, placed, { weight: 700, color: '#fff', lit, fill })
  return { texts: texts.map(({ text }) => text), stamps }
}

describe('a row of a line', () => {
  it('is written word by word at first, the one under way twice', () => {
    expect(frame([1, 0.5, 0])).toEqual({
      texts: ['one', 'two', 'two', 'three'],
      stamps: [],
    })
  })

  it('is stamped in one look up to the voice, and in the other from there on', () => {
    frame([0, 0, 0])
    expect(frame([0, 0, 0])).toEqual({
      texts: [],
      stamps: [{ from: 180, to: 560, isLit: false, alpha: 1 }],
    })
    // Cut between two words, where neither has ink.
    expect(frame([1, 0, 0]).stamps).toEqual([
      { from: 180, to: 310, isLit: true, alpha: 1 },
      { from: 310, to: 560, isLit: false, alpha: 1 },
    ])
    expect(frame([1, 1, 1]).stamps).toEqual([
      { from: 180, to: 560, isLit: true, alpha: 1 },
    ])
  })

  it('lights the word under way as far as it is sung, to a part of a pixel', () => {
    frame([0, 0, 0])
    expect(frame([1, 0.2525, 0]).stamps).toEqual([
      { from: 180, to: 310, isLit: true, alpha: 1 },
      { from: 310, to: 560, isLit: false, alpha: 1 },
      { from: 320, to: 345, isLit: true, alpha: 1 },
      { from: 345, to: 346, isLit: true, alpha: expect.closeTo(0.25, 6) },
    ])
  })

  it('is written anew for the next line, also where that is as wide', () => {
    const words = ['two', 'three', 'one']
    const pieces = ROW.row.pieces.map((piece, at) => ({
      ...piece,
      text: words[at],
    }))
    const next = { ...ROW, row: { ...ROW.row, pieces } }
    frame([0, 0, 0])
    expect(frame([0, 0, 0]).texts).toEqual([])
    expect(frame([0, 0, 0], '#fc0', next).texts).toEqual(words)
  })

  it('has one look while it only waits', () => {
    frame([0, 0, 0], null)
    const { stamps } = frame([0, 0, 0], null)
    expect(stamps).toEqual([{ from: 180, to: 560, isLit: false, alpha: 1 }])
  })
})
