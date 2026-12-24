import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicState } from '../src/protocol'
import { hidesTvPage, phone } from './guest-state'
import { saveSession } from './tv-saved'

const CODE = 'ABCD2345'

function tvIs(tvOnline: boolean, tvBehind: boolean): void {
  phone.party = { code: CODE, tvOnline, tvBehind } as PublicState
}

describe('a phone page that hides the TV page', () => {
  const screen = { width: 390, height: 844 }

  beforeEach(() => {
    const kept = new Map<string, string>()
    Object.assign(screen, { width: 390, height: 844 })
    vi.stubGlobal('window', {
      screen,
      localStorage: {
        getItem: (key: string) => kept.get(key) ?? null,
        setItem: (key: string, value: string) => kept.set(key, value),
        removeItem: (key: string) => kept.delete(key),
      },
    })
  })
  afterEach(() => {
    phone.party = null
    vi.unstubAllGlobals()
  })

  it('is in the same browser, and the TV page is behind it or gone', () => {
    saveSession({ code: CODE, tvToken: 'tv', hostToken: 'host' })
    expect(hidesTvPage()).toBe(false)
    tvIs(true, false)
    expect(hidesTvPage()).toBe(false)
    tvIs(true, true)
    expect(hidesTvPage()).toBe(true)
    tvIs(false, false)
    expect(hidesTvPage()).toBe(true)
  })

  it('is on a phone: a computer has room for both', () => {
    saveSession({ code: CODE, tvToken: 'tv', hostToken: 'host' })
    tvIs(true, true)
    expect(hidesTvPage()).toBe(true)
    Object.assign(screen, { width: 1920, height: 1080 })
    expect(hidesTvPage()).toBe(false)
  })

  it('is no phone of its own, and not one that ran another party', () => {
    tvIs(true, true)
    expect(hidesTvPage()).toBe(false)
    saveSession({ code: 'EFGH6789', tvToken: 'tv', hostToken: 'host' })
    expect(hidesTvPage()).toBe(false)
  })
})
