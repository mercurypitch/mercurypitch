// The app's ask for a purchase whose webhook may be lost: what it sends, and
// that a server out of reach is nobody's error but the next read's.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkStoreSubscription } from '@/db/services/store-subscription-check'
import * as UserService from '@/db/services/user-service'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('checkStoreSubscription', () => {
  it('posts to the check as the singer, with nothing about them in it', async () => {
    vi.spyOn(UserService, 'getAuthHeaders').mockReturnValue({
      Authorization: 'Bearer singer',
    })
    const spy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue(Response.json({ subscribed: true }))

    await checkStoreSubscription('https://api.test')

    expect(spy).toHaveBeenCalledTimes(1)
    const [calledUrl, init] = spy.mock.calls[0]
    expect(calledUrl).toBe('https://api.test/api/billing/revenuecat/check')
    expect(init?.method).toBe('POST')
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer singer',
    )
    expect(init?.body).toBeUndefined()
  })

  it('leaves a server that cannot be reached to the next read', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('network'))

    await expect(
      checkStoreSubscription('https://api.test'),
    ).resolves.toBeUndefined()
  })

  it('does not ask when no API is configured', async () => {
    const spy = vi.spyOn(global, 'fetch')

    await checkStoreSubscription('')

    expect(spy).not.toHaveBeenCalled()
  })
})
