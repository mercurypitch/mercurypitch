import { describe, expect, it, vi } from 'vitest'
import { ADMIN_ACCESS_SENTINEL } from '@/lib/admin-api'
import { createAdminGamePack, deleteAdminGamePack, fetchAdminGamePacks, publishAdminGamePack, updateAdminGamePack, } from './games-packs-client'

const SAMPLE_PACK = {
  id: 'pack-1',
  slug: 'pub-quiz-1',
  gameId: 'quiz' as const,
  locale: 'hr' as const,
  title: 'Pub Kviz #1',
  description: 'Domaća pitanja',
  schemaVersion: 1,
  status: 'draft' as const,
  revision: 1,
  items: [
    {
      id: 'q1',
      kind: 'type' as const,
      prompt: 'Glavni grad Hrvatske?',
      answerText: 'Zagreb',
      hint: 'Z',
    },
  ],
  publishedAt: null,
  createdAt: '2026-12-30T10:00:00.000Z',
  updatedAt: '2026-12-30T10:00:00.000Z',
  updatedBy: null,
}

describe('games-packs-client', () => {
  it('routes Access sessions through /api/admin-proxy without X-Admin-Key', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ packs: [SAMPLE_PACK] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const res = await fetchAdminGamePacks(ADMIN_ACCESS_SENTINEL, fetcher)
    expect(res.ok).toBe(true)
    if (res.ok) expect(res.value).toHaveLength(1)

    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/admin-proxy/admin/game-packs')
    expect(init.credentials).toBe('same-origin')
    expect(
      (init.headers as Record<string, string>)['X-Admin-Key'],
    ).toBeUndefined()
  })

  it('sends X-Admin-Key in key mode and maps 403 to forbidden', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Admin key required' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const res = await fetchAdminGamePacks('secret-key', fetcher)
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error.kind).toBe('forbidden')
    const [, init] = fetcher.mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>)['X-Admin-Key']).toBe(
      'secret-key',
    )
  })

  it('supports create, update, publish, and delete calls', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ pack: SAMPLE_PACK }), { status: 201 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ pack: { ...SAMPLE_PACK, revision: 2 } }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            pack: { ...SAMPLE_PACK, status: 'published', revision: 3 },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true, id: 'pack-1' }), {
          status: 200,
        }),
      )

    const created = await createAdminGamePack(
      'k',
      {
        slug: 'pub-quiz-1',
        gameId: 'quiz',
        locale: 'hr',
        title: 'Pub Kviz #1',
        description: 'Domaća pitanja',
        schemaVersion: 1,
        items: SAMPLE_PACK.items,
      },
      fetcher,
    )
    expect(created.ok).toBe(true)

    const updated = await updateAdminGamePack(
      'k',
      'pack-1',
      {
        slug: 'pub-quiz-1',
        gameId: 'quiz',
        locale: 'hr',
        title: 'Pub Kviz #1',
        description: 'Domaća pitanja',
        schemaVersion: 1,
        items: SAMPLE_PACK.items,
      },
      fetcher,
    )
    expect(updated.ok && updated.value.revision).toBe(2)

    const published = await publishAdminGamePack(
      'k',
      'pack-1',
      true,
      2,
      fetcher,
    )
    expect(published.ok && published.value.status).toBe('published')
    const [, pubInit] = fetcher.mock.calls[2] as [string, RequestInit]
    expect(JSON.parse(String(pubInit.body))).toEqual({ expectedRevision: 2 })

    const deleted = await deleteAdminGamePack('k', 'pack-1', fetcher)
    expect(deleted.ok && deleted.value.deleted).toBe(true)
  })
})
