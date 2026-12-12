import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from './auth'
import { forgetRevenueCatCustomer } from './revenuecat-customer'

interface Sent {
  url: string
  method: string | undefined
  authorization: string | null
  signal: AbortSignal | null | undefined
}

let sent: Sent[]
let status: number

const env = {
  REVENUECAT_SECRET_KEY: 'sk_customer_unit',
  REVENUECAT_PROJECT_ID: 'projunit01',
} as Env

beforeEach(() => {
  sent = []
  status = 200
  vi.spyOn(console, 'info').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({
        url: String(input),
        method: init?.method,
        authorization: new Headers(init?.headers).get('Authorization'),
        signal: init?.signal,
      })
      return new Response(null, { status })
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('forgetRevenueCatCustomer', () => {
  it("sends a DELETE for the project's customer, the id URL-encoded and the key as a bearer token", async () => {
    const outcome = await forgetRevenueCatCustomer(env, 'user/one two')

    expect(outcome).toBe('deleted')
    expect(sent).toEqual([
      {
        url: 'https://api.revenuecat.com/v2/projects/projunit01/customers/user%2Fone%20two',
        method: 'DELETE',
        authorization: 'Bearer sk_customer_unit',
        signal: expect.any(AbortSignal),
      },
    ])
  })

  it('counts a 404 as nothing to delete and a 429 as a failure', async () => {
    status = 404
    const missing = await forgetRevenueCatCustomer(env, 'user-1')
    status = 429
    const throttled = await forgetRevenueCatCustomer(env, 'user-1')

    expect([missing, throttled]).toEqual(['absent', 'failed'])
  })
})
