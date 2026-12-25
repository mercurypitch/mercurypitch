// ============================================================
// The Devices screen in English, word for word
// ============================================================
//
// The words the Devices screen builds with values, held to their whole
// English: the device in hand named as a phone, an iPad or an Android
// tablet, the line under it, when every other device was last used, a
// device signed out, and the note over a list that could not be read,
// whose words follow its bold lead. Written before the English moved into
// messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions, revokeSession, } from '@/db/services/auth-sessions-service'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { DevicesScreen, lastUsed } from './DevicesScreen'

vi.mock('@/db/services/auth-sessions-service', () => ({
  fetchSessions: vi.fn(),
  revokeSession: vi.fn(),
}))

const fetchMock = vi.mocked(fetchSessions)
const revokeMock = vi.mocked(revokeSession)

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices, each with what the screen calls it. */
const DEVICES: readonly [string, () => () => void][] = [
  ['This phone', () => () => undefined],
  ['This iPad', actAsIpad],
  ['This tablet', actAsAndroidTablet],
]

/** Noon on 20 September, in UTC: every "last used" below counts from it. */
const NOW = Date.parse('2026-09-20T12:00:00Z')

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

let view: RenderedShell | null = null

/** Each row as it reads: the device's name, and the line under it. */
function rows(): [string | null | undefined, string | null | undefined][] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>('[data-device]') ?? []),
  ].map((row) => [
    row.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    row.querySelector('.mp-set-row__sub')?.textContent,
  ])
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

beforeEach(() => {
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

describe('the device in hand, word for word', () => {
  for (const [name, actAs] of DEVICES) {
    it(`names it "${name}", with its own label and "in use now" under it`, async () => {
      const restore = actAs()
      try {
        fetchMock.mockResolvedValue([session('s-1', 'Safari on iPhone', true)])
        view = renderShell(() => <DevicesScreen />)
        await settle()

        expect(rows()).toEqual([[name, 'Safari on iPhone, in use now']])
      } finally {
        restore()
      }
    })
  }
})

describe('when every other device was last used, word for word', () => {
  it('says today, yesterday, days, a month, months, or recently', async () => {
    fetchMock.mockResolvedValue([
      session('s-1', 'Safari on iPhone', true),
      // SQLite's own stamp, in UTC and unmarked, as the worker writes it.
      session('s-2', 'Chrome on Mac', false, '2026-09-20 08:00:00'),
      session('s-3', 'Firefox on Linux', false, '2026-09-19T08:00:00Z'),
      session('s-4', 'Edge on Windows', false, '2026-09-17T12:00:00Z'),
      session('s-5', 'Chrome on Android', false, '2026-08-22T12:00:00Z'),
      session('s-6', 'Safari on iPad', false, '2026-08-21T12:00:00Z'),
      session('s-7', 'Chrome on ChromeOS', false, '2026-07-01T12:00:00Z'),
      session('s-8', 'Unknown device', false, 'not a date'),
      // The app's own web view on an iPhone, which names no browser.
      session('s-9', 'iPhone', false, '2026-09-20 08:00:00'),
    ])
    view = renderShell(() => <DevicesScreen />)
    await settle()

    expect(rows()).toEqual([
      ['This phone', 'Safari on iPhone, in use now'],
      ['Chrome on Mac', 'Last used today'],
      ['Firefox on Linux', 'Last used yesterday'],
      ['Edge on Windows', 'Last used 3\u00a0days\u00a0ago'],
      ['Chrome on Android', 'Last used 29\u00a0days\u00a0ago'],
      ['Safari on iPad', 'Last used a\u00a0month\u00a0ago'],
      ['Chrome on ChromeOS', 'Last used 3\u00a0months\u00a0ago'],
      ['Unknown device', 'Last used recently'],
      ['iPhone', 'Last used today'],
    ])
  })

  it('reads the same words on their own, for any moment', () => {
    expect(lastUsed('2026-09-21T08:00:00Z', NOW)).toBe('today')
    expect(lastUsed('2026-09-20T11:59:00Z', NOW)).toBe('today')
    expect(lastUsed('2026-09-19T11:00:00Z', NOW)).toBe('yesterday')
    expect(lastUsed('2026-09-18T11:00:00Z', NOW)).toBe('2\u00a0days\u00a0ago')
    expect(lastUsed('2026-08-22T11:00:00Z', NOW)).toBe('29\u00a0days\u00a0ago')
    expect(lastUsed('2026-08-21T12:00:00+00:00', NOW)).toBe(
      'a\u00a0month\u00a0ago',
    )
    expect(lastUsed('2026-07-22 12:00:00', NOW)).toBe('2\u00a0months\u00a0ago')
    expect(lastUsed('2025-09-20T12:00:00Z', NOW)).toBe(
      '12\u00a0months\u00a0ago',
    )
    expect(lastUsed('', NOW)).toBe('recently')
  })
})

describe('a device signed out, word for word', () => {
  it('says which device it was, by its label', async () => {
    fetchMock.mockResolvedValueOnce([
      session('s-1', 'Safari on iPhone', true),
      session('s-2', 'Chrome on Mac', false),
    ])
    fetchMock.mockResolvedValueOnce([session('s-1', 'Safari on iPhone', true)])
    revokeMock.mockResolvedValue(undefined)
    view = renderShell(() => <DevicesScreen />)
    await settle()

    view.container
      .querySelector<HTMLButtonElement>('[data-device="s-2"] button')
      ?.click()
    await settle()

    expect(notifications().map(({ message, type }) => [message, type])).toEqual(
      [['Signed out Chrome on Mac.', 'success']],
    )
  })
})

describe('a list that could not be read, word for word', () => {
  it('says so in one line, its words after the bold lead', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    view = renderShell(() => <DevicesScreen />)
    await settle()
    const note = view.container.querySelector('[role="status"] p')

    expect(note?.querySelector('strong')?.textContent).toBe(
      'Could not load your devices.',
    )
    expect(note?.textContent).toBe(
      'Could not load your devices. Check the connection and try again.',
    )
  })
})
