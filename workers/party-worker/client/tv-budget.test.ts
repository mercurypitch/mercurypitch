import { describe, expect, it } from 'vitest'
import { computeTvCacheBudget, DEFAULT_TV_CACHE_BYTES, MIN_TV_CACHE_BYTES, } from './tv-budget'

const MIB = 1024 * 1024

describe('tv-budget', () => {
  it('stays conservative on smart TV user agents', () => {
    expect(
      computeTvCacheBudget({
        deviceMemoryGb: 8,
        userAgent:
          'Mozilla/5.0 (SMART-TV; Linux; Tizen 5.5) SamsungBrowser/3.0',
      }),
    ).toBe(MIN_TV_CACHE_BYTES)
    expect(
      computeTvCacheBudget({
        userAgent: 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36',
      }),
    ).toBe(MIN_TV_CACHE_BYTES)
  })

  it('scales up smoothly on standard and high-RAM browsers', () => {
    expect(computeTvCacheBudget({})).toBe(DEFAULT_TV_CACHE_BYTES)
    expect(computeTvCacheBudget({ deviceMemoryGb: 2 })).toBe(64 * MIB)
    expect(computeTvCacheBudget({ deviceMemoryGb: 4 })).toBe(128 * MIB)
    expect(computeTvCacheBudget({ deviceMemoryGb: 8 })).toBe(224 * MIB)
    expect(computeTvCacheBudget({ jsHeapSizeLimit: 4000 * MIB })).toBe(
      224 * MIB,
    )
  })
})
