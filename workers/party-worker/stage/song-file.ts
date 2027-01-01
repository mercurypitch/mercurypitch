// ============================================================
// Party song file — a MercuryPitch song file, as the TV's stage takes it
// ============================================================
//
// The file (.mpsong) is what the app backs up to Google Drive: both stems and
// everything prepared about the song. It comes from the phone's files, or from
// Drive itself (phone-drive.ts). The TV needs the backing track, the
// lyrics as last chosen in the mixer, and the melody. The artist's voice
// follows once the song is there.

import type { LyricsData } from '@/db/services/lyrics-db-service'
import type { SessionPitchData } from '@/db/services/session-pitch-analysis-service'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { lyricChoicesOf, openingLines, songGuideOf, } from '@/lib/jam/jam-song-record'
import type { EncodeAbort } from '@/lib/portable/portable-audio'
import { decodePrep } from '@/lib/portable/portable-bundle'
import type { ParsedContainerHeader } from '@/lib/portable/portable-container'
import { CONTAINER_HEAD_FETCH_BYTES, containerPartRanges, parseContainerHead, } from '@/lib/portable/portable-container'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import type { SongFileProblem } from '../client/phone-songs-api'
import { stageSong } from './stage-song'

/** One of a song's two sounds, as it goes to the TV. */
export interface PartSound {
  readonly audio: ArrayBuffer
  readonly mime: string
}

/** Gets a song's original singer, unless nobody waits for it any more. */
export type ReadVoice = (signal?: EncodeAbort) => Promise<PartSound>

export interface SongFile {
  /** The song's fingerprint. */
  readonly id: string
  readonly title: string
  readonly stage: TvStageSong
  readonly audio: ArrayBuffer
  readonly mime: string
  /** Gets the original singer, or null where the song has none. It is read
   * only when the TV asks for it. */
  readonly voice: ReadVoice | null
}

/** Where a song file is read from, piece by piece. */
export interface SongSource {
  readonly size: number
  /** The bytes from `from` up to `to`, or to the end if that comes first. */
  read(from: number, to: number): Promise<Uint8Array<ArrayBuffer>>
}

/** A file someone picked. */
export function sourceOf(file: Blob): SongSource {
  return {
    size: file.size,
    read: async (from, to) =>
      new Uint8Array(await file.slice(from, to).arrayBuffer()),
  }
}

async function readHeader(
  file: SongSource,
): Promise<ParsedContainerHeader | null> {
  let wanted = CONTAINER_HEAD_FETCH_BYTES
  // Twice at most: the head says how long it is.
  for (let tries = 0; tries < 2; tries += 1) {
    const head = parseContainerHead(await file.read(0, wanted))
    if (head.outcome === 'ok') return head.header
    if (head.outcome === 'unreadable') return null
    wanted = head.wanted
  }
  return null
}

type Lyrics = Parameters<typeof lyricChoicesOf>[0]
type Pitch = Parameters<typeof songGuideOf>[0]

/**
 * A song's vocal was read, and not one note was heard in it. Notes that
 * can't be read say nothing either way.
 */
export const heardNothing = (...kept: readonly unknown[]): boolean =>
  kept.every((notes) => Array.isArray(notes) && notes.length === 0)

/** What the singer prepared; a song without any of it is sung by ear. */
export function prepared(
  lyrics: Lyrics | null | undefined,
  pitch: Pitch | null | undefined,
  noVocals = false,
) {
  const guide = pitch ? songGuideOf(pitch) : null
  return {
    lines: lyrics ? openingLines(lyricChoicesOf(lyrics)) : [],
    notes: guide === null ? [] : guide.notes,
    // Notes the singer corrected by hand leave the raw pitches behind.
    fine: pitch && guide?.from === 'saved' ? pitch.mergedNotes : [],
    noVocals,
  }
}

/** Reads a song file, or says why it can't be sung. `durationOf` measures the
 * sound of a file that doesn't state its length. */
export async function readSongFile(
  file: SongSource,
  durationOf: (audio: Blob) => Promise<number>,
): Promise<SongFile | SongFileProblem> {
  const header = await readHeader(file)
  if (header === null) return 'not_a_song'
  const { song, parts } = header.manifest
  const ranges = containerPartRanges(header)
  const backing = parts.find((part) => part.id === 'stem:instrumental')
  const range = ranges.get('stem:instrumental')
  if (backing === undefined || range === undefined) return 'no_backing'
  // A download that broke off is shorter than its own header says.
  if (range.end > file.size) return 'not_a_song'
  const audio = (await file.read(range.start, range.end)).buffer
  const vocal = parts.find((part) => part.id === 'stem:vocal')
  const vocalRange = ranges.get('stem:vocal')
  const hasVoice =
    vocal !== undefined &&
    vocalRange !== undefined &&
    vocalRange.end <= file.size
  const prepRange = ranges.get('prep')
  const prep =
    prepRange === undefined
      ? null
      : decodePrep(await file.read(prepRange.start, prepRange.end))
  const lyrics = prep?.lyrics as LyricsData | null | undefined
  const pitch = prep?.pitchAnalysis as SessionPitchData | null | undefined
  // Without a read of the vocal, only a song that has none is sure: one the
  // file names and doesn't hold whole is still one.
  const noVocals = pitch
    ? heardNothing(pitch.mergedNotes, pitch.segmentedNotes)
    : vocal === undefined && (prepRange === undefined || prep !== null)
  const title = stripAudioExtension(song.title)
  return {
    id: song.fileHash,
    title,
    stage: stageSong({
      title,
      duration:
        song.durationSec ??
        (await durationOf(new Blob([audio], { type: backing.mime }))),
      ...prepared(lyrics, pitch, noVocals),
    }),
    audio,
    mime: backing.mime,
    voice: hasVoice
      ? async () => ({
          audio: (await file.read(vocalRange.start, vocalRange.end)).buffer,
          mime: vocal.mime,
        })
      : null,
  }
}
