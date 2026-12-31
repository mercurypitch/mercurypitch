import { beforeEach, describe, expect, it } from 'vitest'
import { forgetRecentRoom, probeLiveRecentRooms, probeSavedTvRooms, readRecentRooms, rememberRecentRoom, renderRecentRoomsHtml, } from '../../party-shared/client/recent-rooms'

const mem = new Map<string, string>()

function installFakeStorage(): void {
  mem.clear()
  const storage = {
    getItem: (k: string) => (mem.has(k) ? (mem.get(k) as string) : null),
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    },
    removeItem: (k: string) => {
      mem.delete(k)
    },
  }
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: storage },
    configurable: true,
    writable: true,
  })
}

describe('recent-rooms', () => {
  beforeEach(() => {
    installFakeStorage()
  })

  it('remembers, deduplicates, forgets, and prunes expired recent rooms', async () => {
    const now = 1_700_000_000_000
    rememberRecentRoom(
      { kind: 'games', code: 'ABCD2345', gameId: 'debate' },
      now,
    )
    rememberRecentRoom({ kind: 'party', code: 'WXYZ6789' }, now + 1000)
    rememberRecentRoom(
      { kind: 'games', code: 'ABCD2345', gameId: 'quiz' },
      now + 2000,
    )

    const saved = readRecentRooms(now + 3000)
    expect(saved.map((r) => `${r.kind}:${r.code}:${r.gameId ?? ''}`)).toEqual([
      'games:ABCD2345:quiz',
      'party:WXYZ6789:',
    ])

    const fetcher = (async (url: string) => {
      if (url === '/api/games/ABCD2345') {
        return new Response(
          JSON.stringify({
            code: 'ABCD2345',
            gameId: 'quiz',
            phase: 'playing',
            playerCount: 4,
          }),
          { status: 200 },
        )
      }
      return new Response(JSON.stringify({ error: 'no_party' }), {
        status: 404,
      })
    }) as typeof fetch

    const live = await probeLiveRecentRooms(fetcher, now + 4000)
    expect(live).toEqual([
      {
        kind: 'games',
        code: 'ABCD2345',
        url: '/G/ABCD2345',
        gameId: 'quiz',
        playerCount: 4,
      },
    ])
    // 404 karaoke room was pruned from storage automatically.
    expect(readRecentRooms(now + 4000).map((r) => r.code)).toEqual(['ABCD2345'])

    forgetRecentRoom('ABCD2345', now + 5000)
    expect(readRecentRooms(now + 5000)).toEqual([])
  })

  it('probes both saved TV sessions in parallel and renders active room links', async () => {
    mem.set(
      'mp-games-tv',
      JSON.stringify({ code: 'ABCD2345', tvToken: 't1', hostToken: 'h1' }),
    )
    mem.set(
      'mp-party-tv',
      JSON.stringify({ code: 'WXYZ6789', tvToken: 't2', hostToken: 'h2' }),
    )

    const fetcher = (async (url: string) => {
      if (url === '/api/games/ABCD2345') {
        return new Response(
          JSON.stringify({
            code: 'ABCD2345',
            gameId: 'debate',
            phase: 'lobby',
            playerCount: 3,
          }),
          { status: 200 },
        )
      }
      if (url === '/api/party/WXYZ6789') {
        return new Response(
          JSON.stringify({
            code: 'WXYZ6789',
            guestCount: 5,
            queueCount: 6,
          }),
          { status: 200 },
        )
      }
      return new Response('', { status: 404 })
    }) as typeof fetch

    const tv = await probeSavedTvRooms(fetcher)
    expect(tv.games).toEqual({
      code: 'ABCD2345',
      gameId: 'debate',
      phase: 'lobby',
      playerCount: 3,
    })
    expect(tv.party).toEqual({
      code: 'WXYZ6789',
      guestCount: 5,
      queueCount: 6,
    })

    const html = renderRecentRoomsHtml(
      [
        {
          kind: 'games',
          code: 'ABCD2345',
          url: '/G/ABCD2345',
          gameId: 'debate',
          playerCount: 3,
        },
        {
          kind: 'party',
          code: 'WXYZ6789',
          url: '/P/WXYZ6789',
          queueCount: 6,
        },
      ],
      'hr',
    )
    expect(html).toContain('Aktivne sobe')
    expect(html).toContain('Bez Filtera')
    expect(html).toContain('ABCD-2345')
    expect(html).toContain('Karaoke Party')
    expect(html).toContain('6 pjesama')
  })

  it('enforces 7-hour TTL, 4-room cap, malformed storage resilience, ended-room pruning, and cross-tab safety', async () => {
    const base = 1_700_000_000_000
    // Malformed JSON or non-array storage returns []
    mem.set('mp-party-recent-rooms', '{not-json')
    expect(readRecentRooms(base)).toEqual([])
    mem.set('mp-party-recent-rooms', JSON.stringify({ nope: true }))
    expect(readRecentRooms(base)).toEqual([])

    // 4-room cap keeps newest 4 entries
    const codes = ['AAAA2345', 'BBBB2345', 'CCCC2345', 'DDDD2345', 'EEEE2345']
    codes.forEach((c, idx) =>
      rememberRecentRoom(
        { kind: 'games', code: c, gameId: 'quiz' },
        base + idx * 1000,
      ),
    )
    expect(readRecentRooms(base + 10_000).map((r) => r.code)).toEqual([
      'EEEE2345',
      'DDDD2345',
      'CCCC2345',
      'BBBB2345',
    ])

    // 7-hour TTL drops stale entries cleanly
    const after7h = base + 7 * 60 * 60 * 1000 + 5000
    expect(readRecentRooms(after7h)).toEqual([])

    // Cross-tab addition during async probe is NOT clobbered when pruning an ended room
    mem.clear()
    rememberRecentRoom(
      { kind: 'games', code: 'DEAD2345', gameId: 'quiz' },
      base,
    )
    rememberRecentRoom(
      { kind: 'games', code: 'LVEX2345', gameId: 'debate' },
      base + 1000,
    )

    const fetcher = (async (url: string) => {
      if (url === '/api/games/DEAD2345') {
        // Simulate another tab adding a brand new party room while probe is in flight
        rememberRecentRoom({ kind: 'party', code: 'NEWT2345' }, base + 2000)
        return new Response(
          JSON.stringify({
            code: 'DEAD2345',
            gameId: 'quiz',
            phase: 'ended',
            playerCount: 0,
          }),
          { status: 200 },
        )
      }
      return new Response(
        JSON.stringify({
          code: 'LVEX2345',
          gameId: 'debate',
          phase: 'lobby',
          playerCount: 2,
        }),
        { status: 200 },
      )
    }) as typeof fetch

    const live = await probeLiveRecentRooms(fetcher, base + 3000)
    expect(live.map((r) => r.code)).toEqual(['LVEX2345'])
    // DEAD2345 pruned (phase: ended), LVEX2345 and NEWT2345 (added by other tab) preserved!
    expect(readRecentRooms(base + 3000).map((r) => r.code)).toEqual([
      'NEWT2345',
      'LVEX2345',
    ])

    // Invalid saved TV code is rejected without fetching
    mem.set(
      'mp-games-tv',
      JSON.stringify({ code: '../evil', tvToken: 't', hostToken: 'h' }),
    )
    mem.set(
      'mp-party-tv',
      JSON.stringify({ code: 'BAD', tvToken: 't', hostToken: 'h' }),
    )
    let fetched = 0
    const tvRes = await probeSavedTvRooms((async () => {
      fetched += 1
      return new Response('', { status: 404 })
    }) as typeof fetch)
    expect(tvRes).toEqual({ games: null, party: null })
    expect(fetched).toBe(0)
  })
})
