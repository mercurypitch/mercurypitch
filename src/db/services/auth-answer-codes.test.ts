// ============================================================
// An auth answer with a code beside its sentence, and one without
// ============================================================
//
// The worker is released with the website and the app through the stores, so
// a phone meets either server: one whose refusals are a sentence alone, and
// one that says a code beside it. What the app does with a refusal is the
// same for both. Here: a device whose account was signed out stops asking
// for an identity, and only a suspended account's code ends a session.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetApiUnreachableNoticeForTests } from '@/db/api-fetch'
import type * as Defaults from '@/lib/defaults'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { handleAuthErrorResponse, requireAuth } from './auth-service'
import { getAuthToken, setAuthToken } from './user-service'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  setAuthToken(null)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const SERVERS = [
  ['a sentence alone', {}],
  ['a code beside it', { code: 'login_required' }],
] as const

describe('a device whose account was signed out', () => {
  it.each(SERVERS)(
    'stops asking for an identity, from %s',
    async (_s, more) => {
      const server = vi.fn(async () =>
        Response.json(
          { error: 'Account requires login', ...more },
          { status: 403 },
        ),
      )
      vi.stubGlobal('fetch', server)

      await expect(requireAuth()).resolves.toBe(false)
      await expect(requireAuth()).resolves.toBe(false)

      expect(server).toHaveBeenCalledOnce()
    },
  )
})

describe('a session', () => {
  it.each(SERVERS)(
    'outlives a refusal that is not a suspension: %s',
    (_s, more) => {
      const claims = { sub: 'user-1', provider: 'google', exp: 4102444800 }
      const token = `header.${btoa(JSON.stringify(claims))}.signature`
      setAuthToken(token)

      expect(
        handleAuthErrorResponse(
          403,
          JSON.stringify({ error: 'Account requires login', ...more }),
        ),
      ).toBe(false)

      expect(getAuthToken()).toBe(token)
      expect(notifications()).toEqual([])
    },
  )
})
