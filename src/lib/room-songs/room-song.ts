// ============================================================
// A room song: one song of the phone's Piano or Guitar room
// ============================================================
//
// Both rooms play the same shape, the MidiSong every other surface plays, and
// keep beside it what the player chose: the part they play, the parts that
// sound underneath, and the beat they left at. What a song came from is its
// `sourceKey`, so the same file opened twice is one song.

import type { MidiSong } from '@/lib/midi-song'
import { defaultScoreTrack, isPitchedMidiSongTrack, normalizeMidiSong, } from '@/lib/midi-song'

export type SongRoom = 'guitar' | 'piano'
/** What a piano player practises. */
export type Hands = 'left' | 'both' | 'right'

export interface RoomSong {
  readonly id: string
  readonly room: SongRoom
  readonly name: string
  /** `file:` and the file's SHA-256, or `list:` and the id in the old list. */
  readonly sourceKey: string
  readonly addedAt: string
  /** When it was last on the stage. The newest leads the song sheet. */
  readonly openedAt: string
  readonly song: MidiSong
  /** The part the player plays; null where a file has nothing but drums. */
  readonly scoreTrackId: string | null
  /** The parts that sound underneath. */
  readonly backingTrackIds: readonly string[]
  /** The beat the player left at, or null when the song is not under way. */
  readonly leftAt: number | null
  /** The Piano room's choice; a song of one hand keeps it and never asks. */
  readonly hands: Hands
}

/** What a reader hands over; the store adds the rest. */
export interface NewRoomSong {
  readonly room: SongRoom
  readonly name: string
  readonly sourceKey: string
  readonly song: MidiSong
  readonly scoreTrackId?: string | null
  readonly backingTrackIds?: readonly string[]
  /** For a song that was there before this store was. */
  readonly addedAt?: string
}

export const fileSourceKey = (sha256: string): string => `file:${sha256}`
export const listSourceKey = (oldId: string): string => `list:${oldId}`

/**
 * The part and the parts underneath, held to what the song has: a drum part
 * or one that is gone gives way to the fullest pitched part, and a part never
 * sounds under itself.
 */
export function choiceWithin(
  song: MidiSong,
  scoreTrackId: string | null | undefined,
  backingTrackIds: readonly string[] | undefined,
): Pick<RoomSong, 'scoreTrackId' | 'backingTrackIds'> {
  const chosen = song.tracks.find(
    (track) => track.id === scoreTrackId && isPitchedMidiSongTrack(track),
  )
  const score = chosen?.id ?? defaultScoreTrack(song)?.id ?? null
  const ids = song.tracks.map((track) => track.id)
  const wanted = backingTrackIds ?? ids
  return {
    scoreTrackId: score,
    backingTrackIds: ids.filter((id) => id !== score && wanted.includes(id)),
  }
}

const handsOf = (value: unknown): Hands =>
  value === 'left' || value === 'right' ? value : 'both'

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

/** A stored song as the room may use it, or null when the row is damaged. */
export function readRoomSong(stored: unknown): RoomSong | null {
  if (typeof stored !== 'object' || stored === null) return null
  const row = stored as Partial<RoomSong>
  if (
    !isText(row.id) ||
    !isText(row.name) ||
    !isText(row.sourceKey) ||
    !isText(row.addedAt) ||
    !isText(row.openedAt) ||
    (row.room !== 'guitar' && row.room !== 'piano') ||
    !Array.isArray(row.song?.tracks)
  ) {
    return null
  }
  try {
    const song = normalizeMidiSong(row.song)
    const leftAt = row.leftAt
    return {
      id: row.id,
      room: row.room,
      name: row.name,
      sourceKey: row.sourceKey,
      addedAt: row.addedAt,
      openedAt: row.openedAt,
      song,
      ...choiceWithin(song, row.scoreTrackId, row.backingTrackIds),
      leftAt:
        typeof leftAt === 'number' && Number.isFinite(leftAt) && leftAt > 0
          ? leftAt
          : null,
      hands: handsOf(row.hands),
    }
  } catch {
    return null
  }
}
