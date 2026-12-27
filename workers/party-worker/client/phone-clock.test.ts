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

  it('re-syncs after a long silence or a paused phone clock', () => {
    const here = createPhoneClock()
    expect(here(1000, 501_000)).toBe(501_000)
    // Mic went quiet for 4 s and the phone's monotonic clock froze for 3 s.
    expect(here(2000, 505_000)).toBe(505_000)

    // Shorter freeze (2 s) without a long silence: a steady shift over several
    // messages snaps back instead of staying seconds behind.
    const frozen = createPhoneClock()
    frozen(1000, 501_000)
    // One lone late packet still gets smoothed.
    expect(frozen(1033, 502_500)).toBeCloseTo(501_033, 0)
    expect(frozen(1066, 501_066)).toBe(501_066)
    let mapped = 0
    for (let n = 1; n <= 12; n += 1) {
      mapped = frozen(1066 + n * 33, 503_066 + n * 33)
    }
    expect(mapped).toBeCloseTo(503_066 + 12 * 33, 0)
  })
})
