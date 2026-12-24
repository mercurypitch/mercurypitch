// ============================================================
// A server separation completes only with both stems on this device
// ============================================================
//
// The pipeline collected the job's stems and called the session completed as
// soon as one of them was saved. A song with one stem on the phone was then a
// ready song that could not play, and the import queue never offered the free
// collect-again it has for a song that failed to save. The real pipeline and
// stem store run over an in-memory db; only the server is faked.
//
// It also kept what it had saved of a song that never completed: both stems of
// one deleted while the server worked on it, which no screen lists and nothing
// prunes, and the one stem that landed when the other found no room.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrStemBlob } from '@/db/entities'
import type { OutputFile } from '@/lib/uvr-api'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'

const adapter = new InMemoryAdapter()
const server = vi.hoisted(() => ({
  files: [] as OutputFile[],
  broken: new Set<string>(),
  fetched: [] as string[],
  /** What the singer does while the server works on the song. */
  whileSeparating: async (): Promise<void> => Promise.resolve(),
  /** What the singer does while a stem is on its way to the device. */
  whileArriving: async (): Promise<void> => Promise.resolve(),
}))

vi.mock('@/db', () => ({ getDb: async () => adapter }))
vi.mock('@/db/persistent-storage', () => ({
  ensurePersistentStorage: async () => Promise.resolve(true),
}))
vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  pollForCompletion: async (
    _id: string,
    _onProgress: unknown,
    onComplete: (files: OutputFile[]) => Promise<void>,
  ) => {
    await server.whileSeparating()
    return onComplete(server.files)
  },
  getOutputFile: async (_id: string, path: string) => {
    server.fetched.push(path)
    if (server.broken.has(path)) throw new TypeError('Failed to fetch')
    await server.whileArriving()
    return new Response(new Blob([`audio of ${path}`]))
  },
}))

const API_SESSION = 'rp_gpu_both-stems'
const stem = (name: 'vocal' | 'instrumental'): OutputFile => ({
  stem: name,
  filename: `song_${name}.mp3`,
  path: `/out/${name}.mp3`,
  duration: 201,
  size: 1024,
})

beforeEach(async () => {
  vi.resetModules()
  await adapter.destroy()
  localStorage.clear()
  server.files = [stem('vocal'), stem('instrumental')]
  server.broken.clear()
  server.fetched = []
  server.whileSeparating = async () => Promise.resolve()
  server.whileArriving = async () => Promise.resolve()
})

async function songOnTheServer() {
  const store = await import('@/stores/uvr-store')
  const pipeline = await import('@/lib/uvr-processing-pipeline')
  const sessionId = store.startUvrSession(
    'song.mp3',
    5,
    'audio/mpeg',
    'separate',
    'server',
  )
  const callbacks = {
    onProgress: vi.fn(),
    onComplete: vi.fn(async () => Promise.resolve()),
    onError: vi.fn(),
  }
  return {
    callbacks,
    collectIt: () =>
      pipeline.resumeServerSession(sessionId, API_SESSION, callbacks),
    deleteIt: async () => {
      expect(await store.deleteUvrSession(sessionId)).toBe(true)
    },
    deleteAllSongs: async () => {
      store.deleteAllUvrSessions()
      await store.uvrSessionsWipeSettled()
    },
    deleteItsGroup: async () => {
      const group = await store.createGroup('Duets')
      await store.addSessionToGroup(sessionId, group.id)
      await store.deleteGroupWithSessions(group.id)
    },
  }
}

async function collect() {
  const song = await songOnTheServer()
  await song.collectIt()
  return song.callbacks
}

/** The stems this device holds, of any song. */
async function storedStems(): Promise<string[]> {
  const rows = await adapter
    .getRepository<UvrStemBlob>('uvrStemBlobs')
    .findAll()
  return rows.map((row) => row.stemType).sort()
}

describe('collecting a separated song', () => {
  it('completes with both stems saved', async () => {
    const callbacks = await collect()

    expect(callbacks.onError).not.toHaveBeenCalled()
    expect(callbacks.onComplete).toHaveBeenCalledTimes(1)
  })

  it('fails to save when one stem did not download', async () => {
    server.broken.add('/out/instrumental.mp3')

    const callbacks = await collect()

    expect(callbacks.onComplete).not.toHaveBeenCalled()
    expect(callbacks.onError).toHaveBeenCalledWith(
      'Could not save the separated stems locally. Please try again.',
    )
  })

  it('fails to save when the server sent one stem', async () => {
    server.files = [stem('vocal')]

    const callbacks = await collect()

    expect(callbacks.onComplete).not.toHaveBeenCalled()
    expect(callbacks.onError).toHaveBeenCalledTimes(1)
  })
})

describe('what a separated song leaves on this device', () => {
  it.each([
    ['by itself', 'deleteIt'],
    ['with all songs', 'deleteAllSongs'],
    ['with its group', 'deleteItsGroup'],
  ] as const)(
    'fetches nothing of a song deleted %s while the server worked on it',
    async (_how, way) => {
      const song = await songOnTheServer()
      server.whileSeparating = song[way]

      await song.collectIt()

      expect(server.fetched).toEqual([])
      expect(await storedStems()).toEqual([])
      expect(song.callbacks.onComplete).not.toHaveBeenCalled()
      expect(song.callbacks.onError).not.toHaveBeenCalled()
    },
  )

  it('keeps nothing of a song deleted while its stems arrive', async () => {
    const song = await songOnTheServer()
    server.whileArriving = async () => {
      server.whileArriving = async () => Promise.resolve()
      await song.deleteIt()
    }

    await song.collectIt()

    expect(server.fetched).toHaveLength(2)
    expect(await storedStems()).toEqual([])
    expect(song.callbacks.onComplete).not.toHaveBeenCalled()
    expect(song.callbacks.onError).not.toHaveBeenCalled()
  })

  it('drops the stem that landed when the other could not be saved', async () => {
    server.broken.add('/out/instrumental.mp3')

    const callbacks = await collect()

    expect(callbacks.onError).toHaveBeenCalledTimes(1)
    expect(await storedStems()).toEqual([])
  })

  it('holds each stem once after the song is collected again', async () => {
    const song = await songOnTheServer()
    server.broken.add('/out/instrumental.mp3')
    await song.collectIt()
    server.broken.clear()

    await song.collectIt()

    expect(song.callbacks.onComplete).toHaveBeenCalledTimes(1)
    expect(await storedStems()).toEqual(['instrumental', 'vocal'])
  })
})
