import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  restoreAuth: vi.fn<() => Promise<void>>(async () => undefined),
  fetchMe: vi.fn<() => Promise<{ user: { authProvider: string } } | null>>(
    async () => null,
  ),
  openAuthModal: vi.fn(),
  assign: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => ({
  restoreAuth: mocks.restoreAuth,
  fetchMe: mocks.fetchMe,
  isRegisteredProvider: (provider: string) =>
    provider !== '' && provider !== 'anonymous',
}))
vi.mock('@/stores/ui-store', () => ({
  openAuthModal: mocks.openAuthModal,
}))
vi.mock('@/lib/native-build', () => ({
  IS_NATIVE_BUILD: false,
}))

import { handleLoginRoute, maybeFollowLoginReturn, } from '@/features/routing/login-route'
import { peekLoginReturn, stashLoginReturn } from '@/lib/login-return'
import { forgetLeaving } from '@/lib/page-leave'

describe('login-route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
    vi.stubGlobal('location', { ...window.location, assign: mocks.assign })
  })

  afterEach(() => {
    sessionStorage.clear()
    forgetLeaving()
    vi.unstubAllGlobals()
  })

  it('opens the sign-in modal when signed out and stashes the safe return path', async () => {
    mocks.fetchMe.mockResolvedValueOnce(null)
    await handleLoginRoute('/P/ABCD2345')
    expect(mocks.openAuthModal).toHaveBeenCalledWith('login')
    expect(peekLoginReturn()).toBe('/P/ABCD2345')
  })

  it('skips the modal and clears return path when already signed in to a registered account', async () => {
    mocks.fetchMe.mockResolvedValueOnce({ user: { authProvider: 'google' } })
    await handleLoginRoute('/P/ABCD2345')
    expect(mocks.openAuthModal).not.toHaveBeenCalled()
    expect(peekLoginReturn()).toBeNull()
  })

  it('redirects back to the stashed path once a registered account is active', async () => {
    stashLoginReturn('/P/ABCD2345')
    mocks.fetchMe.mockResolvedValueOnce({ user: { authProvider: 'anonymous' } })
    await maybeFollowLoginReturn()
    expect(mocks.assign).not.toHaveBeenCalled()
    expect(peekLoginReturn()).toBe('/P/ABCD2345')

    mocks.fetchMe.mockResolvedValueOnce({ user: { authProvider: 'password' } })
    await maybeFollowLoginReturn()
    expect(mocks.assign).toHaveBeenCalledWith('/P/ABCD2345')
    expect(peekLoginReturn()).toBeNull()
  })
})
