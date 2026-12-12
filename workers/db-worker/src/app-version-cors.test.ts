// The app's version header is on the API's CORS allow-list, under the name
// the app sends. Once a build that sends it is on a phone, the name can never
// leave the list: every request from that build would fail its preflight, and
// the app would look offline. The shared constant is the one name both sides
// use, and its value is frozen for the same reason.

import { describe, expect, it } from 'vitest'
import { APP_VERSION_HEADER } from '../../../src/lib/app-version'
import type { Env } from './auth'
import worker from './index'

describe('the CORS allow-list', () => {
  // W12
  it('names the header the app sends', async () => {
    const response = await worker.fetch(
      new Request('https://api.test/api/app/floor', {
        method: 'OPTIONS',
        headers: {
          Origin: 'capacitor://localhost',
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': APP_VERSION_HEADER.toLowerCase(),
        },
      }),
      { ALLOWED_ORIGINS: 'capacitor://localhost' } as unknown as Env,
      {} as ExecutionContext,
    )
    const allowed = (response.headers.get('Access-Control-Allow-Headers') ?? '')
      .split(',')
      .map((name) => name.trim())
    expect(allowed).toContain(APP_VERSION_HEADER)
  })

  it('keeps the name that shipped apps send', () => {
    expect(APP_VERSION_HEADER).toBe('X-App-Version')
  })
})
