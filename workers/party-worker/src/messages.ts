// ============================================================
// Party messages — what the screens send, checked before it counts
// ============================================================

import type { AfterVoice } from './after-song'
import { exampleSong } from './example-songs'
import type { SongMeta } from './party-core'
import type { ClientMessage, ErrorCode, PhoneSongInfo, PlaylistTrackInput, ServerMessage, } from './protocol'
import { PARTY_LIMITS } from './protocol'

const MAX_FRAME_CHARS = 4096
/** A connection offer lists every way to reach a device. */
export const MAX_SIGNAL_CHARS = 16 * 1024
/** Transient pasted LRC frame ceiling (32 KB text + JSON envelope). */
export const MAX_LYRICS_FRAME_CHARS = 36 * 1024
const SONG_ID = /^[\w:.-]{8,100}$/

export function text(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

export function songIdList(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return []
  const ids = value.filter(
    (id): id is string => typeof id === 'string' && SONG_ID.test(id),
  )
  return [...new Set(ids)].slice(-max)
}

export function scoreOf(value: unknown): number | null {
  return typeof value === 'number' && value >= 0 && value <= 100
    ? Math.round(value)
    : null
}

export function voiceOf(value: unknown): AfterVoice | undefined {
  return value === 'original' || value === 'few' || value === 'no-vocals'
    ? value
    : undefined
}

/** What a frame says, or null when that is nothing, or longer than it may be. */
export function parseMessage(raw: string): ClientMessage | null {
  try {
    const msg = JSON.parse(raw) as ClientMessage | null
    const limit =
      msg?.t === 'videoLyricsCustom' || msg?.t === 'addPlaylist'
        ? MAX_LYRICS_FRAME_CHARS
        : msg?.t === 'signal' || msg?.t === 'voice'
          ? MAX_SIGNAL_CHARS
          : MAX_FRAME_CHARS
    return raw.length > limit ? null : msg
  } catch {
    return null
  }
}

/** The number a try to connect goes by, if it has one. */
export function tryOf({ n }: { n?: unknown }): number | undefined {
  return typeof n === 'number' ? n : undefined
}

export type Hello = Extract<ClientMessage, { t: 'hello' }>
export type TvHello = Extract<Hello, { role: 'tv' }>
export type GuestHello = Extract<Hello, { role: 'guest' }>
export type Add = Extract<
  ClientMessage,
  { t: 'add' | 'addExample' | 'addPhone' }
>
export type Cheer = Extract<ClientMessage, { t: 'cheer' }>
/** What the TV and a singer's phone say to each other through the room. */
export type Handoff = Extract<ClientMessage, { t: 'want' | 'signal' | 'retry' }>

/** The room's own words for it, on the way to the other end. */
export function handoffWord(
  msg: Handoff,
  itemId: string,
  songId: string,
): ServerMessage {
  if (msg.t === 'retry') return { t: 'retry', itemId }
  const n = tryOf(msg)
  if (msg.t === 'want') return { t: 'want', itemId, n, songId }
  return { t: 'signal', itemId, n, sdp: text(msg.sdp, MAX_SIGNAL_CHARS) }
}

export function exampleMeta(songId: string): SongMeta | ErrorCode {
  const song = exampleSong(songId)
  if (song === null) return 'no_song'
  return {
    media: { kind: 'example', id: song.id },
    title: song.title,
    by: `${song.artist} · ${song.license}`,
  }
}

export function phoneMeta(value: unknown): SongMeta | ErrorCode {
  const song = (value ?? {}) as Partial<PhoneSongInfo>
  const id = text(song.id, 101)
  const title = text(song.title, PARTY_LIMITS.maxTitleLength).trim()
  if (!SONG_ID.test(id) || title === '') return 'bad_message'
  const bytes = Number(song.bytes)
  if (!(bytes > 0 && bytes <= PARTY_LIMITS.maxSongBytes)) return 'song_too_big'
  return { media: { kind: 'phone', id }, title, by: '' }
}

export interface ValidPlaylistTrack {
  song: SongMeta
  singerName?: string
  unassigned?: boolean
  vocalVolume?: number
}

export function parsePlaylistTracks(
  raw: unknown,
): ValidPlaylistTrack[] | ErrorCode {
  if (!Array.isArray(raw) || raw.length === 0) return 'bad_message'
  if (raw.length > PARTY_LIMITS.maxQueue) return 'queue_full'
  const out: ValidPlaylistTrack[] = []
  for (const entry of raw) {
    const rec = (entry ?? {}) as Partial<PlaylistTrackInput>
    const meta = phoneMeta(rec.song)
    if (typeof meta === 'string') return meta
    const singer = text(rec.singerName, PARTY_LIMITS.maxNameLength).trim()
    const level =
      typeof rec.vocalVolume === 'number' && Number.isFinite(rec.vocalVolume)
        ? Math.max(0, Math.min(1, rec.vocalVolume))
        : undefined
    out.push({
      song: meta,
      ...(singer !== '' ? { singerName: singer } : {}),
      ...(rec.unassigned === true && singer === '' ? { unassigned: true } : {}),
      ...(level !== undefined ? { vocalVolume: level } : {}),
    })
  }
  return out
}
