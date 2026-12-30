// ============================================================
// Party video lyrics state — mode, per-song override, record id and shift
// ============================================================
//
// Starts off for the whole party. A host may switch a single video on or off
// without changing the party default. Stores only mode, LRCLIB record number
// and millisecond shift; never a word of lyrics.

export type VideoLyricsMode = 'off' | 'side' | 'below'
export type VideoLyricsPlace = 'side' | 'below'

const SHIFT_LIMIT_MS = 600_000
/** Maximum pasted custom LRC / lyric text relayed transiently to the TV. */
export const MAX_CUSTOM_LRC_CHARS = 32_768

export interface VideoLyricsSong {
  mode?: VideoLyricsMode
  recordId?: number
  /** Positive delays lyrics (later), negative advances them (earlier). */
  shiftMs?: number
}

export interface VideoLyricsState {
  party: VideoLyricsMode
  song?: VideoLyricsSong
}

export interface ActiveVideoLyrics {
  mode: VideoLyricsMode
  recordId?: number
  shiftMs: number
}

export interface VideoLyricsAsk {
  readonly scope?: unknown
  readonly mode?: unknown
  readonly recordId?: unknown
  readonly shiftMs?: unknown
  readonly shiftBy?: unknown
}

const readInt = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
    ? v
    : undefined

export const parseVideoLyricsMode = (
  v: unknown,
): VideoLyricsMode | undefined =>
  v === 'off' || v === 'side' || v === 'below' ? v : undefined

export const readVideoLyricsMode = (v: unknown): VideoLyricsMode =>
  parseVideoLyricsMode(v) ?? 'off'

export const readRecordId = (v: unknown): number | undefined =>
  readInt(v, 1, 1_000_000_000)

export const readAlignLine = (v: unknown): number | undefined =>
  readInt(v, 0, 2_000)

export const readShiftBy = (v: unknown): -500 | 500 | undefined =>
  v === -500 || v === 500 ? v : undefined

export function readCustomLrc(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined
  const trimmed = v.trim()
  return trimmed === '' || trimmed.length > MAX_CUSTOM_LRC_CHARS
    ? undefined
    : trimmed
}

export function clampShiftMs(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0
  return Math.max(-SHIFT_LIMIT_MS, Math.min(SHIFT_LIMIT_MS, Math.round(v))) || 0
}

export function activeVideoLyrics(
  state: VideoLyricsState | undefined,
): ActiveVideoLyrics {
  if (state === undefined) return { mode: 'off', shiftMs: 0 }
  const mode =
    parseVideoLyricsMode(state.song?.mode) ?? readVideoLyricsMode(state.party)
  const recordId = readRecordId(state.song?.recordId)
  const shiftMs = clampShiftMs(state.song?.shiftMs)
  return recordId === undefined
    ? { mode, shiftMs }
    : { mode, recordId, shiftMs }
}

/** Whitelisted copy of VideoLyricsState so no extra fields ever enter storage. */
export function sanitizeVideoLyrics(
  state: VideoLyricsState | undefined,
): VideoLyricsState {
  if (state === undefined) return { party: 'off' }
  const party = readVideoLyricsMode(state.party)
  const raw = state.song
  if (raw === undefined) return { party }
  const song: VideoLyricsSong = {}
  const mode = parseVideoLyricsMode(raw.mode)
  if (mode !== undefined && mode !== party) song.mode = mode
  const recordId = readRecordId(raw.recordId)
  if (recordId !== undefined) song.recordId = recordId
  const shiftMs = clampShiftMs(raw.shiftMs)
  if (shiftMs !== 0) song.shiftMs = shiftMs
  return Object.keys(song).length === 0 ? { party } : { party, song }
}

function applyTiming(
  before: VideoLyricsState,
  song: VideoLyricsSong,
  id: number | undefined,
  step: -500 | 500 | undefined,
  shiftMs: number | undefined,
): VideoLyricsState {
  if (id === undefined) return before
  if (song.recordId !== undefined && song.recordId !== id) return before
  song.recordId = id
  song.shiftMs = step !== undefined ? (song.shiftMs ?? 0) + step : shiftMs
  return sanitizeVideoLyrics({ party: before.party, song })
}

function changeSongVideoLyrics(
  before: VideoLyricsState,
  asked: VideoLyricsAsk,
): VideoLyricsState {
  const song: VideoLyricsSong = { ...before.song }
  const id = readRecordId(asked.recordId)
  const step = readShiftBy(asked.shiftBy)
  const shiftMs =
    typeof asked.shiftMs === 'number' && Number.isFinite(asked.shiftMs)
      ? asked.shiftMs
      : undefined
  if (step !== undefined || shiftMs !== undefined) {
    return applyTiming(before, song, id, step, shiftMs)
  }
  const mode = parseVideoLyricsMode(asked.mode)
  if (mode !== undefined) song.mode = mode
  if (id !== undefined) {
    if (song.recordId !== id) delete song.shiftMs
    song.recordId = id
  }
  return sanitizeVideoLyrics({ party: before.party, song })
}

function changePartyVideoLyrics(
  before: VideoLyricsState,
  asked: VideoLyricsAsk,
): VideoLyricsState {
  const mode = parseVideoLyricsMode(asked.mode)
  return mode === undefined
    ? before
    : sanitizeVideoLyrics({ party: mode, song: before.song })
}

/** Applies a host's video-lyrics change for either this song or the party. */
export function changeVideoLyrics(
  before: VideoLyricsState | undefined,
  asked: VideoLyricsAsk,
): VideoLyricsState {
  const clean = sanitizeVideoLyrics(before)
  return asked.scope === 'song'
    ? changeSongVideoLyrics(clean, asked)
    : changePartyVideoLyrics(clean, asked)
}

/** Builds a transient TV video-lyrics relay frame from a phone/TV message, or null if ignored. */
export function buildVideoLyricsRelay(
  current: { id: string; media: { kind: string } } | null,
  msg:
    | {
        t: 'videoLyrics'
        itemId?: unknown
        recordId?: unknown
        align?: unknown
      }
    | { t: 'videoLyricsCustom'; itemId?: unknown; text?: unknown },
):
  | { t: 'videoLyricsCustom'; itemId: string; text: string }
  | { t: 'videoLyricsAlign'; itemId: string; recordId: number; align: number }
  | null {
  const itemId = typeof msg.itemId === 'string' ? msg.itemId.trim() : ''
  if (
    current === null ||
    current.media.kind !== 'youtube' ||
    (itemId !== '' && current.id !== itemId)
  ) {
    return null
  }
  if (msg.t === 'videoLyricsCustom') {
    const custom = readCustomLrc(msg.text)
    return custom === undefined
      ? null
      : { t: 'videoLyricsCustom', itemId: current.id, text: custom }
  }
  const recordId = readRecordId(msg.recordId)
  const align = readAlignLine(msg.align)
  return recordId !== undefined && align !== undefined
    ? { t: 'videoLyricsAlign', itemId: current.id, recordId, align }
    : null
}
