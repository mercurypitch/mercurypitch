// ============================================================
// Games worker dev-gating (prod vs dev) & collections JSON round-trip tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { parseCollectionImport, sanitizeCollectionItems, serializeCollectionExport, } from './collections-codec'
import type { GamesEnv } from './env'
import worker from './index'

function makeMockEnv(
  devFeatures: '0' | '1',
  api = 'https://api-dev.mercurypitch.com',
): {
  env: GamesEnv
  lastCreateBody: () => Record<string, unknown> | null
} {
  let createPayload: Record<string, unknown> | null = null
  const env = {
    APP_API: api,
    GAMES_DEV_FEATURES: devFeatures,
    ASSETS: {
      fetch: async (req: Request | string) => {
        const url = typeof req === 'string' ? req : req.url
        return new Response(
          `<!doctype html><html><head><title>Page ${url}</title></head><body>ok</body></html>`,
          {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          },
        )
      },
    } as unknown as Fetcher,
    GAME_ROOM: {
      idFromName: (name: string) => name as unknown as DurableObjectId,
      get: () =>
        ({
          fetch: async (_url: string, init?: RequestInit) => {
            if (typeof init?.body === 'string') {
              createPayload = JSON.parse(init.body) as Record<string, unknown>
            }
            return Response.json({ ok: true }, { status: 201 })
          },
        }) as unknown as DurableObjectStub,
    } as unknown as DurableObjectNamespace,
    GAMES_CREATE_LIMIT: {
      limit: async () => ({ success: true }),
    } as unknown as RateLimit,
    GAMES_JOIN_LIMIT: {
      limit: async () => ({ success: true }),
    } as unknown as RateLimit,
  } as unknown as GamesEnv
  return { env, lastCreateBody: () => createPayload }
}

describe('Games worker dev-domain gating (GAMES_DEV_FEATURES)', () => {
  it('blocks /games/collections (and .html), hides dev flag, and clamps rooms to HR on prod', async () => {
    const { env, lastCreateBody } = makeMockEnv(
      '0',
      'https://api.mercurypitch.com',
    )

    for (const path of [
      '/games/collections',
      '/games/collections/',
      '/games/collections.html',
    ]) {
      const res = await worker.fetch(
        new Request(`https://mercurypitch.com${path}`),
        env,
      )
      expect(res.status).toBe(404)
    }

    const cfgRes = await worker.fetch(
      new Request('https://mercurypitch.com/api/games/config'),
      env,
    )
    expect(await cfgRes.json()).toEqual({
      api: 'https://api.mercurypitch.com',
      devFeatures: false,
    })

    const hubRes = await worker.fetch(
      new Request('https://mercurypitch.com/games'),
      env,
    )
    const hubHtml = await hubRes.text()
    expect(hubHtml).toContain('<meta name="mp-games-dev" content="0" />')
    expect(hubHtml).toContain(
      '<meta name="mp-games-api" content="https://api.mercurypitch.com" />',
    )

    const createRes = await worker.fetch(
      new Request('https://mercurypitch.com/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: 'quiz',
          locale: 'en',
          contentPack: 'en',
        }),
      }),
      env,
    )
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as {
      locale: string
      contentPack: string
    }
    expect(created.locale).toBe('hr')
    expect(created.contentPack).toBe('hr')
    expect(lastCreateBody()?.locale).toBe('hr')
    expect(lastCreateBody()?.contentPack).toBe('hr')
  })

  it('enables /games/collections and EN room creation when GAMES_DEV_FEATURES === "1"', async () => {
    const { env, lastCreateBody } = makeMockEnv('1')

    const colRes = await worker.fetch(
      new Request('https://dev.mercurypitch.com/games/collections'),
      env,
    )
    expect(colRes.status).toBe(200)
    const colHtml = await colRes.text()
    expect(colHtml).toContain('<meta name="mp-games-dev" content="1" />')

    const createRes = await worker.fetch(
      new Request('https://dev.mercurypitch.com/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: 'debate',
          locale: 'en',
          contentPack: 'en',
        }),
      }),
      env,
    )
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as {
      locale: string
      contentPack: string
    }
    expect(created.locale).toBe('en')
    expect(created.contentPack).toBe('en')
    expect(lastCreateBody()?.locale).toBe('en')
    expect(lastCreateBody()?.contentPack).toBe('en')
  })
})

describe('Custom Collections JSON export, import & sanitization', () => {
  it('round-trips quiz collections across choice, type, two_lies, and estimate items', () => {
    const rawItems = [
      {
        kind: 'choice',
        prompt: 'Capital of Iceland?',
        options: ['Oslo', 'Reykjavik', 'Helsinki', 'Nuuk'],
        correctIndex: 1,
        hint: 'Northernmost capital of a sovereign state.',
      },
      {
        kind: 'estimate',
        prompt: 'Height of Eiffel Tower in meters?',
        answer: 330,
        min: 100,
        max: 600,
        unit: 'm',
      },
      {
        kind: 'two_lies',
        prompt: 'Spot the true fact about octopuses',
        options: [
          'They have three hearts',
          'They live 40 years',
          'They have green blood',
        ],
        correctIndex: 0,
      },
      {
        kind: 'type',
        prompt: 'Chemical symbol for tungsten?',
        answerText: 'W',
      },
      { kind: 'choice', prompt: 'x', options: ['Only one'] }, // invalid -> dropped
    ]
    const clean = sanitizeCollectionItems('quiz', rawItems)
    expect(clean).toHaveLength(4)

    const exported = serializeCollectionExport({
      gameId: 'quiz',
      title: 'Friday Trivia',
      description: 'Warmup pack',
      locale: 'en',
      items: clean,
    })
    const parsed = parseCollectionImport(exported)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.draft.title).toBe('Friday Trivia')
    expect(parsed.draft.locale).toBe('en')
    expect(parsed.draft.items).toHaveLength(4)
  })

  it('rejects malformed JSON and empty item arrays cleanly', () => {
    expect(parseCollectionImport('{bad json').ok).toBe(false)
    expect(
      parseCollectionImport(JSON.stringify({ gameId: 'quiz', items: [] })).ok,
    ).toBe(false)
    expect(
      parseCollectionImport(JSON.stringify({ gameId: 'unknown', items: [{}] }))
        .ok,
    ).toBe(false)
  })
})
