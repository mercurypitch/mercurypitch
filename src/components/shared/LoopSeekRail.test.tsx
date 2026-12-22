// The song bar's seek rail: how far its line runs as the song plays.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { LoopSeekRail } from './LoopSeekRail'

afterEach(cleanup)

/** The width of the line on a rail sixteen beats long, at `beat`. */
function lineAt(beat: number): string {
  const { container } = render(() => (
    <LoopSeekRail
      playheadBeat={() => beat}
      totalBeats={() => 16}
      onSeek={() => undefined}
      testIdPrefix="line"
    />
  ))
  const rail = container.querySelector('[data-testid="line-seek-rail"]')
  return (rail?.firstElementChild as HTMLElement).style.width
}

describe("the seek rail's line", () => {
  it('runs from its start to where it is', () => {
    expect(lineAt(-2)).toBe('0%')
    expect(lineAt(4)).toBe('25%')
  })

  it('ends where the song ends, while its last note still sounds', () => {
    // The playhead goes on past the last beat, and the line ran on with it,
    // over the time at the rail's right.
    expect(lineAt(16.6)).toBe('100%')
  })
})
