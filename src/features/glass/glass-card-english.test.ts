// ============================================================
// The shatter card, in English, pinned before its words move
// ============================================================
//
// Every line painted on the card, with where it stands and its size, square
// and tall, for a glass that broke and one that held. Written on the code that
// wrote its English in place, and left as it was by the move into messages.
// What goes out beside the card, and the numbers the room hands it, are
// glass-room-english.test.tsx's.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ShatterCardInput } from './card-renderer'
import { renderShatterCard } from './card-renderer'
import { readableCanvases } from './glass-canvas.fixture'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A glass that broke at the third try, on a second visit. */
const BROKE: ShatterCardInput = {
  targetLabel: 'G#4',
  shatterRep: 3,
  reps: 3,
  bestLockSec: 2.35,
  precisionCents: 12,
  peakResonance: 0.976,
  sinceLine: 'Since Tue: lock +0.8s',
  seed: 7,
}

const lines = (
  over: Partial<ShatterCardInput> = {},
  format: 'square' | 'story' = 'square',
): string[] => {
  const texts = readableCanvases()
  renderShatterCard({ ...BROKE, ...over }, format)
  return texts.map(({ text }) => text)
}

/** The wordmark, the note beside the line, and the address at the foot. */
const card = (note: string, ...own: string[]): string[] => [
  'Mercury',
  'Pitch',
  '  GLASS',
  note,
  ...own,
  'mercurypitch.com/glass',
]

describe('the shatter card', () => {
  it('says on which try the glass broke, and the numbers of it', () => {
    expect(lines()).toEqual(
      card(
        'G#4',
        'SHATTERED ON REP 3',
        'at G#4',
        '3 reps  ·  lock 2.4s  ·  ±12¢  ·  resonance 98%',
        'Since Tue: lock +0.8s',
      ),
    )
  })

  it('says so when it broke at once', () => {
    expect(lines({ shatterRep: 1, reps: 1, sinceLine: null })).toEqual(
      card(
        'G#4',
        'SHATTERED, FIRST TRY',
        'at G#4',
        '1 rep  ·  lock 2.4s  ·  ±12¢  ·  resonance 98%',
      ),
    )
  })

  it('says that the glass held, and leaves out what was not sung', () => {
    expect(
      lines({
        shatterRep: null,
        reps: 0,
        bestLockSec: 0.04,
        precisionCents: null,
        peakResonance: 0,
        sinceLine: null,
      }),
    ).toEqual(
      card(
        'G#4',
        'THE GLASS HELD, THIS TIME',
        'at G#4',
        '0 reps  ·  resonance 0%',
      ),
    )
  })

  it.each([
    [0.05, 'lock 0.1s'],
    [0.35, 'lock 0.3s'],
    [1.25, 'lock 1.3s'],
    [2.25, 'lock 2.3s'],
    [12, 'lock 12.0s'],
  ])('writes a lock of %d seconds as "%s"', (bestLockSec, written) => {
    expect(lines({ bestLockSec })[6]).toBe(
      `3 reps  ·  ${written}  ·  ±12¢  ·  resonance 98%`,
    )
  })

  it.each([
    [-0.2, 'resonance 0%'],
    [0.005, 'resonance 1%'],
    [0.995, 'resonance 100%'],
    [1.4, 'resonance 100%'],
  ])('writes a resonance of %d as "%s"', (peakResonance, written) => {
    expect(lines({ peakResonance })[6]).toBe(
      `3 reps  ·  lock 2.4s  ·  ±12¢  ·  ${written}`,
    )
  })

  it('paints each line in its place, square and tall', () => {
    const texts = readableCanvases()
    renderShatterCard(BROKE, 'square')
    renderShatterCard(BROKE, 'story')
    expect(texts.map(({ x, y, px }) => [x, y, px])).toEqual([
      // Square. The three words of the name stand in the middle together.
      [368.5, 86, 42],
      [515.5, 86, 42],
      [620.5, 86, 26],
      [818, 422, 34],
      [540, 754, 72],
      [540, 812, 40],
      [540, 882, 38],
      [540, 938, 32],
      [540, 1004, 32],
      // Tall.
      [368.5, 150, 42],
      [515.5, 150, 42],
      [620.5, 150, 26],
      [898, 675, 34],
      [540, 1176, 72],
      [540, 1234, 40],
      [540, 1304, 38],
      [540, 1360, 32],
      [540, 1844, 32],
    ])
  })
})
