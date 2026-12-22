// ============================================================
// A device's name, in the language of the one that shows it
// ============================================================
//
// A device sends its name in English and says what it is beside it. The far
// one may speak another language, or run an app that knows fewer kinds, or
// more. The six names themselves are device-label-english.test.ts's.

import { describe, expect, it, vi } from 'vitest'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import { withLocale } from '@/lib/i18n/testing'
import type { SyncDevice } from '@/lib/sync/device-label'
import { syncDevice, syncDeviceName } from '@/lib/sync/device-label'
import { SYNC_DEVICE_ENGLISH } from '@/lib/sync/device-label.messages'

describe('the kinds two devices share', () => {
  it('are these, and keep their names', () => {
    expect(Object.keys(SYNC_DEVICE_ENGLISH.device.cases)).toEqual([
      'tv',
      'iphone',
      'ipad',
      'android-phone',
      'android-tablet',
      'computer',
      'unknown',
    ])
  })

  it('go beside the name in English, whatever this device speaks', () => {
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Safari',
      maxTouchPoints: 5,
    })
    expect(withLocale('en-XA', syncDevice)).toEqual({
      label: 'Android phone',
      kind: 'android-phone',
    })
    vi.unstubAllGlobals()
  })
})

describe('the far device’s name', () => {
  it.each<[string, SyncDevice, string, string]>([
    [
      'its kind, where this app knows it',
      { label: 'Android phone', kind: 'android-phone' },
      'Android phone',
      pseudoLocalize('Android phone'),
    ],
    [
      'its name alone, from an older app',
      { label: 'Computer' },
      'Computer',
      pseudoLocalize('Computer'),
    ],
    [
      'a kind of a later app, under a name this one knows',
      { label: 'TV', kind: 'tv-stick' },
      'TV',
      pseudoLocalize('TV'),
    ],
    [
      'a kind and a name this app does not know',
      { label: 'Watch', kind: 'watch' },
      'Watch',
      'Watch',
    ],
    [
      'a kind that every object has',
      { label: 'Kitchen tablet', kind: 'toString' },
      'Kitchen tablet',
      'Kitchen tablet',
    ],
  ])('is drawn from %s', (_name, device, english, other) => {
    expect(syncDeviceName(device)).toBe(english)
    expect(withLocale('en-XA', () => syncDeviceName(device))).toBe(other)
  })
})
