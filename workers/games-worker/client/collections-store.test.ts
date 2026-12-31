import { beforeEach, describe, expect, it } from 'vitest'
import { readLocalCollections, saveLocalCollectionSync, savePartyCollection, } from './collections-store'

const mem = new Map<string, string>()
let failWrites = false

function installFakeDom(): void {
  mem.clear()
  failWrites = false
  const storage = {
    getItem: (k: string) => (mem.has(k) ? (mem.get(k) as string) : null),
    setItem: (k: string, v: string) => {
      if (failWrites) throw new Error('QuotaExceededError')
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
  Object.defineProperty(globalThis, 'document', {
    value: {
      querySelector: () => null,
    },
    configurable: true,
    writable: true,
  })
}

describe('collections-store local autosave & storage failure handling', () => {
  beforeEach(() => {
    installFakeDom()
  })

  it('saves untitled local drafts under fallback title and returns ok:false when localStorage throws', async () => {
    const res = saveLocalCollectionSync(
      {
        gameId: 'quiz',
        title: '   ',
        description: 'Draft notes',
        locale: 'hr',
        items: [
          {
            id: 'q1',
            kind: 'type',
            prompt: 'Glavni grad Hrvatske?',
            answerText: 'Zagreb',
            hint: 'Z',
          },
        ],
      },
      'Moj pub kviz',
    )
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.collection.title).toBe('Moj pub kviz')
    expect(readLocalCollections()).toHaveLength(1)

    // When localStorage throws (private mode / quota full), save returns ok: false
    // so the UI keeps the dirty/unload warning active instead of falsely marking clean.
    failWrites = true
    const failed = await savePartyCollection(
      { signedIn: false, name: null, token: '' },
      {
        id: res.collection.id,
        gameId: 'quiz',
        title: 'Updated Title',
        description: '',
        locale: 'hr',
        items: res.collection.items,
      },
    )
    expect(failed.ok).toBe(false)
  })
})
