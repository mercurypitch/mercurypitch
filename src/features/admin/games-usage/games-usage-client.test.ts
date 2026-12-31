import { describe, expect, it, vi } from 'vitest'
import { ADMIN_ACCESS_SENTINEL } from '@/lib/admin-api'
import { emptyUsage, someUsage } from './games-usage.fixture'
import { fetchGamesUsage } from './games-usage-client'

const answering = (body: unknown, status = 200) =>
  vi.fn(async (_input: string, _init?: RequestInit) =>
    Response.json(body, { status }),
  )

describe('fetchGamesUsage', () => {
  it('asks for one range, with the admin key', async () => {
    const fetcher = answering(someUsage('30d'))
    const answer = await fetchGamesUsage('placeholder-key', '30d', fetcher)
    expect(answer).toEqual({ ok: true, value: someUsage('30d') })
    const [url, init] = fetcher.mock.calls[0]!
    expect(url).toMatch(/\/api\/admin\/game-analytics\?range=30d$/)
    expect(init?.method).toBe('GET')
    expect(init?.headers).toMatchObject({ 'X-Admin-Key': 'placeholder-key' })
  })

  it('goes through the site’s own proxy in a Cloudflare Access session', async () => {
    const fetcher = answering(emptyUsage('all'))
    await fetchGamesUsage(ADMIN_ACCESS_SENTINEL, 'all', fetcher)
    const [url, init] = fetcher.mock.calls[0]!
    expect(url).toBe('/api/admin-proxy/admin/game-analytics?range=all')
    expect(init?.credentials).toBe('same-origin')
    expect(init?.headers).not.toHaveProperty('X-Admin-Key')
  })

  it('says why there are no numbers', async () => {
    const errorOf = async (fetcher: Parameters<typeof fetchGamesUsage>[2]) => {
      const answer = await fetchGamesUsage('placeholder-key', '7d', fetcher)
      return answer.ok ? 'none' : answer.error.kind
    }
    expect(await errorOf(answering({ error: 'Admin key required' }, 403))).toBe(
      'forbidden',
    )
    expect(await errorOf(answering({ error: 'Not found' }, 404))).toBe(
      'refused',
    )
    expect(await errorOf(vi.fn().mockRejectedValue(new Error('down')))).toBe(
      'offline',
    )
  })

  it.each([
    ['a page instead of an answer', 'hello'],
    ['an answer without its totals', { ...emptyUsage('7d'), totals: {} }],
    ['an answer without a game', { ...emptyUsage('7d'), games: {} }],
    ['an answer without its trend', { ...emptyUsage('7d'), trend: undefined }],
    ['a range nobody asked for', { ...emptyUsage('7d'), range: '90d' }],
  ])('refuses %s', async (_what, body) => {
    const answer = await fetchGamesUsage(
      'placeholder-key',
      '7d',
      answering(body),
    )
    expect(answer).toMatchObject({ ok: false, error: { kind: 'unreadable' } })
  })
})
