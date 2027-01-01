// ============================================================
// Cross-tab song deletion: another tab's list drops the song at once
// ============================================================
//
// Two module instances of uvr-store (Tab A and Tab B) share the same
// IndexedDB and a spec-faithful BroadcastChannel hub. Deleting a song (or a
// group with its songs, or all songs) in Tab A must remove it from Tab B's
// reactive lists immediately, without cutting off a song that is playing in
// Tab B. Also covers the lazy play-along song port (Guitar/Drum Night).

import { createEffect, createRoot } from 'solid-js'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi, } from 'vitest'
import 'fake-indexeddb/auto'
import type { UvrSessionRecord } from '@/db/entities'
import { closeLocalDatabase, getLocalDatabase } from '@/db/local-database'
import { saveStemBlobDurable } from '@/db/services/uvr-service'
import { GUITAR_PLAY_ALONG_POLICY } from '@/features/play-along/song-port'
import { usePlayAlongSongController } from '@/features/play-along/useSongController'
import { createUvrPlayAlongSongPort } from '@/features/play-along/uvr-song-port'
import type { UvrSession } from '@/stores/uvr-store'

/** Spec-faithful BroadcastChannel double: delivers to all other open
 *  instances on the same channel name, never to the sender itself. */
class TestBroadcastChannel {
  static channels = new Map<string, Set<TestBroadcastChannel>>()
  /** How many pages listen under `name`. */
  static open(name: string): number {
    return TestBroadcastChannel.channels.get(name)?.size ?? 0
  }

  /** Messages on their way, while a test holds them back. */
  static held: (() => void)[] | null = null
  static deliver(): void {
    const late = TestBroadcastChannel.held ?? []
    TestBroadcastChannel.held = null
    for (const arrive of late) arrive()
  }

  readonly name: string
  onmessage: ((event: MessageEvent) => void) | null = null
  private closed = false

  constructor(name: string) {
    this.name = name
    let peers = TestBroadcastChannel.channels.get(name)
    if (peers === undefined) {
      peers = new Set()
      TestBroadcastChannel.channels.set(name, peers)
    }
    peers.add(this)
  }

  postMessage(data: unknown): void {
    if (this.closed) return
    const peers = TestBroadcastChannel.channels.get(this.name)
    if (peers === undefined) return
    const payload = structuredClone(data)
    for (const peer of [...peers]) {
      if (peer === this || peer.closed) continue
      const arrive = (): void => {
        if (!peer.closed) peer.onmessage?.({ data: payload } as MessageEvent)
      }
      if (TestBroadcastChannel.held !== null)
        TestBroadcastChannel.held.push(arrive)
      else queueMicrotask(arrive)
    }
  }

  close(): void {
    this.closed = true
    TestBroadcastChannel.channels.get(this.name)?.delete(this)
  }
}

const originalBroadcastChannel = globalThis.BroadcastChannel

function makeSong(id: string, name: string, groupId?: string): UvrSession {
  return {
    sessionId: id,
    status: 'completed',
    progress: 100,
    createdAt: Date.now(),
    originalFile: { name, size: 128, mimeType: 'audio/wav' },
    outputs: { vocal: `blob:${id}-v`, instrumental: `blob:${id}-i` },
    stemMeta: { vocal: { duration: 180 }, instrumental: { duration: 180 } },
    processingMode: 'server',
    ...(groupId !== undefined ? { groupId } : {}),
  }
}

async function seedStems(id: string): Promise<void> {
  const blob = new Blob(['audio'], { type: 'audio/wav' })
  await saveStemBlobDurable(id, 'vocal', blob, 'vocal.wav')
  await saveStemBlobDurable(id, 'instrumental', blob, 'instrumental.wav')
}

async function openTab() {
  vi.resetModules()
  const [store, dbMod] = await Promise.all([
    import('@/stores/uvr-store'),
    import('@/db'),
  ])
  await store.initSessionStore()
  await store.initGroupStore()
  return { ...store, getDb: dbMod.getDb }
}

const flush = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 25))

