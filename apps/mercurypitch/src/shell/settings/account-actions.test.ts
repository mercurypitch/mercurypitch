// ============================================================
// Account actions: each is a press on an Account screen
// ============================================================
//
// While the API is out of reach after a request that got no answer, a call
// the app makes by itself is refused before it is sent (api-reachability.ts).
// What the Account screens change is what a singer just pressed for, so the
// request that starts each change goes as their press: Save on the Name
// screen, the Public boards switch. Its answer opens the way for the writes
// after it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UserProfile } from '@/db/entities'
import { getAuthToken, setAuthToken } from '@/db/services/user-service'
import { registerSocialLoginBridge, resetSocialLoginBridge, } from '@/features/account/native-sign-in'
import { grantBoardConsent, revokeBoardConsent, } from '@/features/challenges/board-consent'
import type * as NativeBuild from '@/lib/native-build'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { saveAccountName, setPublicBoards, signOutHere, } from './account-actions'

const stand = vi.hoisted(() => ({
  profile: null as UserProfile | null,
  findById: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
}))

vi.mock('@/db', () => ({
  getDb: async () => ({
    getRepository: () => ({
      findById: stand.findById,
      update: stand.update,
      create: stand.create,
    }),
  }),
}))
vi.mock('@/features/challenges/board-consent', () => ({
  grantBoardConsent: vi.fn(async () => true),
  revokeBoardConsent: vi.fn(async () => true),
}))
// The phone's build: the sign-in plugin is registered there and nowhere else.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('./account-state', () => ({
  forgetAccountCard: vi.fn(),
  keepBoardsAnswer: vi.fn(),
  refreshAccount: vi.fn(async () => undefined),
}))

const PROFILE = {
  id: 'user-1',
  displayName: 'Alex',
} as UserProfile

beforeEach(() => {
  stand.findById.mockReset().mockImplementation(async () => stand.profile)
  stand.update.mockReset().mockResolvedValue(PROFILE)
  stand.create.mockReset().mockResolvedValue(PROFILE)
  stand.profile = PROFILE
  vi.mocked(grantBoardConsent).mockClear()
  vi.mocked(revokeBoardConsent).mockClear()
})

describe('saving the name', () => {
  it('reads the profile as the singer, then writes the name', async () => {
    await saveAccountName('Alexandra')

    expect(stand.findById).toHaveBeenCalledExactlyOnceWith(expect.any(String), {
      userAction: true,
    })
    expect(stand.update).toHaveBeenCalledExactlyOnceWith(expect.any(String), {
      displayName: 'Alexandra',
    })
  })
})

describe('the public boards switch', () => {
  it('gives and takes back the consent as the singer', async () => {
    await setPublicBoards(true)
    await setPublicBoards(false)

    expect(grantBoardConsent).toHaveBeenCalledExactlyOnceWith({
      userAction: true,
    })
    expect(revokeBoardConsent).toHaveBeenCalledExactlyOnceWith({
      userAction: true,
    })
  })
})

// Signing out of the app signs the phone out of Google too: on iOS the
// plugin's next `login` otherwise restores the previous Google user without
// showing a thing, and a phone can be shared. The app's own sign-out comes
// first and does not wait on the plugin.
describe('signing out', () => {
  /** A session token naming `provider`, the way the worker signs one. */
  function sessionFor(provider: string): string {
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

  /** The plugin's Google sign-out, and the token the app held when it ran. */
  function pluginSignOut(answer: () => Promise<void>) {
    const tokenWhenCalled: (string | null)[] = []
    const logout = vi.fn((provider: 'google') => {
      void provider
      tokenWhenCalled.push(getAuthToken())
      return answer()
    })
    registerSocialLoginBridge(() =>
      Promise.resolve({
        initialize: () => Promise.resolve(),
        login: () => Promise.resolve({}),
        logout,
      }),
    )
    return { logout, tokenWhenCalled }
  }

  beforeEach(() => {
    resetSocialLoginBridge()
    resetNotifications()
  })

  afterEach(() => {
    resetSocialLoginBridge()
    setAuthToken(null)
  })

  it('signs the phone out of Google after a Google session', async () => {
    const plugin = pluginSignOut(() => Promise.resolve())
    setAuthToken(sessionFor('google'))

    signOutHere()

    await vi.waitFor(() => {
      expect(plugin.logout).toHaveBeenCalledExactlyOnceWith('google')
    })
  })

  it('signs Google out after a password session too', async () => {
    // A Google sign-in that reaches an account by its address keeps the
    // account's first provider on the token (handleGoogle issues the session
    // with `row.authProvider`), so 'password' does not prove Google is idle.
    const plugin = pluginSignOut(() => Promise.resolve())
    setAuthToken(sessionFor('password'))

    signOutHere()

    await vi.waitFor(() => {
      expect(plugin.logout).toHaveBeenCalledExactlyOnceWith('google')
    })
  })

  it('leaves Google alone when the phone held only an anonymous identity', async () => {
    const plugin = pluginSignOut(() => Promise.resolve())
    setAuthToken(sessionFor('anonymous'))

    signOutHere()
    await new Promise((done) => setTimeout(done, 0))

    expect(plugin.logout).not.toHaveBeenCalled()
  })

  it('clears the session before it asks the plugin', async () => {
    const plugin = pluginSignOut(() => Promise.resolve())
    setAuthToken(sessionFor('google'))

    signOutHere()

    await vi.waitFor(() => {
      expect(plugin.tokenWhenCalled).toEqual([null])
    })
  })

  it('says Signed out even when the plugin refuses', async () => {
    const plugin = pluginSignOut(() => Promise.reject(new Error('stuck')))
    setAuthToken(sessionFor('google'))

    signOutHere()
    await vi.waitFor(() => {
      expect(plugin.logout).toHaveBeenCalled()
    })

    expect(getAuthToken()).toBeNull()
    expect(notifications().map((n) => n.message)).toEqual(['Signed out'])
  })
})
