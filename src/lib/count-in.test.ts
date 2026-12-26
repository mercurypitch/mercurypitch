// ============================================================
// Count-in: four full-second beats, paint-synced and mic-gated
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COUNT_IN_BEAT_MS, COUNT_IN_BEAT_SEC, COUNT_IN_BEATS, COUNT_IN_SEC, countInBeatAt, runCountIn, } from './count-in'

describe('countInBeatAt', () => {
  it('uses four one-second beats as the shared rule', () => {
    expect(COUNT_IN_BEATS).toBe(4)
    expect(COUNT_IN_BEAT_SEC).toBe(1)
    expect(COUNT_IN_BEAT_MS).toBe(1000)
    expect(COUNT_IN_SEC).toBe(4)
  })

  it('maps four full seconds before 0 to 4, 3, 2, 1 and null outside', () => {
    expect(
      [-4.01, -4, -3.01, -3, -2.01, -2, -1.01, -1, -0.01, 0, 0.5].map((at) =>
        countInBeatAt(at),
      ),
    ).toEqual([null, 4, 4, 3, 3, 2, 2, 1, 1, null, null])
  })
})

describe('runCountIn', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('refuses to start when the microphone is not ready', async () => {
    const beats: Array<number | null> = []

    const done = await runCountIn({
      micReady: () => false,
      onBeat: (beat) => beats.push(beat),
    })

    expect(done).toBe(false)
    expect(beats).toEqual([])
  })

  it('counts 4, 3, 2, 1 for a full second each, then resolves at once', async () => {
    const seen: Array<{ beat: number | null; at: number }> = []
    let finished = false
    const start = Date.now()

    const promise = runCountIn({
      onBeat: (beat) => seen.push({ beat, at: Date.now() - start }),
      afterPaint: async () => true,
    }).then((ok) => {
      finished = ok
      return ok
    })

    await Promise.resolve()
    expect(seen).toEqual([{ beat: 4, at: 0 }])

    await vi.advanceTimersByTimeAsync(999)
    expect(seen).toEqual([{ beat: 4, at: 0 }])

    await vi.advanceTimersByTimeAsync(1)
    expect(seen.at(-1)).toEqual({ beat: 3, at: 1000 })

    await vi.advanceTimersByTimeAsync(1000)
    expect(seen.at(-1)).toEqual({ beat: 2, at: 2000 })

    await vi.advanceTimersByTimeAsync(1000)
    expect(seen.at(-1)).toEqual({ beat: 1, at: 3000 })

    await vi.advanceTimersByTimeAsync(999)
    expect(finished).toBe(false)
    expect(seen.at(-1)).toEqual({ beat: 1, at: 3000 })

    await vi.advanceTimersByTimeAsync(1)
    expect(await promise).toBe(true)
    expect(seen).toEqual([
      { beat: 4, at: 0 },
      { beat: 3, at: 1000 },
      { beat: 2, at: 2000 },
      { beat: 1, at: 3000 },
      { beat: null, at: 4000 },
    ])
  })

  it('gives the first number a full second after paint even on a slow phone', async () => {
    // Arrange: simulate a phone whose first paint takes 650 ms before the
    // second requestAnimationFrame lands.
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', () => {})

    const seen: Array<{ beat: number | null; at: number }> = []
    const start = Date.now()
    const promise = runCountIn({
      onBeat: (beat) => seen.push({ beat, at: Date.now() - start }),
    })

    // "4" is put in the DOM immediately, and 650 ms pass before paint finishes.
    expect(seen).toEqual([{ beat: 4, at: 0 }])
    await vi.advanceTimersByTimeAsync(600)
    // Frame 1 runs before paint; beat 4's clock still has not started.
    frames.shift()?.(600)
    await vi.advanceTimersByTimeAsync(50)
    expect(seen).toEqual([{ beat: 4, at: 0 }])
    // Frame 2 lands after paint at t = 650 ms: NOW beat 4's 1000 ms begins.
    frames.shift()?.(650)

    // At t = 1649 ms (999 ms after paint), "4" is still on screen.
    await vi.advanceTimersByTimeAsync(999)
    expect(seen).toEqual([{ beat: 4, at: 0 }])

    // At t = 1650 ms (a full 1000 ms after paint), "3" arrives.
    await vi.advanceTimersByTimeAsync(1)
    expect(seen.at(-1)).toEqual({ beat: 3, at: 1650 })

    await vi.advanceTimersByTimeAsync(3000)
    expect(await promise).toBe(true)
    expect(seen).toEqual([
      { beat: 4, at: 0 },
      { beat: 3, at: 1650 },
      { beat: 2, at: 2650 },
      { beat: 1, at: 3650 },
      { beat: null, at: 4650 },
    ])
  })

  it('stops cleanly and clears the number when aborted mid-count or during paint', async () => {
    // Abort during paint wait.
    const frames: FrameRequestCallback[] = []
    const cancelled: number[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => cancelled.push(id))

    const paintAbort = new AbortController()
    const paintBeats: Array<number | null> = []
    const paintRun = runCountIn({
      onBeat: (beat) => paintBeats.push(beat),
      signal: paintAbort.signal,
    })
    paintAbort.abort()
    expect(await paintRun).toBe(false)
    expect(cancelled).toEqual([1])
    expect(paintBeats).toEqual([4, null])

    // Abort mid-count on beat 3.
    const midAbort = new AbortController()
    const midBeats: Array<number | null> = []
    const midRun = runCountIn({
      onBeat: (beat) => midBeats.push(beat),
      signal: midAbort.signal,
      afterPaint: async () => true,
    })
    await vi.advanceTimersByTimeAsync(1400)
    expect(midBeats).toEqual([4, 3])
    midAbort.abort()
    expect(await midRun).toBe(false)
    await vi.advanceTimersByTimeAsync(5000)
    expect(midBeats).toEqual([4, 3, null])
  })
})
