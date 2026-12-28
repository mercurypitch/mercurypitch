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

  it('re-syncs after a phone sleep, and holds steady through 3+ s network spikes and stalls', () => {
    // 10 s sleep with frozen phone clock re-syncs immediately.
    const sleptLong = createPhoneClock()
    expect(sleptLong(1000, 501_000)).toBe(501_000)
    expect(sleptLong(1020, 511_020)).toBe(511_020)

    // Shorter 4 s sleep with 3 s frozen clock re-syncs once the new offset holds.
    const sleptShort = createPhoneClock()
    expect(sleptShort(1000, 501_000)).toBe(501_000)
    let mapped = 0
    for (let n = 0; n < 200; n += 1) {
      const sent = 2000 + n * 33
      const arrived = 505_000 + n * 33
      mapped = sleptShort(sent, arrived)
    }
    expect(Math.abs(mapped - (505_000 + 199 * 33))).toBeLessThan(10)

    // Sustained latency spikes of 1.3 s, 2.5 s, and 3.0 s (lasting 4 s) must not shift the base.
    for (const spikeMs of [1300, 2500, 3000]) {
      const spiky = createPhoneClock()
      spiky(1000, 501_025)
      let worstErr = 0
      for (let n = 1; n <= 120; n += 1) {
        const sent = 1000 + n * 33
        const arrived = 500_000 + sent + 25 + spikeMs
        const placed = spiky(sent, arrived)
        worstErr = Math.max(worstErr, Math.abs(placed - (500_000 + sent + 25)))
      }
      expect(worstErr, `${spikeMs} ms spike`).toBeLessThan(20)
    }

    // 3.1 s network stall followed by a buffered burst must not shift the base.
    const stalled = createPhoneClock()
    stalled(1000, 501_025)
    let stallErr = 0
    for (let n = 1; n <= 90; n += 1) {
      const sent = 1000 + n * 33
      const arrived = 501_025 + 3100 + n
      const placed = stalled(sent, arrived)
      stallErr = Math.max(stallErr, Math.abs(placed - (500_000 + sent + 25)))
    }
    expect(stallErr).toBeLessThan(20)

    // 10 s sleep with running phone clock and 1.8 s slow wake packet must not shift the base.
    const slowWake = createPhoneClock()
    slowWake(1000, 501_025)
    const wakePlaced = slowWake(11_000, 511_025 + 1800)
    expect(Math.abs(wakePlaced - 511_025)).toBeLessThan(20)

    // A second quiet gap while a new offset is being held must not reset the wait.
    const twoGaps = createPhoneClock()
    twoGaps(0, 500_025)
    // 5 s frozen sleep -> wakes at t=5000 with sent=0 (pending starts at 505_025).
    twoGaps(0, 505_025)
    // 3 s of normal readings (still < 4.5 s hold).
    for (let t = 33; t <= 3000; t += 33) twoGaps(t, 505_025 + t)
    // 3.1 s quiet breath -> resumes at 511_125 (6.1 s since pending started >= 4.5 s).
    const afterBreath = twoGaps(6100, 511_125)
    expect(Math.abs(afterBreath - 511_125)).toBeLessThan(20)
  })
})
