// @vitest-environment node
//
// ── Party Game Packs (Admin CMS + Public Versioned Feed) ────────────
//
// Drives 0077_party_game_packs.sql + party-game-packs-routes.ts through the
// real db-worker fetch handler over in-memory SQLite.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartyGamePack, PublicPartyGamePacksResponse, } from '../../../src/lib/party-game-packs'
import { ADMIN_GAME_PACKS_PATH, PUBLIC_GAME_PACKS_PATH, } from '../../../src/lib/party-game-packs'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const ADMIN_KEY = 'party-game-packs-integration-admin-key'
const ADMIN = { 'X-Admin-Key': ADMIN_KEY }
const T1 = '2026-12-30T10:00:00.000Z'
const T2 = '2026-12-30T10:05:00.000Z'
const T3 = '2026-12-30T10:10:00.000Z'

let sqlite: DatabaseSync
let env: Env

function call(
  method: string,
  path: string,
  options: {
    body?: unknown
    raw?: string
    headers?: Record<string, string>
  } = {},
): Promise<Response> {
  const { body, raw, headers = {} } = options
  const text = raw ?? (body === undefined ? undefined : JSON.stringify(body))
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method,
      headers:
        text === undefined
          ? headers
          : { 'Content-Type': 'application/json', ...headers },
      body: text,
    }),
    env,
    {} as ExecutionContext,
  )
}

function sampleQuizPack(overrides: Record<string, unknown> = {}) {
  return {
    gameId: 'quiz',
    locale: 'hr',
    title: 'Glazbeni Kviz #1',
    description: 'Domaći i strani hitovi',
    slug: 'glazbeni-kviz-1',
    schemaVersion: 1,
    items: [
      {
        id: 'q1',
        kind: 'choice',
        prompt: 'Koji bend pjeva Cesaricu?',
        options: [
          'Oliver Dragojević',
          'Prljavo kazalište',
          'Parni valjak',
          'Gibonni',
        ],
        correctIndex: 0,
        hint: 'Split',
        explanation: 'Autor je Gibonni, izveo Oliver.',
      },
    ],
    ...overrides,
  }
}

function sampleDebatePack(overrides: Record<string, unknown> = {}) {
  return {
    gameId: 'debate',
    locale: 'en',
    title: 'Late Night Debates',
    description: 'Hot takes for 2am',
    slug: 'late-night-debates',
    schemaVersion: 1,
    items: [
      {
        id: 'd1',
        statement: 'Cereal is technically a cold soup',
        stanceA: 'It is soup',
        stanceB: 'Never a soup',
        hintsA: ['Broth plus solids'],
        hintsB: ['Soup must be savory'],
      },
    ],
    ...overrides,
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(T1))
  sqlite = new DatabaseSync(':memory:')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    ALLOWED_ORIGINS: 'localhost',
    ADMIN_KEY,
  }
})

afterEach(() => {
  vi.useRealTimers()
  sqlite.close()
})

