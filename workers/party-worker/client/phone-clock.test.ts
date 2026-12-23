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
})
