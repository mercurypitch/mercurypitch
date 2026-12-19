// ============================================================
// Song identity — repairing songs saved without a fileHash
// ============================================================
//
// The owner's phone, Dec 2026: a song separated in Karaoke Night played, but
// the Send screen listed nothing, because the song was saved with no hash.
// These run the real session store and stem storage over IndexedDB, so a
// repair is proved by reading the song back after a reload.

import { createHash } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter } from '@/db/adapters/dexie-adapter'
import type * as StoreModule from '@/stores/uvr-store'
import type * as IdentityModule from './song-identity-service'
import type * as UvrServiceModule from './uvr-service'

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

const sha = (text: string): string =>
  createHash('sha256').update(text).digest('hex')

interface Modules {
  identity: typeof IdentityModule
  store: typeof StoreModule
  uvr: typeof UvrServiceModule
}

async function load(): Promise<Modules> {
  const store = await import('@/stores/uvr-store')
  await store.initSessionStore()
  return {
    store,
    uvr: await import('./uvr-service'),
    identity: await import('./song-identity-service'),
  }
}

/** A finished song with no hash, as Karaoke Night saved one before the fix. */
async function unhashedSong(
  m: Modules,
  stored: { original?: string; vocal?: string; instrumental?: string },
): Promise<string> {
  const id = m.store.startUvrSession(
    'Tonight.mp3',
    10,
    'audio/mpeg',
    'separate',
    'local',
  )
  for (const stem of ['original', 'vocal', 'instrumental'] as const) {
    const text = stored[stem]
    if (text === undefined) continue
    const saved = await m.uvr.saveStemBlobDurable(
      id,
      stem,
      new Blob([text], { type: 'audio/wav' }),
      `${stem}.wav`,
    )
    expect(saved.ok).toBe(true)
  }
  expect(await m.store.completeUvrSession(id, {}, {})).toBe(true)
  expect(m.store.getUvrSession(id)?.fileHash).toBeUndefined()
  return id
}

async function hashAfterReload(id: string): Promise<string | undefined> {
  vi.resetModules()
  const reloaded = await import('@/stores/uvr-store')
  await reloaded.initSessionStore()
  return reloaded.getUvrSession(id)?.fileHash
}

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  adapter = new DexieAdapter()
})

afterEach(async () => {
  await adapter.destroy()
})

describe('a song saved without a hash', () => {
  it('takes the SHA-256 of its original when the original is still stored', async () => {
    const m = await load()
    const id = await unhashedSong(m, {
      original: 'the original mix',
      vocal: 'vocal take',
      instrumental: 'backing',
    })

    expect(await m.identity.repairMissingSongIdentities()).toBe(1)

    // The same value a fresh upload of that file is given.
    expect(m.store.getUvrSession(id)?.fileHash).toBe(sha('the original mix'))
    expect(await hashAfterReload(id)).toBe(sha('the original mix'))
  })

  it('is named by its stems when the original is gone, apart from any file hash', async () => {
    const m = await load()
    const id = await unhashedSong(m, {
      vocal: 'vocal take',
      instrumental: 'backing',
    })

    await m.identity.repairMissingSongIdentities()

    const named = m.store.getUvrSession(id)?.fileHash ?? ''
    const expected = `stems:${sha(
      `instrumental:${sha('backing')}\nvocal:${sha('vocal take')}`,
    )}`
    expect(named).toBe(expected)
    // A file hash is 64 bare hex characters; this can never be one.
    expect(named).not.toMatch(/^[0-9a-f]{64}$/u)
    expect(await hashAfterReload(id)).toBe(expected)
  })

  it('is named exactly as a manual-stems song is named when it is made', async () => {
    const m = await load()
    const id = await unhashedSong(m, { vocal: 'only a vocal' })

    await m.identity.repairMissingSongIdentities()

    expect(m.store.getUvrSession(id)?.fileHash).toBe(
      await m.identity.stemsIdentity([
        { stem: 'vocal', blob: new Blob(['only a vocal']) },
      ]),
    )
  })

  it('with no audio on this device, is marked as such and left without one', async () => {
    const m = await load()
    const id = await unhashedSong(m, {})

    expect(await m.identity.repairMissingSongIdentities()).toBe(0)

    expect(m.identity.songIdentityUnavailable(id)).toBe(true)
    expect(m.store.getUvrSession(id)?.fileHash).toBeUndefined()
  })

  it('is left for the next run when its audio cannot be read, not marked as missing', async () => {
    const m = await load()
    const id = await unhashedSong(m, { original: 'the original mix' })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const read = vi.spyOn(adapter, 'getRepository').mockImplementation(() => {
      throw new Error('IndexedDB is locked')
    })

    expect(await m.identity.repairMissingSongIdentities()).toBe(0)
    expect(m.identity.songIdentityUnavailable(id)).toBe(false)

    read.mockRestore()
    warn.mockRestore()
    expect(await m.identity.repairMissingSongIdentities()).toBe(1)
    expect(m.store.getUvrSession(id)?.fileHash).toBe(sha('the original mix'))
  })
})

