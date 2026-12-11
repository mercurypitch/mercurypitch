// ============================================================
// Deleting the account signs the phone out of Google as well
// ============================================================
//
// The account is gone, but the Google SDK on the phone still holds the
// Google user it signed in with, and on iOS the plugin's next `login`
// restores that user without showing anything. The sign-out has to land
// before the app restarts, or the restart cuts it off.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import { deleteAccount } from '@/db/services/auth-service'
import { registerSocialLoginBridge, resetSocialLoginBridge, } from '@/features/account/native-sign-in'
import type * as NativeBuild from '@/lib/native-build'
import { deleteAccountHere } from './account-deletion'
import { restartApp } from './app-restart'

const order = vi.hoisted(() => [] as string[])

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  deleteAccount: vi.fn(),
}))
vi.mock('./app-restart', () => ({
  restartApp: vi.fn(() => {
    order.push('restart')
  }),
}))
vi.mock('./account-state', () => ({ forgetAccountCard: vi.fn() }))

const deleteMock = vi.mocked(deleteAccount)

function pluginSignOut() {
  const logout = vi.fn((provider: 'google') => {
    order.push(`logout:${provider}`)
    return Promise.resolve()
  })
  registerSocialLoginBridge(() =>
    Promise.resolve({
      initialize: () => Promise.resolve(),
      login: () => Promise.resolve({}),
      logout,
    }),
  )
  return logout
}

beforeEach(() => {
  order.length = 0
  resetSocialLoginBridge()
  deleteMock.mockReset()
  vi.mocked(restartApp).mockClear()
})

afterEach(() => {
  resetSocialLoginBridge()
})

describe('deleting the account here', () => {
  it('signs the phone out of Google after the erasure and before the restart', async () => {
    pluginSignOut()
    deleteMock.mockImplementation(() => {
      order.push('delete')
      return Promise.resolve()
    })

    await deleteAccountHere()

    expect(order).toEqual(['delete', 'logout:google', 'restart'])
  })

  it('leaves Google signed in when the server refuses the deletion', async () => {
    const logout = pluginSignOut()
    deleteMock.mockRejectedValue(new Error('Could not delete account'))

    await expect(deleteAccountHere()).rejects.toThrow(
      'Could not delete account',
    )

    expect(logout).not.toHaveBeenCalled()
  })
})
