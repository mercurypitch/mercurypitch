// ============================================================
// The Devices screen: where this account is signed in
// ============================================================
//
// Pushed from the Account screen's Devices row (S6 step 4). This phone
// first, named as this phone; every other device with a way to sign it out.
// This phone signs out with the Account screen's own Sign out, which asks
// first, so it has no button here. A list that cannot be read says so and
// offers to try again rather than showing an empty account.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions, revokeSession, } from '@/db/services/auth-sessions-service'
import { withLocale } from '@/lib/i18n/testing'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { deviceName, DevicesScreen, onComputer } from './DevicesScreen'

vi.mock('@/db/services/auth-sessions-service', () => ({
  fetchSessions: vi.fn(),
  revokeSession: vi.fn(),
}))

const fetchMock = vi.mocked(fetchSessions)
const revokeMock = vi.mocked(revokeSession)

function session(id: string, label: string, current: boolean): AuthSession {
  return {
    id,
    provider: 'google',
    label,
    ip: null,
    createdAt: '2026-09-01T10:00:00Z',
    lastSeenAt: '2026-09-20T10:00:00Z',
    current,
  }
}

let view: RenderedShell | null = null

function devices(): HTMLElement[] {
  return [
    ...(view?.container.querySelectorAll<HTMLElement>('[data-device]') ?? []),
  ]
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
})

afterEach(() => {
  view?.unmount()
  view = null
})

describe('the Devices screen', () => {
  it('puts this phone first, named as this phone, with no button of its own', async () => {
    fetchMock.mockResolvedValue([
      session('s-2', 'Chrome on Mac', false),
      session('s-1', 'Safari on iPhone', true),
    ])

    view = renderShell(() => <DevicesScreen />)
    await settle()

    const [first, second] = devices()
    expect(first?.dataset.device).toBe('s-1')
    expect(first?.textContent).toContain('This phone')
    expect(first?.querySelector('button')).toBeNull()
    expect(second?.textContent).toContain('Chrome on Mac')
    // Right after the name: settings.css puts it below one without room.
    expect(
      second?.querySelector('button')?.previousElementSibling?.className,
    ).toBe('mp-set-row__label')
  })

  it('draws a computer for a session on a computer, and a phone for a phone', async () => {
    fetchMock.mockResolvedValue([
      session('s-1', 'Safari on iPhone', true),
      session('s-2', 'Chrome on Mac', false),
      session('s-3', 'Firefox on Linux', false),
      session('s-4', 'Chrome on Android', false),
      session('s-5', 'Edge on Windows', false),
    ])
    view = renderShell(() => <DevicesScreen />)
    await settle()

    const glyph = (row: HTMLElement | undefined): string =>
      row?.querySelector('.mp-set-row__icon svg')?.innerHTML ?? ''
    const [iphone, mac, linux, android, windows] = devices()
    // The same drawing for the two phones, another one for the computers.
    expect(glyph(android)).toBe(glyph(iphone))
    expect(glyph(mac)).not.toBe(glyph(iphone))
    expect(glyph(linux)).toBe(glyph(mac))
    expect(glyph(windows)).toBe(glyph(mac))
  })

  it('signs another device out, and drops it from the list', async () => {
    fetchMock.mockResolvedValueOnce([
      session('s-1', 'Safari on iPhone', true),
      session('s-2', 'Chrome on Mac', false),
    ])
    fetchMock.mockResolvedValueOnce([session('s-1', 'Safari on iPhone', true)])
    revokeMock.mockResolvedValue(undefined)
    view = renderShell(() => <DevicesScreen />)
    await settle()

    devices()[1]?.querySelector('button')?.click()
    await settle()

    expect(revokeMock).toHaveBeenCalledWith('s-2')
    expect(devices().map((d) => d.dataset.device)).toEqual(['s-1'])
  })

  it('says the list could not be read, and reads it again on Try again', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    fetchMock.mockResolvedValueOnce([session('s-1', 'Safari on iPhone', true)])
    view = renderShell(() => <DevicesScreen />)
    await settle()
    const said = view.container.textContent

    view.container
      .querySelector<HTMLButtonElement>('[data-testid="devices-retry"]')
      ?.click()
    await settle()

    expect(said).toContain('Could not load your devices.')
    expect(devices()).toHaveLength(1)
  })

  // While the API is out of reach a read the screen makes by itself is
  // refused at once (api-reachability.ts); Try again is the singer asking,
  // so it goes.
  it('reads on Try again as the singer, and on opening as the screen', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    fetchMock.mockResolvedValueOnce([session('s-1', 'Safari on iPhone', true)])
    view = renderShell(() => <DevicesScreen />)
    await settle()

    view.container
      .querySelector<HTMLButtonElement>('[data-testid="devices-retry"]')
      ?.click()
    await settle()

    expect(
      fetchMock.mock.calls.map(([options]) => options?.userAction === true),
    ).toEqual([false, true])
  })

  it('keeps Try again, and its focus, while the read is out, then hands focus to the list', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    let land: (list: AuthSession[]) => void = () => undefined
    fetchMock.mockReturnValueOnce(
      new Promise<AuthSession[]>((resolve) => {
        land = resolve
      }),
    )
    const shown = renderShell(() => <DevicesScreen />)
    view = shown
    await settle()
    const retry = (): HTMLButtonElement | null =>
      shown.container.querySelector<HTMLButtonElement>(
        '[data-testid="devices-retry"]',
      )
    retry()?.focus()
    retry()?.click()
    await settle()

    // Out: the same button, still focused, saying it is busy.
    expect(retry()).not.toBeNull()
    expect(document.activeElement).toBe(retry())
    expect(retry()?.getAttribute('aria-disabled')).toBe('true')
    retry()?.click()
    expect(fetchMock).toHaveBeenCalledTimes(2)

    land([session('s-1', 'Safari on iPhone', true)])
    await settle()
    expect(retry()).toBeNull()
    expect(document.activeElement?.textContent).toBe('Signed in on')
  })

  it('keeps the focus on Try again when the read fails again', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const shown = renderShell(() => <DevicesScreen />)
    view = shown
    await settle()
    const retry = (): HTMLButtonElement | null =>
      shown.container.querySelector<HTMLButtonElement>(
        '[data-testid="devices-retry"]',
      )
    const before = retry()
    before?.focus()
    before?.click()
    await settle()

    expect(retry()).toBe(before)
    expect(document.activeElement).toBe(before)
    expect(before?.getAttribute('aria-disabled')).toBeNull()
  })
})