describe('sending a song saved without a hash', () => {
  it('names it while the bundle is built, rather than refusing it', async () => {
    const m = await load()
    const id = m.store.startUvrSession(
      'Tonight.mp3',
      10,
      'audio/mpeg',
      'separate',
      'local',
    )
    await m.uvr.saveStemBlobDurable(
      id,
      'original',
      new Blob(['the original mix']),
      'o',
    )
    // AAC already, so the bundle passes it through without an encoder.
    await m.uvr.saveStemBlobDurable(
      id,
      'vocal',
      new Blob(['vocal take'], { type: 'audio/mp4' }),
      'v',
    )
    await m.store.completeUvrSession(id, {}, {})
    const { buildPortableBundle } = await import('./portable-bundle-service')

    const bundle = await buildPortableBundle(id)

    expect(bundle.manifest.song.fileHash).toBe(sha('the original mix'))
    expect(m.store.getUvrSession(id)?.fileHash).toBe(sha('the original mix'))
  })
})

describe('what the repair leaves alone', () => {
  it('never replaces a hash a song already has', async () => {
    const m = await load()
    const id = m.store.startUvrSession(
      'Kept.mp3',
      10,
      'audio/mpeg',
      'separate',
      'local',
      'hash-from-upload',
    )
    await m.uvr.saveStemBlobDurable(id, 'original', new Blob(['other']), 'o')
    await m.store.completeUvrSession(id, {}, {})

    expect(await m.identity.repairMissingSongIdentities()).toBe(0)
    expect(await m.identity.ensureSongIdentity(id)).toBe('hash-from-upload')
    expect(await m.store.setUvrSessionFileHash(id, 'stems:else')).toBe(false)
    expect(m.store.getUvrSession(id)?.fileHash).toBe('hash-from-upload')
  })

  it('skips the shipped examples and songs still separating', async () => {
    const m = await load()
    const example = m.store.startUvrSession(
      'Example.mp3',
      10,
      'audio/mpeg',
      'separate',
      'local',
    )
    await m.store.completeUvrSession(example, {}, {})
    m.store.setUvrSessionProvider(example, 'examples')
    const separating = m.store.startUvrSession(
      'Busy.mp3',
      10,
      'audio/mpeg',
      'separate',
      'local',
    )
    await m.uvr.saveStemBlobDurable(
      separating,
      'original',
      new Blob(['busy']),
      'o',
    )

    expect(await m.identity.repairMissingSongIdentities()).toBe(0)
    expect(m.identity.songIdentityUnavailable(example)).toBe(false)
    expect(m.store.getUvrSession(separating)?.fileHash).toBeUndefined()
  })

  it('runs once for calls that arrive while it works', async () => {
    const m = await load()
    await unhashedSong(m, { original: 'the original mix' })

    const first = m.identity.repairMissingSongIdentities()
    const second = m.identity.repairMissingSongIdentities()

    expect(second).toBe(first)
    expect(await first).toBe(1)
  })
})
