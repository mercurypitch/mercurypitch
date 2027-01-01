// ============================================================
// Collections store — what the lobby finds on this phone
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newDoc, putEntry, setField } from './collections-doc'
import { fetchAccountName, listPartyCollections } from './collections-store'
import type { Shelf } from './collections-vault'
import { newKept, openVault } from './collections-vault'

const signedOut = { signedIn: false, name: null, token: '' }
let map: Map<string, string>

const shelf = (): Shelf => ({
  get: (key) => map.get(key) ?? null,
  set: (key, value) => map.set(key, value) !== undefined,
  remove: (key) => void map.delete(key),
  keys: () => [...map.keys()],
  onOutside: () => {},
})

beforeEach(() => {
  map = new Map()
  const localStorage = {
    getItem: (key: string) => map.get(key) ?? null,
    key: (at: number) => [...map.keys()][at] ?? null,
    get length() {
      return map.size
    },
  }
  vi.stubGlobal('window', {
    localStorage,
    setTimeout,
    clearTimeout,
    crypto: globalThis.crypto,
  })
  vi.stubGlobal('document', { querySelector: () => null })
})
afterEach(() => vi.unstubAllGlobals())

const question = (id: string, prompt: string) => ({
  id,
  kind: 'type' as const,
  prompt,
  answerText: 'Zagreb',
  hint: '',
})

describe('the collections on this phone', () => {
  it('are there for the lobby, with their finished questions only', async () => {
    const vault = openVault({
      owner: 'device',
      shelf: shelf(),
      mirror: {
        all: async () => ({}),
        put: async () => false,
        sweep: async () => {},
      },
    })
    let doc = setField(newDoc('quiz', 'hr'), 'pa', 'title', 'Petak')
    doc = putEntry(doc, 'pa', {
      id: 'q1',
      done: question('q1', 'Glavni grad Hrvatske?'),
      typed: null,
    })
    doc = putEntry(doc, 'pa', {
      id: 'q2',
      done: null,
      typed: { kind: 'type', correct: 0, text: { prompt: 'Koji' } },
    })
    vault.put(newKept('a', doc, 1_000))
    const unnamed = setField(newDoc('debate', 'hr'), 'pa', 'title', '')
    vault.put(newKept('b', unnamed, 2_000))
    vault.put({ ...newKept('c', doc, 3_000), gone: true })

    const { collections } = await listPartyCollections(signedOut)
    expect(collections).toMatchObject([
      { id: 'b', gameId: 'debate', title: 'Moja debata', items: [] },
      { id: 'a', title: 'Petak', items: [{ prompt: 'Glavni grad Hrvatske?' }] },
    ])
    expect(collections[1]?.items).toHaveLength(1)
  })

  it('are found also where the page kept them before', async () => {
    const old = {
      id: 'local-1',
      gameId: 'quiz',
      title: 'Stari',
      description: '',
      locale: 'hr',
      items: [question('q1', 'Glavni grad Hrvatske?')],
      updatedAt: '2026-12-30T10:00:00.000Z',
    }
    map.set('mp-games-local-collections', JSON.stringify([old, { id: 5 }]))
    map.set('mp:games-col:device:x', 'not json')
    map.set('mp:games-col:somebody:y', JSON.stringify({ id: 'y', row: old }))
    const { collections } = await listPartyCollections(signedOut)
    expect(collections.map((col) => col.title)).toEqual(['Stari'])
  })
})

describe('the name of the account', () => {
  const answer = (status: number, body: unknown) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(body), { status })),
    )

  it('is the one somebody chose, or their address', async () => {
    answer(200, { user: { email: 'x@example.com' }, profile: null })
    expect(await fetchAccountName('t')).toBe('x@example.com')
    answer(200, { user: {}, profile: { displayName: ' Nika ' } })
    expect(await fetchAccountName('t')).toBe('Nika')
  })

  it('is unknown without an answer', async () => {
    answer(401, {})
    expect(await fetchAccountName('t')).toBeNull()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    expect(await fetchAccountName('t')).toBeNull()
  })
})
