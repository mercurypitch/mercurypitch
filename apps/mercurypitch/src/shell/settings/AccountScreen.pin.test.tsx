// ============================================================
// The Account screen, pinned: each line built with a value
// ============================================================
//
// What the screen builds from the account's sessions, its provider and the
// device in hand, written out as it reads, and the two buttons whose words
// follow an icon, read whole. Written before the move of this English into
// messages modules (CONVENTIONS.md section 9) and left as it is by it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import { readMe } from '@/db/services/auth-me-service'
import { fetchTwofaStatus } from '@/db/services/auth-mfa-service'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { fetchSessions } from '@/db/services/auth-sessions-service'
import { setAuthToken } from '@/db/services/user-service'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { accountDisplayName, providerLine, resetAccountState, } from './account-state'
import { AccountScreen, devicesLine } from './AccountScreen'

vi.mock('@/db/services/auth-me-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthMeService>()),
  readMe: vi.fn(),
}))
vi.mock('@/db/services/auth-mfa-service', () => ({
  fetchTwofaStatus: vi.fn(),
}))
vi.mock('@/db/services/auth-sessions-service', () => ({
  fetchSessions: vi.fn(),
}))

const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

function actAsTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

function session(id: string, current: boolean): AuthSession {
  return {
    id,
    provider: 'google',
    label: current ? 'Safari on iPhone' : 'Chrome on Mac',
    ip: null,
    createdAt: '2026-09-01T10:00:00Z',
    lastSeenAt: '2026-09-20T10:00:00Z',
    current,
  }
}

/** This device alone, then with one, two and five others. */
function devicesLines(): string[] {
  const here = session('s-0', true)
  const others = (n: number): AuthSession[] =>
    Array.from({ length: n }, (_, i) => session(`s-${i + 1}`, false))
  return [
    devicesLine([]),
    devicesLine([here]),
    devicesLine([here, ...others(1)]),
    devicesLine([here, ...others(2)]),
    devicesLine([here, ...others(5)]),
  ]
}

function token(provider: string): string {
  const body = btoa(
    JSON.stringify({
      sub: 'user-1',
      provider,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `header.${body}.signature`
}

let restore: (() => void) | null = null
let view: RenderedShell | null = null

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

beforeEach(() => {
  localStorage.clear()
  setAuthToken(null)
  resetAccountState()
  resetRunShell()
  vi.mocked(readMe).mockReset()
  vi.mocked(fetchTwofaStatus).mockResolvedValue({
    enabled: false,
    recoveryCodesLeft: 0,
    available: true,
  })
  vi.mocked(fetchSessions).mockResolvedValue([session('s-0', true)])
})

afterEach(() => {
  view?.unmount()
  view = null
  restore?.()
  restore = null
  setAuthToken(null)
  resetAccountState()
  resetRunShell()
})

describe('the Devices row', () => {
  it('counts the others beside this phone', () => {
    expect(devicesLines()).toEqual([
      'This phone',
      'This phone',
      'This phone and 1 other',
      'This phone and 2 others',
      'This phone and 5 others',
    ])
  })

  it('counts the others beside this iPad', () => {
    restore = actAsIpad()

    expect(devicesLines()).toEqual([
      'This iPad',
      'This iPad',
      'This iPad and 1 other',
      'This iPad and 2 others',
      'This iPad and 5 others',
    ])
  })

  it('counts the others beside this tablet', () => {
    restore = actAsTablet()

    expect(devicesLines()).toEqual([
      'This tablet',
      'This tablet',
      'This tablet and 1 other',
      'This tablet and 2 others',
      'This tablet and 5 others',
    ])
  })
})

describe('the identity card', () => {
  it('names the way in: Apple, Google, and email for every other', () => {
    expect([
      providerLine('apple'),
      providerLine('google'),
      providerLine('password'),
      providerLine('email'),
      providerLine(null),
    ]).toEqual([
      'Signed in with Apple',
      'Signed in with Google',
      'Signed in with email',
      'Signed in with email',
      'Signed in with email',
    ])
  })

  it('stands in for an account with no name', () => {
    expect(accountDisplayName()).toBe('Your account')
  })

  it('reads its Copy address and Sign out buttons whole, after their icons', async () => {
    setAuthToken(token('apple'))
    vi.mocked(readMe).mockResolvedValue({
      status: 'ok',
      me: {
        user: {
          id: 'user-1',
          createdAt: '',
          updatedAt: '',
          authProvider: 'apple',
          email: 'q7mz2kx4pd@privaterelay.appleid.com',
          emailVerified: true,
          lastLoginAt: null,
          isTestAccount: false,
          testAccountExpiresAt: null,
          newsletterOptIn: false,
        },
        profile: { displayName: 'Alex', leaderboardOptIn: false },
      },
    })
    view = renderShell(() => <AccountScreen />)
    await settle()

    const text = (testId: string): string | null | undefined =>
      view?.container.querySelector(`[data-testid="${testId}"]`)?.textContent

    expect(text('account-copy-address')).toBe('Copy address')
    expect(text('account-sign-out')).toBe('Sign out')
  })
})
