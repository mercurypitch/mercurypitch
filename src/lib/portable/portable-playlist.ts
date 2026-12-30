// ============================================================
// Portable Karaoke Playlist (.mpplay) manifest codec
// ============================================================
//
// Shared between the Studio web app (src/) and Karaoke Party
// (workers/party-worker/). Keeps Chromium 53 / Safari 12 safe syntax
// so the party client bundle passes assert-oldest-browser checks.

export const PLAYLIST_FILE_SUFFIX = '.mpplay'
export const MPPLAY_FORMAT = 'mpplay'
export const MPPLAY_VERSION = 1
export const MPPLAY_MAX_TRACKS = 40
export const MPPLAY_MAX_BYTES = 256 * 1024

export type MPPlayLyricsKind = 'word' | 'line' | 'untimed' | 'none'

export interface MPPlayTrackReadiness {
  hasStems: boolean
  hasPitch: boolean
  lyricsKind: MPPlayLyricsKind
}

export interface MPPlayTrack {
  /** SHA-256 content hash matching Drive `.mpsong` fileHash and local uvrSessions.fileHash. */
  fileHash: string
  title: string
  durationSec?: number
  singerName?: string
  vocalVolume?: number
  keyShift?: number
  readiness?: MPPlayTrackReadiness
}

export interface MPPlayManifest {
  format: 'mpplay'
  version: 1
  id: string
  name: string
  updatedAt: string
  playMode?: 'sequential' | 'roundRobin'
  shuffleOrder?: boolean
  tracks: MPPlayTrack[]
}

export type ParseMpplayResult =
  | { ok: true; manifest: MPPlayManifest }
  | { ok: false; error: string }

const MAX_NAME_LEN = 80
const MAX_TITLE_LEN = 120
const MAX_SINGER_LEN = 24
const VALID_LYRICS_KINDS: readonly MPPlayLyricsKind[] = [
  'word',
  'line',
  'untimed',
  'none',
]

export function isMpplayFileName(name: string): boolean {
  return name.trim().toLowerCase().endsWith(PLAYLIST_FILE_SUFFIX)
}

export function playlistFileSlug(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, MAX_NAME_LEN)
    .trim()
  return cleaned.length > 0 ? cleaned : 'Karaoke playlist'
}

export function serializeMpplay(manifest: MPPlayManifest): string {
  return JSON.stringify(manifest, null, 2)
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null
  }
  return value as Record<string, unknown>
}

function cleanString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim().slice(0, maxLen)
  return trimmed.length > 0 ? trimmed : null
}

function clampFinite(
  value: unknown,
  min: number,
  max: number,
): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  return Math.max(min, Math.min(max, value))
}

function parseReadiness(value: unknown): MPPlayTrackReadiness | undefined {
  const rec = asRecord(value)
  if (rec === null) return undefined
  if (typeof rec.hasStems !== 'boolean' || typeof rec.hasPitch !== 'boolean') {
    return undefined
  }
  const kind = rec.lyricsKind
  if (
    typeof kind !== 'string' ||
    VALID_LYRICS_KINDS.indexOf(kind as MPPlayLyricsKind) === -1
  ) {
    return undefined
  }
  return {
    hasStems: rec.hasStems,
    hasPitch: rec.hasPitch,
    lyricsKind: kind as MPPlayLyricsKind,
  }
}

function applyTrackExtras(
  track: MPPlayTrack,
  rec: Record<string, unknown>,
): void {
  const durationSec = clampFinite(rec.durationSec, 0, 86400)
  if (durationSec !== undefined && durationSec > 0) {
    track.durationSec = Math.round(durationSec)
  }
  const singerName = cleanString(rec.singerName, MAX_SINGER_LEN)
  if (singerName !== null) track.singerName = singerName
  const vocalVolume = clampFinite(rec.vocalVolume, 0, 1)
  if (vocalVolume !== undefined) track.vocalVolume = vocalVolume
  const keyShift = clampFinite(rec.keyShift, -12, 12)
  if (keyShift !== undefined && Math.round(keyShift) !== 0) {
    track.keyShift = Math.round(keyShift)
  }
  const readiness = parseReadiness(rec.readiness)
  if (readiness !== undefined) track.readiness = readiness
}

