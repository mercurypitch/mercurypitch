// ============================================================
// Karaoke Playlist Store: which song a native build sings first
// ============================================================
//
// A native build sings a playlist's first song in the Karaoke room and ends
// the playlist there, and its editor draws no shuffle to turn off. So a
// shuffle that an earlier build stored on a playlist must not pick the song:
// the first song is the list's first. On the web a shuffle still shuffles.
//
// And an entry outlives its song: a song deleted since is neither counted nor
// sung first, in either build.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'

const adapter = new InMemoryAdapter()
vi.mock('@/db', () => ({ getDb: async () => adapter }))

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

const SONGS = ['s1', 's2', 's3', 'g-a', 'g-b', 'g-c']
/** The songs on the device: all of them, until a case deletes some. */
const device = vi.hoisted(() => ({ songs: [] as string[] }))
vi.mock('@/stores/uvr-store', () => {
  const here = () =>
    device.songs.map((sessionId) => ({
      sessionId,
      originalFile: { name: sessionId },
    }))
  return {
    getAllUvrSessions: here,
    getAllUvrSessionsReactive: here,
    getGroupsReactive: () => [
      { id: 'g1', name: 'Duets', sessionIds: ['g-a', 'g-b', 'g-c'] },
    ],
    getUvrSession: (sessionId: string) =>
      here().find((song) => song.sessionId === sessionId),
  }
})

import { addItem, createPlaylist, deletePlaylist, getPlaylist, getPlaylistsReactive, playlistSongCount, queue, setItemShuffleWithinGroup, setPlaylistShuffleOrder, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'

/** The queue as the songs it holds, in the order they would be sung. */
function queuedSongs(): string[] {
  return queue().map((entry) => entry.sessionId)
}

/** Three songs, with the playlist's own shuffle stored on it. */
async function shuffledSongs(): Promise<string> {
  const pl = await createPlaylist('Friday Set')
  for (const refId of ['s1', 's2', 's3']) {
    await addItem(pl.id, { kind: 'session', refId })
  }
  await setPlaylistShuffleOrder(pl.id, true)
  return pl.id
}

/** One group, with its own shuffle stored on it. */
async function shuffledGroup(): Promise<string> {
  const pl = await createPlaylist('Duets night')
  await addItem(pl.id, { kind: 'group', refId: 'g1' })
  const item = getPlaylist(pl.id)?.items[0]
  await setItemShuffleWithinGroup(pl.id, item?.id ?? '', true)
  return pl.id
}

describe('which song a playlist starts with', () => {
  beforeEach(async () => {
    build.native = false
    device.songs = SONGS
    stopPlaylist()
    for (const pl of getPlaylistsReactive().slice()) {
      await deletePlaylist(pl.id)
    }
    // The shuffle's every pick is the first of what is left: a fixed order
    // that is not the list's own.
    vi.spyOn(Math, 'random').mockReturnValue(0)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shuffles the songs on the web when the playlist says so', async () => {
    startPlaylist(await shuffledSongs())

    expect(queuedSongs()).toEqual(['s2', 's3', 's1'])
  })

  it("shuffles a group's songs on the web when the group says so", async () => {
    startPlaylist(await shuffledGroup())

    expect(queuedSongs()).toEqual(['g-b', 'g-c', 'g-a'])
  })

  it("starts with the list's first song in a native build, whatever shuffle is stored", async () => {
    build.native = true

    startPlaylist(await shuffledSongs())

    expect(queuedSongs()).toEqual(['s1', 's2', 's3'])
  })

  it("starts with a group's first song in a native build, whatever shuffle is stored", async () => {
    build.native = true

    startPlaylist(await shuffledGroup())

    expect(queuedSongs()).toEqual(['g-a', 'g-b', 'g-c'])
  })
})

describe('a playlist whose songs were deleted', () => {
  /** Two songs alone, then a group of three. */
  const mixed = async (): Promise<string> => {
    const pl = await createPlaylist('Friday Set')
    await addItem(pl.id, { kind: 'session', refId: 's1' })
    await addItem(pl.id, { kind: 'session', refId: 's2' })
    await addItem(pl.id, { kind: 'group', refId: 'g1' })
    return pl.id
  }
  const counted = (id: string): number => {
    const playlist = getPlaylist(id)
    if (playlist === undefined) throw new Error('no such playlist')
    return playlistSongCount(playlist)
  }

  beforeEach(() => {
    device.songs = SONGS
    stopPlaylist()
  })

  it('counts the songs that are here, alone and in its groups', async () => {
    const id = await mixed()
    expect(counted(id)).toBe(5)
    device.songs = ['s2', 'g-b']
    expect(counted(id)).toBe(2)
    device.songs = []
    expect(counted(id)).toBe(0)
  })

  it.each([
    ['in the app', true],
    ['on the web', false],
  ])('starts with the first song that is here, %s', async (_, native) => {
    build.native = native
    const id = await mixed()
    device.songs = ['s2', 'g-b', 'g-c']
    startPlaylist(id)
    expect(queuedSongs()).toEqual(['s2', 'g-b', 'g-c'])
  })

  it('keeps an entry with no song here, so that the runner says it is gone', async () => {
    const pl = await createPlaylist('Low tide')
    await addItem(pl.id, { kind: 'session', refId: 's1' })
    device.songs = []
    startPlaylist(pl.id)
    expect(queuedSongs()).toEqual(['s1'])
  })
})
