// ============================================================
// The notices no screen of the account asks for, in English
// ============================================================
//
// Word for word: the account suspended, the session over, and our servers
// out of reach. Each is raised by a call made in the background, wherever
// the singer is. Written before this English moved into messages, and left
// as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchWithDeadline, resetApiUnreachableNoticeForTests, } from '@/db/api-fetch'
import type * as Defaults from '@/lib/defaults'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { handleAuthErrorResponse, handleCloudSessionRejected, } from './auth-service'
import { setAuthToken } from './user-service'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

const said = (): [string, string][] =>
  notifications().map(({ message, type }) => [message, type])

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  const claims = {
    sub: 'user-1',
    provider: 'google',
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  setAuthToken(`header.${btoa(JSON.stringify(claims))}.signature`)
})

afterEach(() => {
  setAuthToken(null)
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a notice nobody asked for, word for word', () => {
  it('says an account is suspended, and who can help', () => {
    handleAuthErrorResponse(
      403,
      JSON.stringify({
        error: 'This account is suspended.',
        code: 'account_suspended',
      }),
    )

    expect(said()).toEqual([
      [
        'This account is suspended. Contact support if you believe this is a mistake.',
        'error',
      ],
    ])
  })

  it('says a session is over, and what signing in brings back', () => {
    handleCloudSessionRejected()

    expect(said()).toEqual([
      [
        'Your session has expired. Sign in again to see everything kept in your account.',
        'warning',
      ],
    ])
  })

  it('says our servers are out of reach, and what still works', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })

    await expect(
      fetchWithDeadline('http://api.test/api/auth/me'),
    ).rejects.toThrow('Failed to fetch')

    expect(said().map(([message]) => message)).toEqual([
      "Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update.",
    ])
  })
})
