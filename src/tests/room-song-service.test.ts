// ============================================================
// Room songs: one store for the phone's Piano and Guitar rooms
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter } from '@/db/adapters/dexie-adapter'
import type { RoomRunRecord, RoomSongRecord } from '@/db/entities'
import type { RoomSongResult, RoomSongService, } from '@/db/services/room-song-service'
import { createRoomSongService } from '@/db/services/room-song-service'
import type { MidiSong } from '@/lib/midi-song'
import type { NewRoomSong } from '@/lib/room-songs/room-song'
import { fileSourceKey } from '@/lib/room-songs/room-song'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'

/** Two guitar parts and a kit; the second guitar has the more notes. */
function tune(): MidiSong {
  const part = (id: string, notes: number) => ({
    id,
    kind: 'pitched' as const,
    name: id,
    instrumentName: 'Steel Guitar',
    noteCount: notes,
    notes: Array.from({ length: notes }, (_, at) => ({
      midi: 52,
      startBeat: at,
      duration: 1,
      stringIndex: 4,
      fret: 7,
    })),
  })
  return {
    bpm: 96,
    tracks: [
      part('first', 2),
      part('second', 5),
      {
        id: 'kit',
        kind: 'percussion',
        name: 'Kit',
        instrumentName: 'Drums',
        noteCount: 1,
        percussionHits: [{ gmKey: 36, startBeat: 0, velocity: 90 }],
      },
    ],
  } as unknown as MidiSong
}

function opened(name: string, over: Partial<NewRoomSong> = {}): NewRoomSong {
  return {
    room: 'guitar',
    name,
    sourceKey: fileSourceKey(name),
    song: tune(),
    ...over,
  }
}

function listed(id: string, over: Partial<SavedMidiSong> = {}): SavedMidiSong {
  return {
    id,
    name: `Old ${id}`,
    ...tune(),
    scoreTrackId: 'first',
    backingTrackIds: ['kit'],
    importedAt: Date.UTC(2026, 4, 1),
    ...over,
  }
}

function value<T>(result: RoomSongResult<T>): T {
  if (!result.ok) throw new Error(`the store said ${result.code}`)
  return result.value
}