describe('onComputer', () => {
  it('reads the platform the worker ends every label with', () => {
    expect(onComputer('Chrome on Mac')).toBe(true)
    expect(onComputer('Edge on Windows')).toBe(true)
    expect(onComputer('Chrome on ChromeOS')).toBe(true)
    expect(onComputer('Firefox on Linux')).toBe(true)
    expect(onComputer('Linux')).toBe(true)
    expect(onComputer('Safari on iPhone')).toBe(false)
    expect(onComputer('Safari on iPad')).toBe(false)
    expect(onComputer('Chrome on Android')).toBe(false)
    expect(onComputer('Unknown device')).toBe(false)
    expect(onComputer('Chrome')).toBe(false)
  })
})

describe('deviceName', () => {
  // Every kind of label the worker's `deviceLabel` writes.
  const LABELS = [
    'Safari on iPhone',
    'Chrome on ChromeOS',
    'iPhone',
    'Firefox',
    'Unknown device',
  ]

  it('is the worker’s own label in English', () => {
    expect(LABELS.map(deviceName)).toEqual(LABELS)
  })

  it('says the words between the names in the app’s language', async () => {
    await import('./devices.messages.es')
    expect(withLocale('es', () => LABELS.map(deviceName))).toEqual([
      'Safari en iPhone',
      'Chrome en ChromeOS',
      'iPhone',
      'Firefox',
      'Dispositivo desconocido',
    ])
  })
})
