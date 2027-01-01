// ============================================================
// Old drafts — what the page kept before comes along, once
// ============================================================

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { takeOverOldDrafts } from './collections-old-drafts'
import type { Shelf, Vault } from './collections-vault'
import { openVault } from './collections-vault'

const OLD_LIST = 'mp-games-local-collections'

let stored: { [key: string]: string } = {}
let isFull = false

/** localStorage as one tab sees it. */
const shelf: Shelf = {
  get: (key) => stored[key] ?? null,
  set: (key, value) => {
    if (!isFull) stored[key] = value
    return !isFull
  },
  remove: (key) => void delete stored[key],
  keys: () => Object.keys(stored),
  onOutside: () => {},
}

const open = (): Vault =>
  openVault({
    owner: 'device',
    shelf,
    mirror: {
      all: () => Promise.resolve({}),
      put: () => Promise.resolve(false),
      sweep: () => Promise.resolve(),
    },
  })

beforeAll(() => vi.stubGlobal('window', globalThis))
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  stored = {}
  isFull = false
})

describe('takeOverOldDrafts', () => {
  const old = JSON.stringify([
    {
      id: 'local-abc-1234',
      gameId: 'debate',
      title: 'Stara debata',
      description: 'Za petak',
      locale: 'hr',
      items: [{ id: 'd1', statement: 'Ljeto je precijenjeno.' }],
      updatedAt: '2026-12-24T18:00:00.000Z',
    },
    { id: 'local-broken', gameId: 'chess' },
  ])

  it('brings the drafts of the page before along, once', () => {
    stored[OLD_LIST] = old
    const vault = open()
    takeOverOldDrafts(shelf, vault, 'pa')
    takeOverOldDrafts(shelf, vault, 'pa')
    expect(vault.all()).toHaveLength(1)
    const [kept] = vault.all()
    expect(kept?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-/)
    expect(kept?.doc.title).toBe('Stara debata')
    expect(kept?.doc.entries[0]?.edits).toEqual({ pa: 1 })
    expect(stored[OLD_LIST]).toBeUndefined()
  })

  it('makes one collection out of it when two tabs do it at once', () => {
    stored[OLD_LIST] = old
    takeOverOldDrafts(shelf, open(), 'pa')
    stored[OLD_LIST] = old
    const vault = open()
    takeOverOldDrafts(shelf, vault, 'pb')
    expect(vault.all()).toHaveLength(1)
    expect(vault.all()[0]?.doc.entries).toHaveLength(1)
  })

  it('leaves the old ones where they are when nothing can be saved', () => {
    stored[OLD_LIST] = old
    isFull = true
    takeOverOldDrafts(shelf, open(), 'pa')
    expect(stored[OLD_LIST]).toBe(old)
  })
})
