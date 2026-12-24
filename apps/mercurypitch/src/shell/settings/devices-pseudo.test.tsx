// ============================================================
// The Devices screen in the pseudo-language: what is left in English
// ============================================================
//
// Every word the Devices screen writes itself comes through the language
// layer (devices.messages.ts), so a page in the pseudo-language shows none
// of it in plain English: the list's title, the device in hand as a phone,
// an iPad or a tablet, every other device's name and when it was last used,
// Sign out while it signs out and the notice after it, and the note over a
// list that could not be read, with its Try again. What it still shows is
// named where it is asserted: a browser's name and a system's, which stand
// inside messages, so the sweep is the one that reads letter by letter.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions, revokeSession, } from '@/db/services/auth-sessions-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { DevicesScreen } from './DevicesScreen'

vi.mock('@/db/services/auth-sessions-service', () => ({
  fetchSessions: vi.fn(),
  revokeSession: vi.fn(),
}))

const fetchMock = vi.mocked(fetchSessions)
const revokeMock = vi.mocked(revokeSession)

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** Noon on 20 September, in UTC: every "last used" below counts from it. */
const NOW = Date.parse('2026-09-20T12:00:00Z')

/** The browsers and the systems, whose names are the same everywhere. */
const NAMES = [
  'Safari',
  'Firefox',
  'Edge',
  'ChromeOS',
  'Chrome',
  'iPhone',
  'iPad',
  'Mac',
  'Linux',
  'Windows',
  'Android',
]

function session(
  id: string,
  label: string,
  current: boolean,
  lastSeenAt = '2026-09-20T10:00:00Z',
): AuthSession {
  return {
    id,
    provider: 'google',
    label,
    ip: null,
    createdAt: '2026-01-01T10:00:00Z',
    lastSeenAt,
    current,
  }
}

/** Every device, and every way of saying when one was last used. */
const EVERY_DEVICE: AuthSession[] = [
  session('s-1', 'Safari on iPhone', true),
  session('s-2', 'Chrome on Mac', false, '2026-09-20 08:00:00'),
  session('s-3', 'Firefox on Linux', false, '2026-09-19T08:00:00Z'),
  session('s-4', 'Edge on Windows', false, '2026-09-17T12:00:00Z'),
  session('s-5', 'Chrome on Android', false, '2026-08-22T12:00:00Z'),
  session('s-6', 'Safari on iPad', false, '2026-08-21T12:00:00Z'),
  session('s-7', 'Chrome on ChromeOS', false, '2026-07-01T12:00:00Z'),
  session('s-8', 'Unknown device', false, 'not a date'),
  session('s-9', 'iPhone', false, '2026-09-20 08:00:00'),
]

let view: RenderedShell | null = null

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(): Promise<HTMLElement> {
  view = renderShell(() => <DevicesScreen />)
  await settle()
  return view.container
}

/** The first row's name: the device in hand. */
const thisDevice = (root: HTMLElement): string | null | undefined =>
  root.querySelector('[data-device] .mp-set-row__label')?.firstChild
    ?.textContent

beforeEach(() => {
  setAppLocale('en-XA')
  fetchMock.mockReset()
  revokeMock.mockReset()
  setNotifications([])
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  view?.unmount()
  view = null
  setNotifications([])
  vi.useRealTimers()
})

describe('the Devices screen in the pseudo-language', () => {
  it('names every device, and says when it was last used, in the layer’s words, and leaves only the names of browsers and systems', async () => {
    fetchMock.mockResolvedValue(EVERY_DEVICE)
    const root = await open()

    expect(thisDevice(root)).toMatch(PSEUDO)
    expect(plainIn(root, NAMES)).toEqual([])
  })

  it.each([
    ['an iPad', actAsIpad],
    ['an Android tablet', actAsAndroidTablet],
  ])('names %s in hand in the layer’s words', async (_, actAs) => {
    const restore = actAs()
    try {
      fetchMock.mockResolvedValue([session('s-1', 'Safari on iPhone', true)])
      const root = await open()

      expect(thisDevice(root)).toMatch(PSEUDO)
      expect(plainIn(root, NAMES)).toEqual([])
    } finally {
      restore()
    }
  })

  it('signs a device out, and says so, in the layer’s words', async () => {
    fetchMock.mockResolvedValueOnce([
      session('s-1', 'Safari on iPhone', true),
      session('s-2', 'Chrome on Mac', false),
    ])
    fetchMock.mockResolvedValueOnce([session('s-1', 'Safari on iPhone', true)])
    let signedOut: () => void = () => undefined
    revokeMock.mockReturnValue(
      new Promise<void>((resolve) => {
        signedOut = resolve
      }),
    )
    const root = await open()
    const button = root.querySelector<HTMLButtonElement>(
      '[data-device="s-2"] button',
    )
    button?.click()
    await settle()

    expect(button?.textContent).toMatch(PSEUDO)
    expect(plainIn(root, NAMES)).toEqual([])

    signedOut()
    await settle()
    const said = notifications().map(({ message }) => message)
    expect(said).toEqual([expect.stringMatching(PSEUDO)])
    expect(said.filter((line) => holdsPlain(line, NAMES))).toEqual([])
  })

  it('says a list could not be read in the layer’s words', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    const root = await open()

    expect(root.querySelector('[data-testid="devices-retry"]')).not.toBeNull()
    expect(plainIn(root)).toEqual([])
  })
})
