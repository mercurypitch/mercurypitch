// ============================================================
// Universal room-code lookup tests (workers/party-shared/client/room-lookup.ts)
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import { resolveRoomJoin } from '../../party-shared/client/room-lookup'

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('resolveRoomJoin', () => {
  it('routes directly when the room exists on the primary worker', async () => {
    const fetcher = vi.fn<typeof fetch>(async () =>
      jsonResponse({ code: 'ABCD2345' }),
    )
    expect(await resolveRoomJoin('ABCD2345', 'games', fetcher)).toEqual({
      kind: 'found',
      room: 'games',
      url: '/G/ABCD2345',
    })
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(fetcher).toHaveBeenCalledWith('/api/games/ABCD2345')
  })

  it('falls back from /games/join to a Karaoke Party room (/P/<code>)', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url) =>
      String(url) === '/api/party/Z3CN4LFZ'
        ? jsonResponse({ code: 'Z3CN4LFZ' })
        : jsonResponse({ error: 'not found' }, 404),
    )
    expect(await resolveRoomJoin('Z3CN4LFZ', 'games', fetcher)).toEqual({
      kind: 'found',
      room: 'party',
      url: '/P/Z3CN4LFZ',
    })
    expect(fetcher.mock.calls.map((c) => c[0])).toEqual([
      '/api/games/Z3CN4LFZ',
      '/api/party/Z3CN4LFZ',
    ])
  })

  it('falls back from /party to a Party Games room (/G/<code>)', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url) =>
      String(url) === '/api/games/K7M9P2Q4'
        ? jsonResponse({ code: 'K7M9P2Q4' })
        : jsonResponse({ error: 'not found' }, 404),
    )
    expect(await resolveRoomJoin('K7M9P2Q4', 'party', fetcher)).toEqual({
      kind: 'found',
      room: 'games',
      url: '/G/K7M9P2Q4',
    })
  })

  it('rejects HTML 200 SPA fallbacks and mismatched codes as missing', async () => {
    const htmlFallback = vi.fn<typeof fetch>(
      async () =>
        new Response('<!doctype html><html></html>', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
    )
    expect(await resolveRoomJoin('ABCD2345', 'party', htmlFallback)).toEqual({
      kind: 'missing',
    })

    const mismatched = vi.fn<typeof fetch>(async () =>
      jsonResponse({ code: 'DIFFEREN' }),
    )
    expect(await resolveRoomJoin('ABCD2345', 'games', mismatched)).toEqual({
      kind: 'missing',
    })
  })

  it('reports offline when the primary lookup fails at the network layer', async () => {
    const offline = vi.fn<typeof fetch>(async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await resolveRoomJoin('ABCD2345', 'party', offline)).toEqual({
      kind: 'offline',
    })
    expect(offline).toHaveBeenCalledTimes(1)
  })
})
