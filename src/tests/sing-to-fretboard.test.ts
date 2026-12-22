// ── Sing to fretboard: a note sung is the note to find ───────────────
// The real detector listens to a tone made here, at the rate a phone's audio
// runs at, frame by frame.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SingToFretboardState } from '@/features/guitar-practice/SingToFretboardState'
import { createSingToFretboard } from '@/features/guitar-practice/SingToFretboardState'
import type { AudioEngine } from '@/lib/audio-engine'

const RATE = 48_000
const A4 = 440
const A_SHARP4 = 466.16

/** What the microphone hears now: a voice on this pitch, or no one. */
let pitch: number | null = null
let nextFrame: ((now: number) => void) | null = null
let now = 0
let sing: SingToFretboardState
let dispose: () => void

/** Lets the screen draw for `ms`, a frame every 16 ms. */
function forAWhile(ms: number): void {
  const until = now + ms
  while (now < until) {
    now += 16
    vi.advanceTimersByTime(16)
    nextFrame?.(now)
  }
}

const state = (): [string, string] => [sing.phase(), sing.targetNoteName()]

beforeEach(() => {
  vi.useFakeTimers()
  pitch = null
  now = 0
  vi.stubGlobal('requestAnimationFrame', (draw: (now: number) => void) => {
    nextFrame = draw
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    nextFrame = null
  })
  createRoot((end) => {
    dispose = end
    sing = createSingToFretboard({
      getSampleRate: () => RATE,
      getTimeData: () => {
        const heard = pitch
        return Float32Array.from({ length: 2048 }, (_, i) =>
          heard === null ? 0 : 0.3 * Math.sin((2 * Math.PI * heard * i) / RATE),
        )
      },
    } as unknown as AudioEngine)
  })
  sing.start()
})

afterEach(() => {
  dispose()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('sing to fretboard', () => {
  it('asks for the note it hears', () => {
    const before = state()
    pitch = A4
    forAWhile(300)

    expect([before, state(), sing.targetMidi()]).toEqual([
      ['listening', ''],
      ['locked', 'A'],
      69,
    ])
  })

  it('keeps the note that was held when the voice slides off it', () => {
    pitch = A4
    forAWhile(300)
    pitch = A_SHARP4
    forAWhile(64)
    pitch = null
    forAWhile(500)

    expect(state()).toEqual(['locked', 'A'])
  })

  it('gives three quiet seconds to find it, then listens again', () => {
    pitch = A4
    forAWhile(300)
    pitch = null
    forAWhile(2900)
    const waiting = state()
    forAWhile(300)

    expect([waiting, state()]).toEqual([
      ['locked', 'A'],
      ['listening', ''],
    ])
  })

  it('says a note was found while the voice goes on, then listens again', () => {
    pitch = A4
    forAWhile(300)
    const right = sing.handleFretNotePlayed(57)
    forAWhile(1400)
    const found = state()
    forAWhile(150)

    expect([right, found, state(), sing.totalFound()]).toEqual([
      true,
      ['found', 'A'],
      ['listening', ''],
      1,
    ])
  })
})