beforeEach(async () => {
  TestBroadcastChannel.channels.clear()
  TestBroadcastChannel.held = null
  ;(globalThis as unknown as Record<string, unknown>).BroadcastChannel =
    TestBroadcastChannel
  const db = getLocalDatabase()
  for (const store of [
    'uvrSessions',
    'uvrStemBlobs',
    'uvrStemFingerprints',
    'uvrSessionLyrics',
    'whisperTranscriptions',
    'offlinePitchAnalysis',
    'sessionGroups',
  ]) {
    await db.clearStrict(store)
  }
})

afterEach(() => {
  for (const peers of TestBroadcastChannel.channels.values()) {
    for (const ch of [...peers]) ch.close()
  }
  TestBroadcastChannel.channels.clear()
  ;(globalThis as unknown as Record<string, unknown>).BroadcastChannel =
    originalBroadcastChannel
})

afterAll(() => closeLocalDatabase())

describe('deleting a song in one tab updates another tab immediately', () => {
  it('removes a deleted song from another tab list without cutting off playback there', async () => {
    // Arrange: seed two made-up songs, then open Tab A and Tab B on the same library.
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seedStems('song-lanterns')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    await seeder.importUvrSessionDurable(
      makeSong('song-lanterns', 'Paper Lanterns.wav'),
    )

    const tabA = await openTab()
    const tabB = await openTab()

    // Tab B currently has Midnight Harbor open/playing.
    const playingInB = tabB.getUvrSession('song-harbor')!
    tabB.setCurrentUvrSession(playingInB)
    expect(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId)).toContain(
      'song-harbor',
    )

    // Act: Tab A deletes Midnight Harbor.
    const deleted = await tabA.deleteUvrSession('song-harbor')
    expect(deleted).toBe(true)
    await flush()

    // Assert: Tab B drops Midnight Harbor from its list at once, keeps Paper Lanterns,
    // and leaves currentUvrSession intact so playback in Tab B is not cut off.
    expect(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId)).toEqual([
      'song-lanterns',
    ])
    expect(tabB.currentUvrSession()?.sessionId).toBe('song-harbor')
    expect(tabB.currentUvrSession()?.originalFile?.name).toBe(
      'Midnight Harbor.wav',
    )
  })

  it('removes a deleted group and its songs from another tab without cutting off playback', async () => {
    const seeder = await openTab()
    const group = await seeder.createGroup('Night Set')
    await seedStems('song-harbor')
    await seedStems('song-copper')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    await seeder.importUvrSessionDurable(
      makeSong('song-copper', 'Copper Rain.wav'),
    )
    await seeder.addSessionToGroup('song-harbor', group.id)

    const tabA = await openTab()
    const tabB = await openTab()

    tabB.setCurrentUvrSession(tabB.getUvrSession('song-harbor')!)
    expect(tabB.getGroupsReactive().map((g) => g.id)).toEqual([group.id])

    await tabA.deleteGroupWithSessions(group.id)
    await flush()

    expect(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId)).toEqual([
      'song-copper',
    ])
    expect(tabB.getGroupsReactive()).toEqual([])
    expect(tabB.currentUvrSession()?.sessionId).toBe('song-harbor')
  })

  it('clears another tab list when all songs are deleted without cutting off playback', async () => {
    const seeder = await openTab()
    const group = await seeder.createGroup('Warm Set')
    await seedStems('song-harbor')
    await seedStems('song-lanterns')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    await seeder.importUvrSessionDurable(
      makeSong('song-lanterns', 'Paper Lanterns.wav'),
    )
    await seeder.addSessionToGroup('song-harbor', group.id)

    const tabA = await openTab()
    const tabB = await openTab()

    tabB.setCurrentUvrSession(tabB.getUvrSession('song-harbor')!)

    tabA.deleteAllUvrSessions()
    await tabA.uvrSessionsWipeSettled()
    await flush()

    expect(tabB.getAllUvrSessionsReactive()).toEqual([])
    expect(tabB.getGroupsReactive()[0]?.sessionIds).toEqual([])
    expect(tabB.currentUvrSession()?.sessionId).toBe('song-harbor')
  })

  it('keeps a song this tab added while the other one deleted all of them', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    const tabA = await openTab()
    const tabB = await openTab()

    // Tab B's new song is in the library once tab A's songs are gone, and
    // before tab A's word of it arrives.
    TestBroadcastChannel.held = []
    tabA.deleteAllUvrSessions()
    await tabA.uvrSessionsWipeSettled()
    await seedStems('song-new')
    await tabB.importUvrSessionDurable(makeSong('song-new', 'New Tide.wav'))
    TestBroadcastChannel.deliver()
    await flush()

    expect(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId)).toEqual([
      'song-new',
    ])
    await tabB.persistSessionDurable({
      ...tabB.getUvrSession('song-new')!,
      progress: 50,
    })
    const rows = await getLocalDatabase().readAllStrict<{
      id: string
      createdAt: string
      updatedAt: string
      progress: number
    }>('uvrSessions')
    expect(rows.map((row) => row.progress)).toEqual([50])
  })

  it('does not list a song deleted while a play-along room was reading its songs', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    const tabA = await openTab()
    const room = createUvrPlayAlongSongPort(GUITAR_PLAY_ALONG_POLICY)
    const db = getLocalDatabase()
    const before = await db.readAllStrict('uvrSessions')
    const reading = vi
      .spyOn(db, 'readAllStrict')
      .mockImplementationOnce(async () => {
        await tabA.deleteUvrSession('song-harbor')
        await flush()
        return before
      })
    try {
      await room.initialize()
      expect(room.completedSongs()).toEqual([])
    } finally {
      reading.mockRestore()
      room.dispose?.()
    }
  })

  it('stops listening when a play-along room closes before its songs are read', async () => {
    const { controller, dispose } = createRoot((d) => ({
      dispose: d,
      controller: usePlayAlongSongController({
        loadSongPort: async () =>
          createUvrPlayAlongSongPort(GUITAR_PLAY_ALONG_POLICY),
      }),
    }))
    const loading = controller.refreshLibrary()
    dispose()
    await loading

    expect(TestBroadcastChannel.open('mercurypitch-uvr-sessions')).toBe(0)
  })

  it('stops listening when a play-along room could not read its songs, and lists them on the next try', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    for (const peers of TestBroadcastChannel.channels.values())
      for (const channel of [...peers]) channel.close()

    const failing = vi
      .spyOn(getLocalDatabase(), 'readAllStrict')
      .mockRejectedValue(new Error('locked'))
    const { controller, dispose } = createRoot((d) => ({
      dispose: d,
      controller: usePlayAlongSongController({
        loadSongPort: async () =>
          createUvrPlayAlongSongPort(GUITAR_PLAY_ALONG_POLICY),
      }),
    }))
    try {
      await controller.refreshLibrary()
      failing.mockRestore()
      await controller.refreshLibrary()
      expect(controller.songs().map((s) => s.sessionId)).toEqual([
        'song-harbor',
      ])
    } finally {
      dispose()
    }
    expect(TestBroadcastChannel.open('mercurypitch-uvr-sessions')).toBe(0)
  })

  it('drops a song deleted in another tab from a play-along room list without releasing the active backing', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seedStems('song-lanterns')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    await seeder.importUvrSessionDurable(
      makeSong('song-lanterns', 'Paper Lanterns.wav'),
    )

    const tabA = await openTab()

    // Tab B: a play-along room (Guitar/Drum Night) with Midnight Harbor staged.
    const onRelease = vi.fn()
    const { controller, dispose } = createRoot((d) => ({
      dispose: d,
      controller: usePlayAlongSongController({
        loadSongPort: async () =>
          createUvrPlayAlongSongPort(GUITAR_PLAY_ALONG_POLICY),
        onBackingWillRelease: onRelease,
      }),
    }))
    try {
      await controller.refreshLibrary()
      await controller.stageSession('song-harbor')
      expect(controller.selectionState().kind).toBe('ready')
      expect(
        controller
          .songs()
          .map((s) => s.sessionId)
          .sort(),
      ).toEqual(['song-harbor', 'song-lanterns'])

      await tabA.deleteUvrSession('song-harbor')
      await flush()

      expect(controller.songs().map((s) => s.sessionId)).toEqual([
        'song-lanterns',
      ])
      expect(controller.selectionState().kind).toBe('ready')
      expect(onRelease).not.toHaveBeenCalled()
    } finally {
      dispose()
    }
  })

  it('keeps another tab list intact when the durable delete fails', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )

    const tabA = await openTab()
    const tabB = await openTab()
    const tabADb = await tabA.getDb()

    const warn = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const tx = vi
      .spyOn(tabADb, 'transaction')
      .mockRejectedValueOnce(new Error('disk locked'))
    try {
      expect(await tabA.deleteUvrSession('song-harbor')).toBe(false)
      await flush()
      expect(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId)).toEqual([
        'song-harbor',
      ])
    } finally {
      tx.mockRestore()
      warn.mockRestore()
    }
  })

  it('prevents a stale background write in Tab B from resurrecting a song deleted in Tab A', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )

    const tabA = await openTab()
    const tabB = await openTab()
    const staleCopy = tabB.getUvrSession('song-harbor')!

    expect(await tabA.deleteUvrSession('song-harbor')).toBe(true)
    await flush()

    await tabB.persistSessionDurable({ ...staleCopy, progress: 99 })
    const rows = await getLocalDatabase().readAllStrict('uvrSessions')
    expect(rows).toEqual([])
  })

  it('lets go of a song that is still being separated when another tab deletes it', async () => {
    const tabB = await openTab()
    const id = tabB.startUvrSession(
      'Slow Ferry.wav',
      64,
      'audio/wav',
      'separate',
      'server',
    )
    tabB.updateUvrSessionProgress(id, 40)
    await flush()
    const tabA = await openTab()

    await tabA.deleteUvrSession(id)
    await flush()

    // Its run ends without a word: a page that kept it would show 40 per cent
    // until it is loaded again.
    expect(tabB.currentUvrSession()).toBeNull()
  })

  it('does not store a song again whose write had begun when another tab deleted it', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    const tabA = await openTab()
    const tabB = await openTab()
    const db = await (await import('@/db')).getDb()
    const songs = db.getRepository<UvrSessionRecord>('uvrSessions')
    const findAll = songs.findAll.bind(songs)
    vi.spyOn(songs, 'findAll').mockImplementationOnce(async (options) => {
      await tabA.deleteUvrSession('song-harbor')
      await flush()
      return findAll(options)
    })

    tabB.updateUvrSessionProgress('song-harbor', 70)
    await flush()
    await flush()

    expect(await getLocalDatabase().readAllStrict('uvrSessions')).toEqual([])
  })

  it('triggers reactive list updates in Tab B at once without disturbing an active currentUvrSession observer', async () => {
    const seeder = await openTab()
    await seedStems('song-harbor')
    await seedStems('song-lanterns')
    await seeder.importUvrSessionDurable(
      makeSong('song-harbor', 'Midnight Harbor.wav'),
    )
    await seeder.importUvrSessionDurable(
      makeSong('song-lanterns', 'Paper Lanterns.wav'),
    )

    const tabA = await openTab()
    const tabB = await openTab()
    tabB.setCurrentUvrSession(tabB.getUvrSession('song-harbor')!)

    const seenLists: string[][] = []
    const seenCurrent: Array<string | null> = []
    let dispose!: () => void
    createRoot((d) => {
      dispose = d
      createEffect(() => {
        seenLists.push(tabB.getAllUvrSessionsReactive().map((s) => s.sessionId))
      })
      createEffect(() => {
        seenCurrent.push(tabB.currentUvrSession()?.sessionId ?? null)
      })
    })
    try {
      expect([...(seenLists.at(-1) ?? [])].sort()).toEqual([
        'song-harbor',
        'song-lanterns',
      ])
      expect(seenCurrent).toEqual(['song-harbor'])

      await tabA.deleteUvrSession('song-harbor')
      await flush()

      expect(seenLists.at(-1)).toEqual(['song-lanterns'])
      // currentUvrSession never flickered or cleared.
      expect(seenCurrent).toEqual(['song-harbor'])
    } finally {
      dispose()
    }
  })
})
