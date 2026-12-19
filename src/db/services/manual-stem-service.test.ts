// ============================================================
// Manual stems — a song made from uploaded stems carries an identity
// ============================================================
//
// A song built from stems has no original file to hash, and until Dec 2026
// it was saved with no `fileHash` at all, so it could not be sent to another
// device or backed up. It is named by its stems now (song-identity-service).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter } from '@/db/adapters/dexie-adapter'
import { createManualStemSession } from '@/db/services/manual-stem-service'
import { STEMS_IDENTITY_PREFIX, stemsIdentity, } from '@/db/services/song-identity-service'
import { getUvrSession, saveAllUvrSessions } from '@/stores/uvr-store'

let adapter: DexieAdapter
vi.mock('@/db', () => ({ getDb: async () => adapter }))

// jsdom's Blob has no arrayBuffer; the hash reads the bytes through it.
if (typeof Blob.prototype.arrayBuffer !== 'function') {
  Blob.prototype.arrayBuffer = function (this: Blob): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(this)
    })
  }
}

beforeEach(() => {
  localStorage.clear()
  saveAllUvrSessions([])
  adapter = new DexieAdapter()
})

afterEach(async () => {
  await adapter.destroy()
})

describe('a song made from uploaded stems', () => {
  it('is named by its stems, as the repair would name it', async () => {
    const vocal = new File(['a vocal'], 'vocal.wav', { type: 'audio/wav' })
    const instrumental = new File(['a backing'], 'backing.wav', {
      type: 'audio/wav',
    })

    const id = await createManualStemSession({
      songName: 'Duet',
      vocal,
      instrumental,
    })

    const fileHash = getUvrSession(id ?? '')?.fileHash ?? ''
    expect(fileHash.startsWith(STEMS_IDENTITY_PREFIX)).toBe(true)
    expect(fileHash).toBe(
      await stemsIdentity([
        { stem: 'vocal', blob: new Blob(['a vocal']) },
        { stem: 'instrumental', blob: new Blob(['a backing']) },
      ]),
    )
  })
})
