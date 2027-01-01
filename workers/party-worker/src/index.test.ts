import { describe, expect, it, vi } from 'vitest'
import { NATIVE_APP_ORIGINS } from '../../../src/lib/native-app-cors'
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
    APP_ORIGINS: [],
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

  describe('the phone app, whose page is on the phone', () => {
    const room = (status: number) => {
      const fetch = vi.fn(async (_to: Request | string) =>
        Response.json({ code: 'ABCD2345' }, { status }),
      )
      const PARTY_ROOM = {
        idFromName: (name: string) => name,
        get: () => ({ fetch }),
      } as unknown as DurableObjectNamespace
      return { fetch, PARTY_ROOM }
    }
    const readableBy = (response: Response) =>
      response.headers.get('Access-Control-Allow-Origin')

    it.each(NATIVE_APP_ORIGINS)('joins from %s', async (Origin) => {
      const { fetch, PARTY_ROOM } = room(200)
      const on = env({ APP_ORIGINS: NATIVE_APP_ORIGINS, PARTY_ROOM })
      const info = await ask('/api/party/ABCD2345', { headers: { Origin } }, on)
      expect(readableBy(info)).toBe(Origin)
      expect(info.headers.get('Vary')).toBe('Origin')
      expect(await info.json()).toEqual({ code: 'ABCD2345' })
      const headers = { Origin, Upgrade: 'websocket' }
      const ws = await ask('/api/party/ABCD2345/ws', { headers }, on)
      expect(ws.status).toBe(200)
      expect((fetch.mock.calls[1]?.[0] as Request).url).toBe('https://party/ws')
    })

    it('can read why it got no party', async () => {
      const [Origin] = NATIVE_APP_ORIGINS
      const app = { APP_ORIGINS: NATIVE_APP_ORIGINS }
      const asks = [
        ['/api/party/ABCD0000', env(app), 404],
        ['/api/party/ABCD2345', env({ ...app, ...room(404) }), 404],
        [
          '/api/party/ABCD2345',
          env({ ...app, PARTY_JOIN_LIMIT: limiter(false) }),
          429,
        ],
      ] as const
      for (const [path, on, status] of asks) {
        const response = await ask(path, { headers: { Origin } }, on)
        expect(response.status).toBe(status)
        expect(readableBy(response)).toBe(Origin)
      }
    })

    it("is counted by address as the website's phones are, before a room is asked", async () => {
      for (const Origin of ['https://party.example', ...NATIVE_APP_ORIGINS]) {
        for (const path of ['/api/party/ABCD2345', '/api/party/ABCD2345/ws']) {
          const { fetch, PARTY_ROOM } = room(200)
          const limit = limiter(false)
          const response = await ask(
            path,
            { headers: { Origin, 'CF-Connecting-IP': '192.0.2.7' } },
            env({
              APP_ORIGINS: NATIVE_APP_ORIGINS,
              PARTY_JOIN_LIMIT: limit,
              PARTY_ROOM,
            }),
          )
          expect(response.status, `${Origin} ${path}`).toBe(429)
          expect(limit.limit).toHaveBeenCalledWith({ key: '192.0.2.7' })
          expect(fetch).not.toHaveBeenCalled()
        }
      }
    })

    it('starts no party: a TV does that', async () => {
      for (const Origin of NATIVE_APP_ORIGINS) {
        const response = await ask(
          '/api/party',
          { method: 'POST', headers: { Origin } },
          env({ APP_ORIGINS: NATIVE_APP_ORIGINS }),
        )
        expect(response.status).toBe(403)
      }
    })

    it('stays out where the site doesn’t let it in', async () => {
      for (const Origin of NATIVE_APP_ORIGINS) {
        const { fetch, PARTY_ROOM } = room(200)
        const on = env({ PARTY_ROOM })
        const headers = { Origin }
        const ws = await ask('/api/party/ABCD2345/ws', { headers }, on)
        expect(ws.status).toBe(403)
        expect(fetch).not.toHaveBeenCalled()
        const info = await ask('/api/party/ABCD2345', { headers }, on)
        expect(readableBy(info)).toBeNull()
      }
    })

    it('opens the door to nobody else', async () => {
      const others = [
        'https://elsewhere.example',
        'http://localhost',
        'https://localhost:8443',
        'https://localhost.elsewhere.example',
        'capacitor://elsewhere.example',
        'ionic://localhost',
        'null',
        '',
      ]
      for (const Origin of others) {
        const { fetch, PARTY_ROOM } = room(200)
        const on = env({ APP_ORIGINS: NATIVE_APP_ORIGINS, PARTY_ROOM })
        const headers = { Origin }
        const ws = await ask('/api/party/ABCD2345/ws', { headers }, on)
        expect(ws.status, Origin).toBe(403)
        expect(fetch, Origin).not.toHaveBeenCalled()
        const info = await ask('/api/party/ABCD2345', { headers }, on)
        expect(readableBy(info), Origin).toBeNull()
      }
    })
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
