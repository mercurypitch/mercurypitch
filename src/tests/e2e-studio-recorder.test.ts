// ============================================================
// The Studio specs' recorder: copies of the output, laid end to end
// ============================================================
//
// `recordOutput` copies the analyser every 100 ms and places each copy by the
// audio clock. The audio thread fills the analyser first and moves the clock
// on after, so a copy taken between the two is one quantum, 128 frames, newer
// than the clock says. It was placed that much early and disagreed with the
// copies beside it, and studio-comp.spec.ts failed on a recording that had
// lost nothing ("Two captures disagree at frame 1261132", 1 January 2027).
//
// The page here is a sound that is known, a clock, and an analyser that may
// be ahead of it.

import type { Page } from '@playwright/test'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordOutput } from '@/e2e/helpers/studio-output-capture'

const RATE = 12_800
const QUANTUM = 128
/** What the analyser holds, and how far the clock goes between two copies. */
const HELD = 4096
const STEP = RATE / 10

/** One frame of a noise: no two stretches of it are alike. */
const noise = (frame: number): number =>
  Math.fround(((Math.imul(frame + 1, 2654435761) >>> 8) / 2 ** 24) * 2 - 1)

let sound: (frame: number) => number
let clock: number
let ahead: number

const page = {
  evaluate: async (run: (arg: unknown) => unknown, arg: unknown) => run(arg),
} as unknown as Page

/** 100 ms on, or `frames`: a copy, with the analyser `by` frames ahead of the clock. */
function copied(by = 0, frames = STEP): void {
  clock += frames
  ahead = by
  vi.advanceTimersByTime(100)
}

const recorder = () => window.__studioCapture!.recorder!

/** The frames the recording holds that are not the sound's at that place. */
function misplaced(): number {
  const { ring, oldest, filled } = recorder()
  let wrong = 0
  for (let frame = oldest; frame < filled; frame++)
    if (ring[frame % ring.length] !== sound(frame)) wrong++
  return wrong
}

beforeEach(() => {
  vi.useFakeTimers()
  sound = noise
  clock = RATE
  ahead = 0
  window.__studioCapture = {
    context: {
      sampleRate: RATE,
      get currentTime() {
        return clock / RATE
      },
    },
    analyser: {
      fftSize: HELD,
      getFloatTimeDomainData(part: Float32Array) {
        const start = clock + ahead - HELD
        for (let i = 0; i < part.length; i++) part[i] = sound(start + i)
      },
    },
  } as unknown as NonNullable<typeof window.__studioCapture>
})

afterEach(() => {
  window.clearInterval(window.__studioCapture?.recorder?.timer)
  delete window.__studioCapture
  vi.useRealTimers()
})

describe('a copy taken before the clock moved on', () => {
  it('stands where its sound belongs, a quantum later than the clock says', async () => {
    await recordOutput(page)
    copied()
    copied(QUANTUM)
    copied()

    expect(recorder().faults).toEqual([])
    expect(misplaced()).toBe(0)
  })

  it('is set right by the next one, where it shared only silence with the last', async () => {
    const from = RATE + STEP + 300
    sound = (frame) => (frame < from ? 0 : noise(frame))
    await recordOutput(page)
    copied()
    copied(QUANTUM)
    expect(misplaced()).toBeGreaterThan(0)
    copied()

    expect(recorder().faults).toEqual([])
    expect(misplaced()).toBe(0)
  })

  it('is set right by the next one, where it was the first', async () => {
    ahead = QUANTUM
    await recordOutput(page)
    copied()
    copied()

    expect(recorder().faults).toEqual([])
    expect(misplaced()).toBe(0)
  })
})

describe('a recording that is not whole', () => {
  it('still says where two copies differ that no quantum brings together', async () => {
    await recordOutput(page)
    copied(QUANTUM / 2)

    expect(recorder().faults).toEqual([
      { kind: 'disagree', at: RATE + STEP - HELD, frames: HELD - STEP },
    ])
  })

  it('still says what it lacks between two copies too far apart', async () => {
    await recordOutput(page)
    copied(0, HELD + STEP)

    expect(recorder().faults).toEqual([{ kind: 'gap', at: RATE, frames: STEP }])
  })
})
