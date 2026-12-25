// ============================================================
// Room songs: what the phone's Piano and Guitar rooms keep
// ============================================================
//
// One store for both rooms, on the phone alone, with no cap. A song is keyed
// by the file it came from: opening the same file again opens the song that is
// there, with the part the player chose and the place they left.
//
// The Guitar page's old list (localStorage) is taken over once per song and
// never written to. `roomSongsTaken` remembers which, so a song the player
// deletes here does not come back from there.

import type { DexieAdapter } from '@/db/adapters/dexie-adapter'
import { durableWrite } from '@/db/durable-write'
import type { RoomSongRecord, RoomSongTakenRecord } from '@/db/entities'
import { getLocalDatabase } from '@/db/local-database'
import { normalizeMidiSong } from '@/lib/midi-song'
import type { NewRoomSong, RoomSong, SongRoom, } from '@/lib/room-songs/room-song'
import { choiceWithin, listSourceKey, readRoomSong, } from '@/lib/room-songs/room-song'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'

const SONGS = 'roomSongs'
const TAKEN = 'roomSongsTaken'
const RUNS = 'roomRuns'

export type RoomSongFailure = 'not-found' | 'no-room' | 'unavailable'

export type RoomSongResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly code: RoomSongFailure }

/** What may change about a song that is kept. */
export type RoomSongChange = Partial<
  Pick<
    RoomSong,
    'openedAt' | 'scoreTrackId' | 'backingTrackIds' | 'leftAt' | 'hands'
  >
>

export interface RoomSongService {
  /** The room's songs, the one played last first. */
  list(room: SongRoom): Promise<RoomSongResult<RoomSong[]>>
  /** Keep a song, or give back the one that is kept from the same source. */
  add(song: NewRoomSong): Promise<RoomSongResult<RoomSong>>
  change(id: string, change: RoomSongChange): Promise<RoomSongResult<RoomSong>>
  /** Delete a song and its runs. */
  remove(id: string): Promise<RoomSongResult<void>>
  /** Copy what a room can play out of the Guitar page's list. Gives how many. */
  takeOver(
    songs: readonly SavedMidiSong[],
    canPlay: (song: SavedMidiSong) => boolean,
  ): Promise<RoomSongResult<number>>
}

export interface RoomSongServiceDependencies {
  readonly database: () => DexieAdapter
  readonly now: () => Date
  readonly newId: () => string
}

/** A moment of the old list, or none for a row that kept no real one. */
const when = (ms: number): string | undefined => {
  const at = new Date(ms)
  return Number.isNaN(at.getTime()) ? undefined : at.toISOString()
}

const row = (
  song: RoomSong,
  createdAt: string,
  updatedAt: string,
): RoomSongRecord<RoomSong> => ({
  id: song.id,
  createdAt,
  updatedAt,
  room: song.room,
  sourceKey: song.sourceKey,
  openedAt: song.openedAt,
  song,
})

