// ============================================================
// Song file: one file read for the phone's Piano or Guitar room
// ============================================================
//
// What a file holds, or what is wrong with it, in terms the room can say to a
// player. Runs in a Worker (src/workers/room-song.worker.ts): the largest tab
// tried took a fifth of a second on a desktop, which is a frozen phone. So
// this file reads no words of the app's and touches no store.

import { computeFileHash } from '@/lib/file-hash'
import { buildBars } from '@/lib/midi-bars'
import type { MidiSong } from '@/lib/midi-song'
import { isPitchedMidiSongTrack, parseMidiSong } from '@/lib/midi-song'
import type { SongRoom } from '@/lib/room-songs/room-song'
import { fileSourceKey } from '@/lib/room-songs/room-song'
import { NoPlayableTracksError, parseGuitarProFile } from '@/lib/tab/gp-import'

/** What a file turned out to be, where the room does not open it. */
export type OtherKind = 'midi' | 'musicxml' | 'other'

export type SongFileProblem =
  | { readonly why: 'other-kind'; readonly kind: OtherKind }
  /** Nothing in it to play: no notes, or for the Guitar room no strings. */
  | { readonly why: 'no-notes' }
  | { readonly why: 'no-strings' }
  /** It broke off, or never was what its name says. */
  | { readonly why: 'damaged' }
  | { readonly why: 'too-slow' }
  | { readonly why: 'too-big' }

export class SongFileError extends Error {
  constructor(readonly problem: SongFileProblem) {
    super(problem.why)
    this.name = 'SongFileError'
  }
}

export interface SongFile {
  readonly name: string
  readonly song: MidiSong
  readonly sourceKey: string
  readonly parts: number
  readonly bars: number
}

/** Larger than any tab or MIDI file met, and small enough for a phone. */
export const MAX_SONG_FILE_BYTES = 16 * 1024 * 1024

const MIDI = /\.midi?$/iu
const GUITAR_PRO = /\.gp(?:[345x])?$/iu
const MUSIC_XML = /\.(?:musicxml|mxl|xml)$/iu

/** What a file is, by its name. */
export function songFileKind(
  fileName: string,
): 'midi' | 'guitar-pro' | OtherKind {
  if (GUITAR_PRO.test(fileName)) return 'guitar-pro'
  if (MIDI.test(fileName)) return 'midi'
  if (MUSIC_XML.test(fileName)) return 'musicxml'
  return 'other'
}

/** Refuses what the room does not open, before a byte of it is read. */
export function refusal(room: SongRoom, file: File): SongFileProblem | null {
  const kind = songFileKind(file.name)
  if (kind === 'other' || kind === 'musicxml')
    return { why: 'other-kind', kind }
  // MIDI names no string and no fret, so the highway has nowhere to put it.
  if (kind === 'midi' && room === 'guitar') return { why: 'other-kind', kind }
  return file.size > MAX_SONG_FILE_BYTES ? { why: 'too-big' } : null
}

/** A part the highway can draw: every note of it on a string. */
export const namesStrings = (track: MidiSong['tracks'][number]): boolean =>
  isPitchedMidiSongTrack(track) &&
  track.notes.length > 0 &&
  track.notes.every(
    (note) => note.stringIndex !== undefined && note.fret !== undefined,
  )

const withoutExtension = (fileName: string): string =>
  fileName.replace(/\.[^.]+$/u, '').trim() || fileName

async function parse(file: File): Promise<{ song: MidiSong; name: string }> {
  if (songFileKind(file.name) === 'guitar-pro') {
    try {
      return await parseGuitarProFile(file)
    } catch (error) {
      throw new SongFileError({
        why: error instanceof NoPlayableTracksError ? 'no-notes' : 'damaged',
      })
    }
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  // "MThd": what every MIDI file begins with.
  const head = String.fromCharCode(...bytes.subarray(0, 4))
  if (head !== 'MThd') throw new SongFileError({ why: 'damaged' })
  const song = parseMidiSong(bytes)
  if (song === null) throw new SongFileError({ why: 'no-notes' })
  return { song, name: withoutExtension(file.name) }
}

export async function readSongFile(
  room: SongRoom,
  file: File,
): Promise<SongFile> {
  const refused = refusal(room, file)
  if (refused !== null) throw new SongFileError(refused)
  const [{ song, name }, sha256] = await Promise.all([
    parse(file),
    computeFileHash(file),
  ])
  const pitched = song.tracks.filter(
    (track) => isPitchedMidiSongTrack(track) && track.notes.length > 0,
  )
  if (pitched.length === 0) throw new SongFileError({ why: 'no-notes' })
  if (room === 'guitar' && !pitched.some(namesStrings))
    throw new SongFileError({ why: 'no-strings' })
  return {
    name,
    song,
    sourceKey: fileSourceKey(sha256),
    parts: song.tracks.length,
    bars: buildBars(lastBeat(song), song.timeSignatures).length,
  }
}

/** The beat the last note of the song lets go at. */
export function lastBeat(song: MidiSong): number {
  let last = 0
  for (const track of song.tracks) {
    if (isPitchedMidiSongTrack(track)) {
      for (const note of track.notes)
        last = Math.max(last, note.startBeat + note.duration)
    } else {
      for (const hit of track.percussionHits)
        last = Math.max(last, hit.startBeat)
    }
  }
  return last
}
