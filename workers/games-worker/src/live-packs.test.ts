import { afterEach, describe, expect, it, vi } from 'vitest'
import type { GamesEnv } from './env'
import gamesWorker from './index'
import { fetchLiveGamePacks, fetchLiveGamePacksResult, livePacksToDebatePool, livePacksToQuizPool, resetLivePacksCache, summarizeLivePacks, } from './live-packs'

afterEach(() => {
  resetLivePacksCache()
})

describe('live-packs fetcher and pool converters', () => {
  it('returns empty list immediately when APP_API is unset (offline LAN mode)', async () => {
    const spy = vi.fn()
    const packs = await fetchLiveGamePacks('', {
      fetcher: spy as unknown as typeof fetch,
    })
    expect(packs).toEqual([])
    expect(spy).not.toHaveBeenCalled()
  })

  it('caches packs for 60s and revalidates with If-None-Match (304)', async () => {
    const payload = {
      schemaVersion: 1,
      updatedAt: '2026-12-30T10:00:00.000Z',
      packs: [
        {
          id: 'p1',
          slug: 'kviz-glazba',
          gameId: 'quiz',
          locale: 'hr',
          title: 'Glazbeni Kviz',
          description: 'Hitovi',
          schemaVersion: 1,
          revision: 2,
          items: [
            {
              id: 'q1',
              kind: 'type',
              prompt: 'Tko pjeva Cesaricu?',
              answerText: 'Oliver Dragojević',
              hint: 'Split',
            },
          ],
          publishedAt: '2026-12-30T10:00:00.000Z',
          updatedAt: '2026-12-30T10:00:00.000Z',
        },
        {
          id: 'p2',
          slug: 'future-v2',
          gameId: 'quiz',
          locale: 'hr',
          title: 'Future Pack',
          description: '',
          schemaVersion: 2,
          revision: 1,
          items: [
            {
              id: 'q2',
              kind: 'type',
              prompt: 'Future Q?',
              answerText: 'Yes',
              hint: '',
            },
          ],
          publishedAt: '2026-12-30T10:00:00.000Z',
          updatedAt: '2026-12-30T10:00:00.000Z',
        },
      ],
    }

    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'Content-Type': 'application/json', ETag: '"tag-1"' },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 304 }))

    const first = await fetchLiveGamePacks('https://api.test', {
      fetcher: fetcher as unknown as typeof fetch,
      nowMs: 1_000,
    })
    expect(first).toHaveLength(1)
    expect(first[0]?.slug).toBe('kviz-glazba')

    // Within TTL: served from cache without hitting network
    const second = await fetchLiveGamePacks('https://api.test', {
      fetcher: fetcher as unknown as typeof fetch,
      nowMs: 30_000,
    })
    expect(second).toHaveLength(1)
    expect(fetcher).toHaveBeenCalledTimes(1)

    // After TTL: sends If-None-Match and keeps cached packs on 304
    const third = await fetchLiveGamePacks('https://api.test', {
      fetcher: fetcher as unknown as typeof fetch,
      nowMs: 70_000,
    })
    expect(third).toHaveLength(1)
    expect(fetcher).toHaveBeenCalledTimes(2)
    const secondInit = fetcher.mock.calls[1]?.[1] as RequestInit
    expect(
      (secondInit.headers as Record<string, string>)['If-None-Match'],
    ).toBe('"tag-1"')
  })

  it('caches failures briefly, throttles forceRefresh, and never shares hung promises across callers', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const failing = vi.fn().mockRejectedValue(new Error('offline'))

    const first = await fetchLiveGamePacksResult('https://api-down.test', {
      fetcher: failing as unknown as typeof fetch,
      nowMs: 1_000,
    })
    expect(first).toEqual({ ok: false, packs: [] })
    expect(failing).toHaveBeenCalledTimes(1)

    // Within failure cooldown (15s), second call returns cached failure without hitting network
    const second = await fetchLiveGamePacksResult('https://api-down.test', {
      fetcher: failing as unknown as typeof fetch,
      nowMs: 5_000,
    })
    expect(second).toEqual({ ok: false, packs: [] })
    expect(failing).toHaveBeenCalledTimes(1)

    // forceRefresh within 10s cooldown is throttled
    await fetchLiveGamePacksResult('https://api-down.test', {
      forceRefresh: true,
      fetcher: failing as unknown as typeof fetch,
      nowMs: 6_000,
    })
    expect(failing).toHaveBeenCalledTimes(1)

    // After 10s cooldown, forceRefresh retries upstream
    await fetchLiveGamePacksResult('https://api-down.test', {
      forceRefresh: true,
      fetcher: failing as unknown as typeof fetch,
      nowMs: 12_000,
    })
    expect(failing).toHaveBeenCalledTimes(2)
    warnSpy.mockRestore()
  })

  it('serves /api/games/live-packs with metadata + itemCount (never answers) and 503 on cold upstream outage', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const env = {
      APP_API: 'https://api-route.test',
      GAMES_DEV_FEATURES: '1',
    } as unknown as GamesEnv

    const fetchStub = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            schemaVersion: 1,
            updatedAt: '2026-12-30T10:00:00.000Z',
            packs: [
              {
                id: 'p-live',
                slug: 'secret-answers',
                gameId: 'quiz',
                locale: 'hr',
                title: 'Tajni Kviz',
                description: 'Opis',
                schemaVersion: 1,
                revision: 1,
                items: [
                  {
                    id: 'q1',
                    kind: 'choice',
                    prompt: 'Tajno pitanje?',
                    options: ['Odgovor A', 'Odgovor B'],
                    correctIndex: 1,
                    hint: 'Hint',
                  },
                ],
                publishedAt: '2026-12-30T10:00:00.000Z',
                updatedAt: '2026-12-30T10:00:00.000Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )

    // Cold upstream outage -> 503 no-store (never cacheable 200 [])
    const outage = await gamesWorker.fetch(
      new Request('https://games.test/api/games/live-packs'),
      env,
    )
    expect(outage.status).toBe(503)
    expect(outage.headers.get('Cache-Control')).toBe('no-store')

    // After resetting cache, live endpoint returns summary with itemCount and NO items/answers
    resetLivePacksCache()
    const okRes = await gamesWorker.fetch(
      new Request('https://games.test/api/games/live-packs?gameId=quiz'),
      env,
    )
    expect(okRes.status).toBe(200)
    const body = (await okRes.json()) as {
      packs: Array<Record<string, unknown>>
    }
    expect(body.packs).toHaveLength(1)
    expect(body.packs[0]?.itemCount).toBe(1)
    expect('items' in (body.packs[0] ?? {})).toBe(false)
    expect(JSON.stringify(body)).not.toContain('Odgovor B')
    expect(summarizeLivePacks([])).toEqual([])

    fetchStub.mockRestore()
    warnSpy.mockRestore()
  })

  it('converts published quiz and debate packs into namespaced pools', () => {
    const quizPool = livePacksToQuizPool(
      [
        {
          id: 'p1',
          slug: 'rock-90s',
          gameId: 'quiz',
          locale: 'en',
          title: '90s Rock',
          description: '',
          schemaVersion: 1,
          revision: 1,
          items: [
            {
              id: 'q1',
              kind: 'choice',
              prompt: 'Who released Nevermind?',
              options: ['Nirvana', 'Oasis', 'Blur', 'Pulp'],
              correctIndex: 0,
              hint: 'Seattle',
            },
          ],
          publishedAt: null,
          updatedAt: '',
        },
      ],
      'en',
      'en',
    )
    expect(quizPool.questions).toHaveLength(1)
    expect(quizPool.questions[0]?.topicId).toBe('live:rock-90s')
    expect(quizPool.topicNames['live:rock-90s']).toBe('90s Rock')

    const debatePool = livePacksToDebatePool(
      [
        {
          id: 'p2',
          slug: 'summer-takes',
          gameId: 'debate',
          locale: 'hr',
          title: 'Ljetne rasprave',
          description: '',
          schemaVersion: 1,
          revision: 1,
          items: [
            {
              id: 'd1',
              statement: 'Klima u autu mora biti na 18 stupnjeva',
              stanceA: 'ZA polarno',
              stanceB: 'PROTIV smrzavanja',
            },
          ],
          publishedAt: null,
          updatedAt: '',
        },
      ],
      'hr',
      'hr',
    )
    expect(debatePool).toHaveLength(1)
    expect(debatePool[0]?.topicName).toBe('Ljetne rasprave')
    expect(debatePool[0]?.prompt.hintsA.length).toBeGreaterThan(0)
  })

  it('prevents an older failing fetch from blanking a newer cached success and round-robins across packs above 120 items', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let rejectSlow: (err: Error) => void = () => {}
    const slowPromise = new Promise<Response>((_res, rej) => {
      rejectSlow = rej
    })
    const goodPayload = {
      schemaVersion: 1,
      updatedAt: '2026-12-30T10:00:00.000Z',
      packs: [
        {
          id: 'p1',
          slug: 'good-pack',
          gameId: 'quiz',
          locale: 'hr',
          title: 'Good Pack',
          description: '',
          schemaVersion: 1,
          revision: 1,
          items: [
            {
              id: 'q1',
              kind: 'type',
              prompt: 'Glavni grad?',
              answerText: 'Zagreb',
              hint: '',
            },
          ],
          publishedAt: '2026-12-30T10:00:00.000Z',
          updatedAt: '2026-12-30T10:00:00.000Z',
        },
      ],
    }

    // Request A starts at t=1000 and hangs; Request B starts at t=1500 and succeeds
    const reqA = fetchLiveGamePacksResult('https://api-race.test', {
      fetcher: (() => slowPromise) as unknown as typeof fetch,
      nowMs: 1_000,
    })
    const reqB = await fetchLiveGamePacksResult('https://api-race.test', {
      fetcher: (async () =>
        new Response(JSON.stringify(goodPayload), {
          status: 200,
        })) as unknown as typeof fetch,
      nowMs: 1_500,
    })
    expect(reqB.ok).toBe(true)
    expect(reqB.packs).toHaveLength(1)

    // Now Request A finally times out -> MUST NOT blank Request B's cached packs!
    rejectSlow(new Error('timeout'))
    const resA = await reqA
    expect(resA.ok).toBe(true)
    expect(resA.packs).toHaveLength(1)

    const after = await fetchLiveGamePacksResult('https://api-race.test', {
      nowMs: 2_000,
    })
    expect(after.ok).toBe(true)
    expect(after.packs).toHaveLength(1)

    // Round-robin sampling ensures Pack B isn't shut out when Pack A has 100 items
    const packAItems = Array.from({ length: 100 }, (_, i) => ({
      id: `a-${i}`,
      kind: 'type' as const,
      prompt: `Pack A question ${i}?`,
      answerText: 'A',
      hint: '',
    }))
    const packBItems = Array.from({ length: 50 }, (_, i) => ({
      id: `b-${i}`,
      kind: 'type' as const,
      prompt: `Pack B question ${i}?`,
      answerText: 'B',
      hint: '',
    }))
    const sampled = livePacksToQuizPool(
      [
        {
          id: 'pa',
          slug: 'pack-a',
          gameId: 'quiz',
          locale: 'hr',
          title: 'Pack A',
          description: '',
          schemaVersion: 1,
          revision: 1,
          items: packAItems,
          publishedAt: null,
          updatedAt: '',
        },
        {
          id: 'pb',
          slug: 'pack-b',
          gameId: 'quiz',
          locale: 'hr',
          title: 'Pack B',
          description: '',
          schemaVersion: 1,
          revision: 1,
          items: packBItems,
          publishedAt: null,
          updatedAt: '',
        },
      ],
      'hr',
      'hr',
    )
    expect(sampled.questions).toHaveLength(120)
    const fromA = sampled.questions.filter((q) => q.topicId === 'live:pack-a')
    const fromB = sampled.questions.filter((q) => q.topicId === 'live:pack-b')
    expect(fromB.length).toBe(50)
    expect(fromA.length).toBe(70)
    warnSpy.mockRestore()
  })
})
