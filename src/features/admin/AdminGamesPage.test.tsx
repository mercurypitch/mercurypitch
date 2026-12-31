import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PartyGamePack } from '@/lib/party-game-packs'
import { AdminGamesPage } from './AdminGamesPage'

const INITIAL_PACK: PartyGamePack = {
  id: 'pack-1',
  slug: 'zagreb-trivia',
  gameId: 'quiz',
  locale: 'hr',
  title: 'Zagreb Trivia',
  description: 'Kratki paket za test',
  schemaVersion: 1,
  status: 'draft',
  revision: 1,
  items: [
    {
      id: 'q1',
      kind: 'type',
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

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('AdminGamesPage', () => {
  it('loads packs, adds a quiz entry, saves changes, and publishes live', async () => {
    const store: PartyGamePack[] = [structuredClone(INITIAL_PACK)]
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = init?.method ?? 'GET'
        if (url.endsWith('/api/admin/game-packs') && method === 'GET') {
          return new Response(JSON.stringify({ packs: store }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (url.endsWith('/api/admin/game-packs/pack-1') && method === 'PUT') {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<
            string,
            unknown
          >
          store[0] = {
            ...store[0]!,
            title: String(body.title),
            slug: String(body.slug),
            items: body.items as PartyGamePack['items'],
            revision: store[0]!.revision + 1,
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        if (
          url.endsWith('/api/admin/game-packs/pack-1/publish') &&
          method === 'POST'
        ) {
          store[0] = {
            ...store[0]!,
            status: 'published',
            revision: store[0]!.revision + 1,
            publishedAt: '2026-12-30T12:00:00.000Z',
          }
          return new Response(JSON.stringify({ pack: store[0] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
        })
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const dirtyStates: boolean[] = []
    render(() => (
      <AdminGamesPage
        adminKey="test-admin-key"
        onDirtyChange={(d) => dirtyStates.push(d)}
      />
    ))

    await screen.findByDisplayValue('Zagreb Trivia')
    expect(screen.getByText('Entries (1 / 100)')).toBeInTheDocument()

    // Add a new Type question via composer
    await fireEvent.click(screen.getByRole('radio', { name: 'Type answer' }))
    await fireEvent.input(screen.getByLabelText('Question'), {
      target: { value: 'Najveći otok u Hrvatskoj?' },
    })
    await fireEvent.input(
      screen.getByLabelText('Accepted answers (comma-separated)'),
      { target: { value: 'Cres, Krk' } },
    )
    await fireEvent.click(
      screen.getByRole('button', { name: 'Add entry to pack' }),
    )

    expect(screen.getByText('Entries (2 / 100)')).toBeInTheDocument()
    expect(dirtyStates).toContain(true)

    // Publish live -> auto-saves dirty changes first, then calls /publish
    await fireEvent.click(screen.getByRole('button', { name: 'Publish live' }))

    await screen.findByRole('button', { name: 'Move to draft' })
    expect(store[0]!.status).toBe('published')
    expect(store[0]!.items).toHaveLength(2)
  })
})
