// ============================================================
// The Ear Quiz's tune: a row a playing, and only the moved note marked
// ============================================================

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RoomBeat } from '@/features/ear-lab/stage-room'
import { RoomContext } from '../room-context'
import type { LitTuneProps } from './LitTune'
import { LitTune, tuneNoteX } from './LitTune'

// Stills: every beat is drawn as it ends, so a reveal is whole at once.
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))

afterEach(cleanup)

const FIRST = [1, 3, 5, 4]
const SECOND = [1, 6, 5, 4]

function stage(
  props: Partial<LitTuneProps> = {},
  beat: RoomBeat = 'answer',
): HTMLElement {
  const [now] = createSignal(beat)
  const Tune = (): JSX.Element => (
    <RoomContext.Provider
      value={{
        beat: now,
        verdict: () => null,
        sounding: () => false,
        running: () => true,
        ritual: () => false,
        askCalibration: () => undefined,
        tapped: () => undefined,
      }}
    >
      <LitTune
        first={FIRST}
        second={SECOND}
        sounding={0}
        pass={1}
        revealed={false}
        {...props}
      />
    </RoomContext.Provider>
  )
  return render(Tune).container
}

/** Each orb of a playing's row, as [note, x, y]. */
const orbs = (root: HTMLElement, row: 1 | 2): number[][] =>
  [...root.querySelectorAll(`[data-row="${row}"]`)].map((el) => {
    const at = /translate\(([\d.]+) ([\d.]+)\)/u.exec(
      el.querySelector('g')?.getAttribute('transform') ?? '',
    )
    return [
      Number(el.getAttribute('data-note')),
      Number(at?.[1]),
      Number(at?.[2]),
    ]
  })

const lit = (root: HTMLElement): string[] =>
  [...root.querySelectorAll('[data-sounding]')].map(
    (el) => `${el.getAttribute('data-row')}:${el.getAttribute('data-note')}`,
  )

describe('the tune on its orbs', () => {
  it('stands each note over its own pad, in a row a playing', () => {
    const root = stage()
    // Four pads between the stage's 16 px margins, 358 px in all.
    const pads = [0, 1, 2, 3].map(
      (i) => Math.round((16 + (i + 0.5) * 89.5) * 10) / 10,
    )
    expect(orbs(root, 1).map(([, x]) => x)).toEqual(pads)
    expect(orbs(root, 2).map(([, x]) => x)).toEqual(pads)
    expect(tuneNoteX(0, 9)).toBeCloseTo(35.9, 1)
  })

  it('lights the first row for the first playing and the second for the next', () => {
    expect(lit(stage({ sounding: 2, pass: 1 }, 'listen'))).toEqual(['1:2'])
    cleanup()
    expect(lit(stage({ sounding: 3, pass: 2 }, 'listen'))).toEqual(['2:3'])
  })

  it('names its rows while they are two, and not once they are one', () => {
    const rows = (root: HTMLElement): (string | null)[] =>
      [...root.querySelectorAll('[data-part="playing"]')].map(
        (el) => el.textContent,
      )
    expect(rows(stage({ sounding: 1 }, 'listen'))).toEqual([
      'First time',
      'Second time',
    ])
    cleanup()
    expect(rows(stage({ revealed: true }, 'reveal'))).toEqual([])
  })

  it('keeps both rows level until the answer, so the eye has nothing', () => {
    for (const row of [1, 2] as const) {
      const heights = orbs(stage({ sounding: 2 }, 'listen'), row)
      expect(new Set(heights.map(([, , y]) => y)).size).toBe(1)
      cleanup()
    }
    expect(stage().querySelector('[data-moved]')).toBeNull()
  })

  it('lays the rows over each other at the reveal, and marks the one that differs', () => {
    const root = stage({ revealed: true }, 'reveal')
    const [first, second] = [orbs(root, 1), orbs(root, 2)]
    const apart = first.filter(([, , y], i) => y !== second[i][2])
    expect(apart.map(([note]) => note)).toEqual([2])
    const moved = [...root.querySelectorAll('[data-moved]')]
    expect(moved.map((el) => el.getAttribute('data-note'))).toEqual(['2'])
    // It went up the scale, and its old place is left under it.
    const was = root.querySelector('[data-part="was"]')
    expect(Number(was?.getAttribute('cy'))).toBeGreaterThan(second[1][2])
    expect(root.querySelector('[data-part="moved"]')?.textContent).toBe(
      'moved up',
    )
  })

  it("ends the word over a first or last note before the screen's edge", () => {
    const first = [1, 3, 5, 4, 3, 2, 1, 3, 1]
    /** The word's own end and place, for a tune whose `i`th note moved. */
    const word = (i: number): (string | null | undefined)[] => {
      cleanup()
      const second = first.map((degree, at) => (at === i ? degree + 2 : degree))
      const moved = stage(
        { first, second, revealed: true },
        'reveal',
      ).querySelector('[data-part="moved"]')
      return [moved?.getAttribute('text-anchor'), moved?.getAttribute('x')]
    }
    expect(word(0)).toEqual(['start', '12'])
    expect(word(4)).toEqual(['middle', '195'])
    expect(word(8)).toEqual(['end', '378'])
  })

  it('says which note is sounding, and then which moved and how', () => {
    const name = (root: HTMLElement): string | null | undefined =>
      root.querySelector('svg')?.getAttribute('aria-label')
    expect(name(stage())).toBe('A tune of 4 notes in two rows, one a playing')
    expect(name(stage({ sounding: 2, pass: 1 }, 'listen'))).toBe(
      'A tune of 4 notes, the first time, note 2 sounding',
    )
    expect(name(stage({ sounding: 3, pass: 2 }, 'listen'))).toBe(
      'A tune of 4 notes, the second time, note 3 sounding',
    )
    expect(name(stage({ revealed: true }, 'reveal'))).toBe(
      "The tune's 4 notes: note 2 moved up",
    )
    expect(
      name(stage({ revealed: true, second: [1, 3, 5, 2] }, 'reveal')),
    ).toBe("The tune's 4 notes: note 4 moved down")
  })
})
