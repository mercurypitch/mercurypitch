import { describe, expect, it } from 'vitest'
import { createPhoneClock } from './phone-clock'

describe('the phone’s clock', () => {
  it('goes by the quickest message, however late the others are', () => {
    const here = createPhoneClock()
    here(1000, 501_030)
    expect(here(1100, 501_105)).toBe(501_105)
    // This one took 200 ms more on the way.
    expect(here(1200, 501_405)).toBeCloseTo(501_205, 0)
  })

  it('re-syncs after a long silence, and holds steady through latency spikes', () => {
    const here = createPhoneClock()
    expect(here(1000, 501_000)).toBe(501_000)
    // Mic went quiet for 4 s and the phone's monotonic clock froze for 3 s.
    expect(here(2000, 505_000)).toBe(505_000)

    // Latency spikes of 1.3 s and 2.5 s over 20 messages must not shift the base.
    for (const spikeMs of [1300, 2500]) {
      const spiky = createPhoneClock()
      spiky(1000, 501_000)
      let worstErr = 0
      for (let n = 1; n <= 20; n += 1) {
        const sent = 1000 + n * 33
        const mapped = spiky(sent, 500_000 + sent + spikeMs)
        worstErr = Math.max(worstErr, Math.abs(mapped - (500_000 + sent)))
      }
      expect(worstErr, `${spikeMs} ms spike`).toBeLessThan(10)
    }
  })
})
