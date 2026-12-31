import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchLiveGamePacks, livePacksToDebatePool, livePacksToQuizPool, resetLivePacksCache, } from './live-packs'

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

  it('falls back gracefully to cached packs or empty list on network errors', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('offline'))
    const packs = await fetchLiveGamePacks('https://api-down.test', {
      fetcher: failing as unknown as typeof fetch,
    })
    expect(packs).toEqual([])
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
})
