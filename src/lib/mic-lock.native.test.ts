// ── The microphone's lock in the phone app ───────────────────────────
//
// The app is one page. Closed or reloaded with the microphone on, it leaves
// its record behind, and it was told for six seconds that the microphone was
// "open in another tab".

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: true }))
vi.mock('./native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import { claimMicLock, micLockStatus, micLockTabId, readMicLock, requestMicHandoff, resetMicLockForTests, } from './mic-lock'

const KEY = 'mercurypitch_mic_holder'

/** What the page before this one wrote a second before it went. */
const leaveRecord = (): void => {
  localStorage.setItem(
    KEY,
    JSON.stringify({
      tabId: 'the-page-before',
      label: 'Mercury Pitch',
      at: Date.now() - 1000,
    }),
  )
}

describe('mic lock in the app', () => {
  beforeEach(() => {
    build.native = true
    resetMicLockForTests()
  })
  afterEach(() => resetMicLockForTests())

  it('takes the microphone at once from a page that is gone', () => {
    leaveRecord()

    expect(micLockStatus()).toBe('free')
    expect(readMicLock()).toBeNull()
    expect(claimMicLock()).toEqual({ outcome: 'granted' })
    expect(micLockStatus()).toBe('mine')
    expect(readMicLock()?.tabId).toBe(micLockTabId)
  })

  it('asks nobody to hand it over', async () => {
    leaveRecord()

    await expect(requestMicHandoff()).resolves.toBe(true)
    expect(micLockStatus()).toBe('mine')
  })

  it('leaves the website asking the other tab', () => {
    build.native = false
    leaveRecord()

    expect(micLockStatus()).toBe('other')
    expect(claimMicLock().outcome).toBe('held-elsewhere')
  })
})
