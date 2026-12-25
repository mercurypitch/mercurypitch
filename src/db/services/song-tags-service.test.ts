// ============================================================
// song-tags-service — where a saved song's tags are read from
// ============================================================

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as UvrService from '@/db/services/uvr-service'
import type * as AudioTagsModule from '@/lib/song-name/audio-tags'

const original = vi.hoisted(() => ({
  file: null as File | null,
  read: vi.fn(() => Promise.resolve({ artist: 'Ada Lane' })),
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<typeof UvrService>()),
  getOriginalFileBlob: () => Promise.resolve(original.file),
}))
vi.mock('@/lib/song-name/audio-tags', async (importOriginal) => ({
  ...(await importOriginal<typeof AudioTagsModule>()),
  readAudioTags: original.read,
}))

import { initSessionStore, saveAllUvrSessions, startUvrSession, } from '@/stores/uvr-store'
import { songTagsOf } from './song-tags-service'

beforeEach(async () => {
  original.file = null
  original.read.mockClear()
  await initSessionStore()
  saveAllUvrSessions([])
})

const start = (tags?: { artist?: string; title?: string }): string =>
  startUvrSession(
    'a.mp3',
    9,
    'audio/mpeg',
    '',
    'server',
    'h',
    false,
    false,
    tags,
  )

describe('songTagsOf', () => {
  it('gives the tags kept with a song whose file is gone', async () => {
    const tags = { artist: 'Ana Žarić', title: 'Sjeverna cesta' }
    const id = start(tags)
    await vi.waitFor(async () => expect(await songTagsOf(id)).toEqual(tags))
    expect(original.read).not.toHaveBeenCalled()
  })

  it('has them again after the app was closed', async () => {
    const tags = { artist: 'Ana Žarić' }
    const id = start(tags)
    await vi.waitFor(async () => expect(await songTagsOf(id)).toEqual(tags))
    vi.resetModules()
    const store = await import('@/stores/uvr-store')
    await store.initSessionStore()
    expect(store.getUvrSession(id)?.originalFile?.tags).toEqual(tags)
  })

  it('reads them from the file where it is kept', async () => {
    const id = start()
    original.file = new File(['x'], 'a.mp3')
    expect(await songTagsOf(id)).toEqual({ artist: 'Ada Lane' })
  })

  it('gives none for a song that came without its file', async () => {
    expect(await songTagsOf(start())).toEqual({})
    expect(original.read).not.toHaveBeenCalled()
  })
})
