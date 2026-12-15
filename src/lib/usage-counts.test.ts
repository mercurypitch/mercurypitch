// ============================================================
// The anonymous counts' switch: on until the singer turns it off, kept on
// this device across a reload
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as UsageCounts from '@/lib/usage-counts'

type UsageCountsModule = typeof UsageCounts

/** A fresh copy of the module, as a relaunch of the app would load it. */
async function reload(): Promise<UsageCountsModule> {
  vi.resetModules()
  return await import('@/lib/usage-counts')
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('the usage counts switch', () => {
  it('is on for a device that never chose, as the app counted before it existed', async () => {
    const { usageCountsOn } = await reload()

    expect(usageCountsOn()).toBe(true)
  })

  it('turns off and back on at once', async () => {
    const { setUsageCountsOn, usageCountsOn } = await reload()

    setUsageCountsOn(false)
    const off = usageCountsOn()
    setUsageCountsOn(true)

    expect(off).toBe(false)
    expect(usageCountsOn()).toBe(true)
  })

  it('stays off after a reload', async () => {
    const first = await reload()
    first.setUsageCountsOn(false)

    const second = await reload()

    expect(second.usageCountsOn()).toBe(false)
  })

  it('stays on after a reload once turned back on', async () => {
    const first = await reload()
    first.setUsageCountsOn(false)
    first.setUsageCountsOn(true)

    const second = await reload()

    expect(second.usageCountsOn()).toBe(true)
  })

  it('keeps the choice under a key the account settings sync does not carry', async () => {
    // settings-service.ts syncs only keys that start with `pitchperfect_`:
    // the choice is this device's, not the account's.
    const { USAGE_COUNTS_KEY, setUsageCountsOn } = await reload()

    setUsageCountsOn(false)

    expect(USAGE_COUNTS_KEY.startsWith('pitchperfect_')).toBe(false)
    expect(localStorage.getItem(USAGE_COUNTS_KEY)).toBe('off')
  })

  it('keeps the choice for the session when storage refuses the write', async () => {
    const { setUsageCountsOn, usageCountsOn } = await reload()
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    expect(() => setUsageCountsOn(false)).not.toThrow()
    expect(usageCountsOn()).toBe(false)
  })
})