export function createRoomSongService(
  dependencies: RoomSongServiceDependencies = {
    database: getLocalDatabase,
    now: () => new Date(),
    newId: () => globalThis.crypto.randomUUID(),
  },
): RoomSongService {
  const { database, now, newId } = dependencies

  const write = async <T>(
    what: string,
    op: () => Promise<T | null>,
  ): Promise<RoomSongResult<T>> => {
    const done = await durableWrite(what, op)
    if (!done.ok) {
      return { ok: false, code: done.quotaExceeded ? 'no-room' : 'unavailable' }
    }
    return done.value === null || done.value === undefined
      ? { ok: false, code: 'not-found' }
      : { ok: true, value: done.value }
  }

  const built = (song: NewRoomSong): RoomSong => {
    const addedAt = song.addedAt ?? now().toISOString()
    // As it will be read back, so a song just opened and one kept play alike.
    const tune = normalizeMidiSong(song.song)
    return {
      id: newId(),
      room: song.room,
      name: song.name,
      sourceKey: song.sourceKey,
      addedAt,
      openedAt: addedAt,
      song: tune,
      ...choiceWithin(tune, song.scoreTrackId, song.backingTrackIds),
      leftAt: null,
      hands: 'both',
    }
  }

  /** The song of this source, or a new row for it. Runs in a transaction. */
  const keep = async (
    db: DexieAdapter,
    song: NewRoomSong,
  ): Promise<{ song: RoomSong; added: boolean }> => {
    const [kept] = await db.readByCompoundIndexStrict<RoomSongRecord>(
      SONGS,
      '[room+sourceKey]',
      [song.room, song.sourceKey],
    )
    const there = kept === undefined ? null : readRoomSong(kept.song)
    if (there !== null) return { song: there, added: false }
    // A damaged row holds the source's place; the file it came from is here.
    if (kept !== undefined) await db.deleteByIdStrict(SONGS, kept.id)
    const fresh = built(song)
    const at = now().toISOString()
    await db.addStrict(SONGS, row(fresh, at, at))
    return { song: fresh, added: true }
  }

  return {
    async list(room) {
      try {
        const rows = await database().readByIndexStrict<RoomSongRecord>(
          SONGS,
          'room',
          room,
        )
        const songs = rows
          .map((kept) => readRoomSong(kept.song))
          .filter((song): song is RoomSong => song !== null)
          .sort(
            (left, right) =>
              right.openedAt.localeCompare(left.openedAt) ||
              left.name.localeCompare(right.name),
          )
        return { ok: true, value: songs }
      } catch {
        return { ok: false, code: 'unavailable' }
      }
    },

    add(song) {
      const db = database()
      return write('keep a room song', () =>
        db.transaction(async () => (await keep(db, song)).song),
      )
    },

    change(id, change) {
      const db = database()
      return write('change a room song', () =>
        db.transaction(async () => {
          const kept = await db.readByIdStrict<RoomSongRecord>(SONGS, id)
          const song = kept === undefined ? null : readRoomSong(kept.song)
          if (kept === undefined || song === null) return null
          const next: RoomSong = {
            ...song,
            ...change,
            ...choiceWithin(
              song.song,
              change.scoreTrackId ?? song.scoreTrackId,
              change.backingTrackIds ?? song.backingTrackIds,
            ),
          }
          await db.putStrict(
            SONGS,
            row(next, kept.createdAt, now().toISOString()),
          )
          return next
        }),
      )
    },

    async remove(id) {
      const db = database()
      const done = await write('delete a room song', () =>
        db.transaction(async () => {
          if ((await db.readByIdStrict(SONGS, id)) === undefined) return null
          await db.deleteByIndexStrict(RUNS, 'songId', id)
          await db.deleteByIdStrict(SONGS, id)
          return true
        }),
      )
      return done.ok ? { ok: true, value: undefined } : done
    },

    takeOver(songs, canPlay) {
      const db = database()
      return write('take over the old list', () =>
        db.transaction(async () => {
          const taken = new Set(
            (await db.readAllStrict<RoomSongTakenRecord>(TAKEN)).map(
              (one) => one.id,
            ),
          )
          let added = 0
          for (const old of songs) {
            if (taken.has(old.id) || !canPlay(old)) continue
            const { bpm, tempoChanges, timeSignatures, tracks } = old
            const one = await keep(db, {
              room: 'guitar',
              name: old.name,
              sourceKey: listSourceKey(old.id),
              song: { bpm, tempoChanges, timeSignatures, tracks },
              scoreTrackId: old.scoreTrackId,
              backingTrackIds: old.backingTrackIds,
              addedAt: when(old.importedAt),
            })
            if (one.added) added += 1
            const at = now().toISOString()
            await db.putStrict<RoomSongTakenRecord>(TAKEN, {
              id: old.id,
              createdAt: at,
              updatedAt: at,
            })
          }
          return added
        }),
      )
    },
  }
}
