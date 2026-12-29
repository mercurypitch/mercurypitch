import { describe, expect, it, vi } from 'vitest'
import type { PartyEnv } from './env'
import worker from './index'

function limiter(
  success: boolean,
): RateLimit & { limit: ReturnType<typeof vi.fn> } {
  return { limit: vi.fn(async () => ({ success })) }
}

function env(over: Partial<PartyEnv> = {}): PartyEnv {
  const room = { fetch: vi.fn(async () => new Response(null, { status: 201 })) }
  return {
    PARTY_ROOM: {
      idFromName: (name: string) => name,
      get: () => room,
    } as unknown as DurableObjectNamespace,
    ASSETS: {
      fetch: async (request: Request) =>
        new Response(new URL(request.url).pathname),
    } as unknown as Fetcher,
    PARTY_CREATE_LIMIT: limiter(true),
    PARTY_JOIN_LIMIT: limiter(true),
    PARTY_RELAY_LIMIT: limiter(true),
    APP_API: '',
    ...over,
  }
}

function ask(
  path: string,
  init: RequestInit = {},
  on = env(),
): Promise<Response> {
  const request = new Request(`https://party.example${path}`, init)
  return worker.fetch(
    request as Request<unknown, IncomingRequestCfProperties>,
    on,
  )
}

describe('party routes', () => {
  it('starts a party with a code and two tokens and forwards an initial theme', async () => {
    const on = env()
    const response = await ask(
      '/api/party',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: 'cobalt' }),
      },
      on,
    )
    expect(response.status).toBe(201)
    const body = (await response.json()) as Record<string, string>
    expect(body.code).toMatch(/^[A-Z2-9]{8}$/)
    expect(body.hostToken).not.toBe(body.tvToken)
    const room = on.PARTY_ROOM.get(on.PARTY_ROOM.idFromName(body.code))
    const call = (room.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(JSON.parse(call?.[1]?.body as string)).toMatchObject({
      theme: 'cobalt',
    })
  })

  it('counts new parties by address and refuses one too many', async () => {
    const limit = limiter(false)
    const response = await ask(
      '/api/party',
      { method: 'POST', headers: { 'CF-Connecting-IP': '192.0.2.7' } },
      env({ PARTY_CREATE_LIMIT: limit }),
    )
    expect(response.status).toBe(429)
    expect(limit.limit).toHaveBeenCalledWith({ key: '192.0.2.7' })
  })

  it('counts joining and code lookups too, so codes can’t be tried in bulk', async () => {
    const on = env({ PARTY_JOIN_LIMIT: limiter(false) })
    const headers = { Origin: 'https://party.example', Upgrade: 'websocket' }
    expect((await ask('/api/party/ABCD2345', {}, on)).status).toBe(429)
    expect((await ask('/api/party/ABCD2345/ws', { headers }, on)).status).toBe(
      429,
    )
  })

  it('refuses another site’s page', async () => {
    const headers = { Origin: 'https://elsewhere.example' }
    expect((await ask('/api/party', { method: 'POST', headers })).status).toBe(
      403,
    )
    expect((await ask('/api/party/ABCD2345/ws', { headers })).status).toBe(403)
  })

  it('serves the phone page for a party link, and the video tester only for debugging', async () => {
    expect(await (await ask('/P/ABCD2345')).text()).toBe('/party/')
    expect(await (await ask('/tv')).text()).toBe('/party/tv')
    expect((await ask('/party/check')).status).toBe(404)
    expect(await (await ask('/party/check?debug=1')).text()).toBe(
      '/party/check',
    )
  })
})
