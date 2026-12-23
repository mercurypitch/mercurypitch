// ============================================================
// What a device calls itself to another, word for word
// ============================================================
//
// The six names one device gives another while they sync, each by the
// browser that has it, held to its whole English. They cross to the other
// device and are drawn there.
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'
import * as deviceTier from '@/lib/device-tier'
import { syncDeviceLabel } from '@/lib/sync/device-label'

const AGENT = {
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  oldIpad:
    'Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  androidPhone:
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  androidTablet:
    'Mozilla/5.0 (Linux; Android 15; Pixel Tablet) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  linux:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
} as const

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('what a device calls itself', () => {
  it.each([
    [AGENT.iphone, 5, 'iPhone'],
    [AGENT.oldIpad, 5, 'iPad'],
    // An iPad says it is a Mac; a Mac has no touch screen.
    [AGENT.mac, 5, 'iPad'],
    [AGENT.mac, 0, 'Computer'],
    [AGENT.androidPhone, 5, 'Android phone'],
    [AGENT.androidTablet, 5, 'Android tablet'],
    [AGENT.linux, 0, 'Computer'],
  ])('%s with %i touches: %s', (userAgent, maxTouchPoints, label) => {
    vi.stubGlobal('navigator', { userAgent, maxTouchPoints })
    expect(syncDeviceLabel()).toBe(label)
  })

  it('is a TV on a television, whatever its browser says', () => {
    vi.spyOn(deviceTier, 'isTvDevice').mockReturnValue(true)
    vi.stubGlobal('navigator', {
      userAgent: AGENT.androidPhone,
      maxTouchPoints: 0,
    })
    expect(syncDeviceLabel()).toBe('TV')
  })
})
