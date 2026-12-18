// ============================================================
// The song bar's seek rail in English, word for word
// ============================================================
//
// What the seek rail under a song says to a screen reader, rendered with
// sample loop points and held to its whole English: each loop marker's
// name, where it sits in beats to two places, and its tip. Written before
// the English moved into messages, and left as it was by the move.

import { render } from '@solidjs/testing-library'
import { describe, expect, it } from 'vitest'
import { LoopSeekRail } from './LoopSeekRail'

/** A rail sixteen beats long with its loop from `a` to `b`, both draggable. */
const railWith = (a: number, b: number) =>
  render(() => (
    <LoopSeekRail
      playheadBeat={() => 0}
      totalBeats={() => 16}
      onSeek={() => undefined}
      loopA={() => a}
      loopB={() => b}
      onMoveLoopA={() => undefined}
      onMoveLoopB={() => undefined}
      testIdPrefix="pin"
    />
  ))

/** A marker's name, its value in words and its tip. */
const said = (marker: Element | null): (string | null)[] => [
  marker?.getAttribute('aria-label') ?? null,
  marker?.getAttribute('aria-valuetext') ?? null,
  marker?.getAttribute('title') ?? null,
]

describe("the seek rail's English", () => {
  it('names each loop marker and says where it sits, in beats', () => {
    const { container } = railWith(1, 6.5)

    expect(
      said(container.querySelector('[data-testid="loop-marker-a"]')),
    ).toEqual([
      'Loop start marker',
      '1.00 beats',
      'Drag to move loop start (A)',
    ])
    expect(
      said(container.querySelector('[data-testid="loop-marker-b"]')),
    ).toEqual(['Loop end marker', '6.50 beats', 'Drag to move loop end (B)'])
    expect(
      container
        .querySelector('[data-testid="pin-seek-rail"]')
        ?.getAttribute('title'),
    ).toBe('Seek')
  })

  it('says a quarter of a beat to two places, and a whole song of them', () => {
    const { container } = railWith(0.25, 12.75)

    expect(
      container
        .querySelector('[data-testid="loop-marker-a"]')
        ?.getAttribute('aria-valuetext'),
    ).toBe('0.25 beats')
    expect(
      container
        .querySelector('[data-testid="loop-marker-b"]')
        ?.getAttribute('aria-valuetext'),
    ).toBe('12.75 beats')
  })
})