describe('admin auth and lifecycle for /api/admin/game-packs', () => {
  it('blocks unauthenticated or wrong-key requests on all admin routes (GET, POST, PUT, publish, unpublish, DELETE)', async () => {
    const listRes = await call('GET', ADMIN_GAME_PACKS_PATH)
    const createRes = await call('POST', ADMIN_GAME_PACKS_PATH, {
      body: sampleQuizPack(),
      headers: { 'X-Admin-Key': 'wrong' },
    })
    const putRes = await call('PUT', `${ADMIN_GAME_PACKS_PATH}/fake`, {
      body: sampleQuizPack(),
      headers: { 'X-Admin-Key': 'wrong' },
    })
    const pubRes = await call('POST', `${ADMIN_GAME_PACKS_PATH}/fake/publish`)
    const unpubRes = await call(
      'POST',
      `${ADMIN_GAME_PACKS_PATH}/fake/unpublish`,
    )
    const delRes = await call('DELETE', `${ADMIN_GAME_PACKS_PATH}/fake`)

    expect([
      listRes.status,
      createRes.status,
      putRes.status,
      pubRes.status,
      unpubRes.status,
      delRes.status,
    ]).toEqual([403, 403, 403, 403, 403, 403])
  })

  it('creates draft, blocks publishing empty pack, publishes, updates, unpublishes, and deletes', async () => {
    // 1. Empty draft can be saved, but cannot be published until it has entries
    const emptyRes = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleQuizPack({ items: [] }),
    })
    expect(emptyRes.status).toBe(201)
    const createdEmpty = ((await emptyRes.json()) as { pack: PartyGamePack })
      .pack
    expect(createdEmpty.status).toBe('draft')
    expect(createdEmpty.revision).toBe(1)

    const badPub = await call(
      'POST',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}/publish`,
      { headers: ADMIN },
    )
    expect(badPub.status).toBe(400)

    // 2. Draft pack is NOT visible in public feed
    const pubBefore = await call('GET', PUBLIC_GAME_PACKS_PATH)
    expect(
      ((await pubBefore.json()) as PublicPartyGamePacksResponse).packs,
    ).toEqual([])

    // 3. Add item via PUT -> revision bumps to 2
    vi.setSystemTime(new Date(T2))
    const putRes = await call(
      'PUT',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}`,
      {
        headers: ADMIN,
        body: sampleQuizPack(),
      },
    )
    expect(putRes.status).toBe(200)
    const updated = ((await putRes.json()) as { pack: PartyGamePack }).pack
    expect(updated.revision).toBe(2)
    expect(updated.items).toHaveLength(1)

    // 4. Publish -> status becomes published, revision bumps to 3, visible publicly
    vi.setSystemTime(new Date(T3))
    const pubRes = await call(
      'POST',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}/publish`,
      { headers: ADMIN },
    )
    expect(pubRes.status).toBe(200)
    const published = ((await pubRes.json()) as { pack: PartyGamePack }).pack
    expect(published.status).toBe('published')
    expect(published.revision).toBe(3)
    expect(published.publishedAt).toBe(T3)

    // Cannot wipe items on a live published pack without unpublishing first
    const wipeRes = await call(
      'PUT',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}`,
      {
        headers: ADMIN,
        body: sampleQuizPack({ items: [] }),
      },
    )
    expect(wipeRes.status).toBe(400)

    // 5. Public feed now serves it with ETag + 304 support
    const feedRes = await call(
      'GET',
      `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=1`,
    )
    expect(feedRes.status).toBe(200)
    const etag = feedRes.headers.get('ETag')
    expect(etag).toBeTruthy()
    expect(feedRes.headers.get('Cache-Control')).toContain('public, max-age=60')
    const feed = (await feedRes.json()) as PublicPartyGamePacksResponse
    expect(feed.packs).toHaveLength(1)
    expect(feed.packs[0]?.slug).toBe('glazbeni-kviz-1')
    expect(
      'updatedBy' in (feed.packs[0] as unknown as Record<string, unknown>),
    ).toBe(false)

    const notModified = await call(
      'GET',
      `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=1`,
      {
        headers: { 'If-None-Match': etag as string },
      },
    )
    expect(notModified.status).toBe(304)

    // 6. Unpublish hides it immediately from public feed and bumps revision
    const staleUnpub = await call(
      'POST',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}/unpublish`,
      { headers: ADMIN, body: { expectedRevision: 1 } },
    )
    expect(staleUnpub.status).toBe(409)

    const unpubRes = await call(
      'POST',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}/unpublish`,
      { headers: ADMIN, body: { expectedRevision: published.revision } },
    )
    expect(unpubRes.status).toBe(200)
    const unpublished = ((await unpubRes.json()) as { pack: PartyGamePack })
      .pack
    expect(unpublished.status).toBe('draft')
    expect(unpublished.revision).toBe(published.revision + 1)
    const afterUnpub = await call('GET', PUBLIC_GAME_PACKS_PATH)
    expect(
      ((await afterUnpub.json()) as PublicPartyGamePacksResponse).packs,
    ).toEqual([])

    // Stale expectedRevision on PUT returns 409 Conflict
    const stalePut = await call(
      'PUT',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}`,
      {
        headers: ADMIN,
        body: sampleQuizPack({ expectedRevision: 1 }),
      },
    )
    expect(stalePut.status).toBe(409)

    // Unsupported schemaVersion > 1 rejected on write
    const badVerWrite = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleQuizPack({ slug: 'future-v2', schemaVersion: 2 }),
    })
    expect(badVerWrite.status).toBe(400)

    // 7. Delete removes the row completely
    const delRes = await call(
      'DELETE',
      `${ADMIN_GAME_PACKS_PATH}/${createdEmpty.id}`,
      {
        headers: ADMIN,
      },
    )
    expect(delRes.status).toBe(200)
    const listAfter = await call('GET', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
    })
    expect(
      ((await listAfter.json()) as { packs: PartyGamePack[] }).packs,
    ).toEqual([])
  })

  it('rejects duplicate slugs with 409', async () => {
    const first = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleQuizPack(),
    })
    expect(first.status).toBe(201)
    const dup = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleQuizPack({
        title: 'Different Title',
        slug: 'glazbeni-kviz-1',
      }),
    })
    expect(dup.status).toBe(409)
  })
})

describe('public schemaVersion, gameId, and locale filtering', () => {
  it('filters published packs by supported schemaVersion, gameId, and locale', async () => {
    const r1 = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleQuizPack({ schemaVersion: 1 }),
    })
    const p1 = ((await r1.json()) as { pack: PartyGamePack }).pack
    await call('POST', `${ADMIN_GAME_PACKS_PATH}/${p1.id}/publish`, {
      headers: ADMIN,
    })

    const r2 = await call('POST', ADMIN_GAME_PACKS_PATH, {
      headers: ADMIN,
      body: sampleDebatePack({ schemaVersion: 1 }),
    })
    const p2 = ((await r2.json()) as { pack: PartyGamePack }).pack
    await call('POST', `${ADMIN_GAME_PACKS_PATH}/${p2.id}/publish`, {
      headers: ADMIN,
    })
    // Simulate a future v2 pack already stored in D1 to verify client version gating.
    sqlite
      .prepare('UPDATE party_game_packs SET schema_version = 2 WHERE id = ?')
      .run(p2.id)

    // Missing schemaVersion defaults to 1, so only v1 packs are returned.
    const defaultRes = await call('GET', PUBLIC_GAME_PACKS_PATH)
    const defaultBody =
      (await defaultRes.json()) as PublicPartyGamePacksResponse
    expect(defaultBody.packs.map((p) => p.slug)).toEqual(['glazbeni-kviz-1'])

    // Client supporting schemaVersion=1 only sees v1 packs (never v2!)
    const v1Res = await call('GET', `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=1`)
    const v1Body = (await v1Res.json()) as PublicPartyGamePacksResponse
    expect(v1Body.packs.map((p) => p.slug)).toEqual(['glazbeni-kviz-1'])

    // Client supporting schemaVersion=2 sees both v1 and v2 packs
    const v2Res = await call('GET', `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=2`)
    const v2Body = (await v2Res.json()) as PublicPartyGamePacksResponse
    expect(v2Body.packs.map((p) => p.slug).sort()).toEqual([
      'glazbeni-kviz-1',
      'late-night-debates',
    ])

    // Filter by gameId and locale
    const debateEn = await call(
      'GET',
      `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=2&gameId=debate&locale=en`,
    )
    const debateBody = (await debateEn.json()) as PublicPartyGamePacksResponse
    expect(debateBody.packs.map((p) => p.slug)).toEqual(['late-night-debates'])

    // Invalid schemaVersion rejected cleanly
    const badVer = await call(
      'GET',
      `${PUBLIC_GAME_PACKS_PATH}?schemaVersion=abc`,
    )
    expect(badVer.status).toBe(400)
  })
})