function parseTrack(value: unknown): MPPlayTrack | null {
  const rec = asRecord(value)
  if (rec === null) return null
  const fileHash = cleanString(rec.fileHash, 128)
  const title = cleanString(rec.title, MAX_TITLE_LEN)
  if (fileHash === null || title === null) return null
  const track: MPPlayTrack = { fileHash, title }
  applyTrackExtras(track, rec)
  return track
}

function decodeJsonRecord(raw: string): Record<string, unknown> | string {
  if (raw.length === 0) return 'That playlist file is empty.'
  if (raw.length > MPPLAY_MAX_BYTES) return 'That playlist file is too large.'
  try {
    const rec = asRecord(JSON.parse(raw))
    return rec === null ? 'That file is not a valid .mpplay playlist.' : rec
  } catch {
    return 'That file is not a valid .mpplay playlist.'
  }
}

function validateHeader(
  rec: Record<string, unknown>,
):
  | { ok: true; id: string; name: string; rawTracks: unknown[] }
  | { ok: false; error: string } {
  if (rec.format !== MPPLAY_FORMAT) {
    return { ok: false, error: 'That file is not a MercuryPitch playlist.' }
  }
  if (rec.version !== MPPLAY_VERSION) {
    return {
      ok: false,
      error: 'That playlist was made by a newer version of MercuryPitch.',
    }
  }
  const id = cleanString(rec.id, 128)
  const name = cleanString(rec.name, MAX_NAME_LEN)
  if (id === null || name === null) {
    return { ok: false, error: 'That playlist is missing its name or id.' }
  }
  if (!Array.isArray(rec.tracks) || rec.tracks.length === 0) {
    return { ok: false, error: 'That playlist has no songs in it.' }
  }
  if (rec.tracks.length > MPPLAY_MAX_TRACKS) {
    return {
      ok: false,
      error: `A party playlist can hold at most ${MPPLAY_MAX_TRACKS} songs.`,
    }
  }
  return { ok: true, id, name, rawTracks: rec.tracks }
}

export function parseMpplayText(raw: string): ParseMpplayResult {
  const rec = decodeJsonRecord(raw)
  if (typeof rec === 'string') return { ok: false, error: rec }
  const header = validateHeader(rec)
  if (!header.ok) return header

  const tracks: MPPlayTrack[] = []
  for (let i = 0; i < header.rawTracks.length; i += 1) {
    const parsed = parseTrack(header.rawTracks[i])
    if (parsed === null) {
      return {
        ok: false,
        error: `Song #${i + 1} in that playlist is missing required details.`,
      }
    }
    tracks.push(parsed)
  }

  const updatedAt = cleanString(rec.updatedAt, 64) ?? new Date(0).toISOString()
  const manifest: MPPlayManifest = {
    format: MPPLAY_FORMAT,
    version: MPPLAY_VERSION,
    id: header.id,
    name: header.name,
    updatedAt,
    tracks,
  }
  if (rec.playMode === 'sequential' || rec.playMode === 'roundRobin') {
    manifest.playMode = rec.playMode
  }
  if (typeof rec.shuffleOrder === 'boolean') {
    manifest.shuffleOrder = rec.shuffleOrder
  }
  return { ok: true, manifest }
}

export function unassignedTrackCount(
  manifest: Pick<MPPlayManifest, 'tracks'>,
): number {
  let count = 0
  for (let i = 0; i < manifest.tracks.length; i += 1) {
    const singer = manifest.tracks[i].singerName
    if (singer === undefined || singer.trim() === '') count += 1
  }
  return count
}

export function distinctSingers(
  manifest: Pick<MPPlayManifest, 'tracks'>,
): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (let i = 0; i < manifest.tracks.length; i += 1) {
    const singer = manifest.tracks[i].singerName?.trim()
    if (singer !== undefined && singer !== '' && !seen.has(singer)) {
      seen.add(singer)
      names.push(singer)
    }
  }
  return names
}