describe('room songs', () => {
  let adapter: DexieAdapter
  let songs: RoomSongService
  let clock: number
  let ids: number

  beforeEach(() => {
    adapter = new DexieAdapter()
    clock = Date.UTC(2026, 11, 25, 12)
    ids = 0
    songs = createRoomSongService({
      database: () => adapter,
      now: () => new Date((clock += 1000)),
      newId: () => `song-${(ids += 1)}`,
    })
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    await adapter.destroy()
  })

  const names = async (room: 'guitar' | 'piano' = 'guitar') =>
    value(await songs.list(room)).map((song) => song.name)

  it('keeps a song with the fullest part to play and the rest underneath', async () => {
    const kept = value(await songs.add(opened('Ferry')))

    expect(kept).toMatchObject({
      id: 'song-1',
      name: 'Ferry',
      scoreTrackId: 'second',
      backingTrackIds: ['first', 'kit'],
      leftAt: null,
    })
    expect(value(await songs.list('guitar'))).toEqual([kept])
  })

  it('gives each room its own songs', async () => {
    await songs.add(opened('Ferry'))
    await songs.add(opened('Lamp', { room: 'piano' }))

    expect(await names('guitar')).toEqual(['Ferry'])
    expect(await names('piano')).toEqual(['Lamp'])
  })

  it('holds more than the thirty songs of the old list', async () => {
    for (let at = 0; at < 34; at += 1) await songs.add(opened(`Song ${at}`))

    expect(await names()).toHaveLength(34)
  })

  it('opens the song that is there when the same file is opened again', async () => {
    const first = value(await songs.add(opened('Ferry')))
    await songs.change(first.id, { scoreTrackId: 'first', leftAt: 3 })

    const again = value(await songs.add(opened('Ferry')))

    expect(again).toMatchObject({
      id: first.id,
      scoreTrackId: 'first',
      leftAt: 3,
    })
    expect(await names()).toEqual(['Ferry'])
  })

  it('takes a file afresh when the row it left behind is damaged', async () => {
    const first = value(await songs.add(opened('Ferry')))
    const row = await adapter.readByIdStrict<RoomSongRecord>(
      'roomSongs',
      first.id,
    )
    await adapter.putStrict('roomSongs', { ...row!, song: { id: first.id } })
    expect(await names()).toEqual([])

    expect(value(await songs.add(opened('Ferry'))).id).toBe('song-2')
    expect(await names()).toEqual(['Ferry'])
  })

  it('leads with the song played last', async () => {
    const first = value(await songs.add(opened('Ferry')))
    await songs.add(opened('Lamp'))
    expect(await names()).toEqual(['Lamp', 'Ferry'])

    await songs.change(first.id, { openedAt: '2026-12-26T08:00:00.000Z' })

    expect(await names()).toEqual(['Ferry', 'Lamp'])
  })

  it('never lets a part sound under itself, nor a kit be the part', async () => {
    const { id } = value(await songs.add(opened('Ferry')))

    const first = await songs.change(id, {
      scoreTrackId: 'first',
      backingTrackIds: ['first', 'second'],
    })
    expect(value(first)).toMatchObject({
      scoreTrackId: 'first',
      backingTrackIds: ['second'],
    })

    const kit = await songs.change(id, { scoreTrackId: 'kit' })
    expect(value(kit).scoreTrackId).toBe('second')
  })

  it('deletes a song with its runs, and no other song or run', async () => {
    const { id } = value(await songs.add(opened('Ferry')))
    const other = value(await songs.add(opened('Lamp')))
    const run = (runId: string, songId: string): RoomRunRecord => ({
      id: runId,
      createdAt: '',
      updatedAt: '',
      songId,
      lane: 'first',
      endedAt: '2026-12-25T12:00:00.000Z',
      run: {},
    })
    await adapter.addStrict('roomRuns', run('a', id))
    await adapter.addStrict('roomRuns', run('b', other.id))

    expect(await songs.remove(id)).toEqual({ ok: true, value: undefined })

    expect(await names()).toEqual(['Lamp'])
    const left = await adapter.readAllStrict<RoomRunRecord>('roomRuns')
    expect(left.map((one) => one.id)).toEqual(['b'])
  })

  it('says when a song is gone', async () => {
    const gone = { ok: false, code: 'not-found' }

    expect(await songs.change('nobody', { leftAt: 2 })).toEqual(gone)
    expect(await songs.remove('nobody')).toEqual(gone)
  })

  it('tells a full phone from a store that is shut', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const add = vi.spyOn(adapter, 'addStrict')

    add.mockRejectedValue(new DOMException('full', 'QuotaExceededError'))
    expect(await songs.add(opened('Ferry'))).toEqual({
      ok: false,
      code: 'no-room',
    })

    add.mockRejectedValue(new Error('shut'))
    expect(await songs.add(opened('Ferry'))).toEqual({
      ok: false,
      code: 'unavailable',
    })
  })

  describe("the Guitar page's old list", () => {
    const everything = () => true

    it('comes over with its parts and its day, and only once', async () => {
      const list = [listed('a'), listed('b')]

      expect(value(await songs.takeOver(list, everything))).toBe(2)
      expect(value(await songs.takeOver(list, everything))).toBe(0)

      const [first] = value(await songs.list('guitar'))
      expect(value(await songs.list('guitar'))).toHaveLength(2)
      expect(first).toMatchObject({
        name: 'Old a',
        scoreTrackId: 'first',
        backingTrackIds: ['kit'],
        addedAt: '2026-05-01T00:00:00.000Z',
        openedAt: '2026-05-01T00:00:00.000Z',
        song: { bpm: 96 },
      })
    })

    it('does not bring back a song that was deleted here', async () => {
      const list = [listed('a')]
      await songs.takeOver(list, everything)
      const [song] = value(await songs.list('guitar'))
      await songs.remove(song.id)

      expect(value(await songs.takeOver(list, everything))).toBe(0)
      expect(await names()).toEqual([])
    })

    it('brings a song that joined the list later', async () => {
      await songs.takeOver([listed('a')], everything)

      const later = [listed('a'), listed('b')]
      expect(value(await songs.takeOver(later, everything))).toBe(1)
    })

    it('leaves a song the room cannot play for a day when it can', async () => {
      const list = [listed('a'), listed('b')]

      const some = await songs.takeOver(list, (song) => song.id === 'b')
      expect(value(some)).toBe(1)
      expect(await names()).toEqual(['Old b'])

      expect(value(await songs.takeOver(list, everything))).toBe(1)
    })

    it('takes a song whose day was never written down', async () => {
      const list = [listed('a', { importedAt: Number.NaN })]

      expect(value(await songs.takeOver(list, everything))).toBe(1)
      const [song] = value(await songs.list('guitar'))
      expect(song.addedAt).toMatch(/^2026-12-25T12/)
    })

    it('takes nothing when it cannot take all', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined)
      const real = adapter.addStrict.bind(adapter)
      let calls = 0
      vi.spyOn(adapter, 'addStrict').mockImplementation((store, entity) => {
        calls += 1
        return calls % 2 === 0
          ? Promise.reject(new Error('shut'))
          : real(store, entity)
      })

      const list = [listed('a'), listed('b')]
      expect(await songs.takeOver(list, everything)).toEqual({
        ok: false,
        code: 'unavailable',
      })
      expect(await names()).toEqual([])
      expect(await adapter.readAllStrict('roomSongsTaken')).toEqual([])
    })
  })
})
