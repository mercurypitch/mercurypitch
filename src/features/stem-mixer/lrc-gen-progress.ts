// ============================================================
// LRC gen progress — the autosave a half-finished mapping resumes from
// ============================================================
//
// Mapping a song by hand takes long enough that a reload mid-session is not a
// hypothetical, so the mapper writes its cursor and its timings to
// localStorage as it goes. Two things make this worth its own module rather
// than a block inside the controller:
//
//   - the write is debounced, because a fast word pass fires it several times
//     a second and localStorage is synchronous;
//   - the read has to distrust everything it finds. A blob can predate the
//     pass split, or belong to lyrics the singer has since replaced, and
//     restoring either onto the current song silently corrupts the mapping.
//
// Both halves are pure over their inputs — `parseSavedGenProgress` takes the
// raw string rather than reaching for storage itself — so the distrust is
// testable without a browser.
//
// Tests: src/tests/lrc-gen-progress.test.ts
// Plan: docs/plans/lrc-mapper-studio-plan.md (Phase 0).

import { restoreLineTimes, restoreTouchedLines, restoreWordSweepTimingsMap, restoreWordTimingsMap, } from './lrc-gen-engine'
import type { LrcGenPass } from './lrc-gen-passes'
import { normalizePass } from './lrc-gen-passes'
import type { LrcGenInputMode, WordSweepTimingsMap, WordTimingsMap, } from './types'

/** How long a burst of edits coalesces before it reaches storage. */
const SAVE_DEBOUNCE_MS = 1500

/** What gets written. Field names are part of the on-disk format. */
export interface LrcGenProgressPayload {
  lineTimes: (number | undefined)[]
  wordTimings: WordTimingsMap
  wordEndTimings: WordTimingsMap
  wordSweepTimings: WordSweepTimingsMap
  lineIdx: number
  wordIdx: number
  inputMode: LrcGenInputMode
  /** Absent in sessions saved before the pass split — see `normalizePass`. */
  pass?: LrcGenPass
  touchedLines: number[]
  /** The lines whose start, and those of whose words any, the singer timed
   *  by tap or marker. A shift of the whole song and a copied block touch
   *  lines too. Absent in older sessions. */
  startsByHand?: number[]
  wordsByHand?: number[]
  lyricsIdentity: string
  timestamp: number
}

export interface RowMoves {
  rowAfter: (row: number) => number | undefined
  count: number
}

/** What an interrupted session left behind, once validated. */
export interface SavedGenProgress {
  lineTimes: (number | undefined)[]
  wordTimings: WordTimingsMap
  wordEndTimings: WordTimingsMap
  wordSweepTimings: WordSweepTimingsMap
  touchedLines: Set<number>
  /** Empty for a blob without them: a repeat then keeps the times it has. */
  startsByHand: Set<number>
  wordsByHand: Set<number>
  lineIdx: number
  wordIdx: number
  pass: LrcGenPass
  /** null when the blob predates the setting or holds something unknown. */
  inputMode: LrcGenInputMode | null
}

/** Per-session, so two songs open in two tabs cannot overwrite each other. */
export function genProgressKey(sessionId: string): string {
  return `lyrics_gen_v1_${sessionId}`
}

/** Whether a half-finished mapping of this song waits to be taken up again. */
export function hasSavedGenProgress(sessionId: string): boolean {
  try {
    return localStorage.getItem(genProgressKey(sessionId)) !== null
  } catch {
    return false
  }
}

/** What ties a blob to the lyrics it was mapped on. */
export function lyricsIdentity(text: string): string {
  let hash = 2166136261
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return `${text.length}:${hash >>> 0}`
}

/**
 * Tie a half-finished mapping to `text`, the lyrics it was made on, before
 * others take their place. One saved before blobs named their lyrics would be
 * taken for a mapping of whatever is up next.
 */
export function nameSavedGenProgress(sessionId: string, text: string): void {
  const key = genProgressKey(sessionId)
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return
    const data = JSON.parse(raw) as Partial<LrcGenProgressPayload>
    if (data.lyricsIdentity !== undefined) return
    localStorage.setItem(
      key,
      JSON.stringify({ ...data, lyricsIdentity: lyricsIdentity(text) }),
    )
  } catch {
    /* unreadable or storage full: as below */
  }
}

/**
 * Carry a half-finished mapping over to the same lyrics with other rows:
 * `rowAfter` says where a row stands now, and `count` how many there are.
 */
export function moveSavedGenProgress(
  sessionId: string,
  from: string,
  to: string,
  { rowAfter, count }: RowMoves,
): void {
  const key = genProgressKey(sessionId)
  const moveKeys = (value: unknown): Record<number, unknown> => {
    const moved: Record<number, unknown> = {}
    for (const [row, kept] of Object.entries(value ?? {})) {
      const now = rowAfter(Number(row))
      if (now !== undefined) moved[now] = kept
    }
    return moved
  }
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return
    const data = JSON.parse(raw) as Partial<LrcGenProgressPayload>
    if (
      data.lyricsIdentity !== undefined &&
      data.lyricsIdentity !== lyricsIdentity(from)
    )
      return
    const lineTimes = new Array<unknown>(count).fill(null)
    for (const [row, time] of Object.entries(moveKeys(data.lineTimes)))
      lineTimes[Number(row)] = time
    localStorage.setItem(
      key,
      JSON.stringify({
        ...data,
        lineTimes,
        wordTimings: moveKeys(data.wordTimings),
        wordEndTimings: moveKeys(data.wordEndTimings),
        wordSweepTimings: moveKeys(data.wordSweepTimings),
        touchedLines: data.touchedLines
          ?.map(rowAfter)
          .filter((row) => row !== undefined),
        startsByHand: data.startsByHand
          ?.map(rowAfter)
          .filter((row) => row !== undefined),
        wordsByHand: data.wordsByHand
          ?.map(rowAfter)
          .filter((row) => row !== undefined),
        lineIdx: rowAfter(data.lineIdx ?? 0) ?? count,
        lyricsIdentity: lyricsIdentity(to),
      }),
    )
  } catch {
    /* unreadable or storage full: the mapping starts afresh, as it did */
  }
}

/**
 * Validate a stored blob against the song it is about to be restored onto.
 *
 * Returns null for anything it cannot vouch for, which the caller reads as
 * "start fresh" — the only safe reading, since a half-understood blob would
 * put times on the wrong lines.
 */
export function parseSavedGenProgress(params: {
  raw: string | null
  lines: string[]
  /** Identity of the lyrics currently loaded, from the same hash the writer used. */
  identity: string
}): SavedGenProgress | null {
  const { raw, lines, identity } = params
  if (raw === null) return null
  try {
    const data: Record<string, unknown> = JSON.parse(raw)
    // An absent identity means the blob predates the field; those are old
    // enough to trust, since nothing else wrote this key.
    const belongsToCurrentLyrics =
      data.lyricsIdentity === undefined || data.lyricsIdentity === identity
    if (
      !belongsToCurrentLyrics ||
      !Array.isArray(data.lineTimes) ||
      data.lineTimes.length === 0
    ) {
      return null
    }
    const lineIdx =
      typeof data.lineIdx === 'number' && Number.isInteger(data.lineIdx)
        ? Math.max(0, Math.min(data.lineIdx, lines.length))
        : 0
    const wordIdx =
      typeof data.wordIdx === 'number' &&
      Number.isInteger(data.wordIdx) &&
      data.wordIdx >= 0
        ? data.wordIdx
        : 0
    const rows = (value: unknown): Set<number> =>
      new Set(
        Array.isArray(value)
          ? value.filter((row: unknown) => lines[row as number] !== undefined)
          : [],
      )
    return {
      lineTimes: restoreLineTimes(data.lineTimes, lines.length),
      wordTimings: restoreWordTimingsMap(data.wordTimings, lines.length),
      wordEndTimings: restoreWordTimingsMap(data.wordEndTimings, lines.length),
      wordSweepTimings: restoreWordSweepTimingsMap(
        data.wordSweepTimings,
        lines.length,
      ),
      touchedLines: restoreTouchedLines({
        savedTouchedLines: data.touchedLines,
        lines,
        lineIdx,
        wordIdx,
      }),
      startsByHand: rows(data.startsByHand),
      wordsByHand: rows(data.wordsByHand),
      lineIdx,
      wordIdx,
      pass: normalizePass(data.pass),
      inputMode:
        data.inputMode === 'marker' || data.inputMode === 'tap'
          ? data.inputMode
          : null,
    }
  } catch {
    return null
  }
}

export interface GenProgressStore {
  /** Queue a write. Cheap enough to call on every keystroke. */
  save: (payload: LrcGenProgressPayload) => void
  /** Write anything queued right now. */
  flush: () => void
  /** Drop the queue and the stored blob. */
  clear: () => void
  /** The raw stored string, for `parseSavedGenProgress`. */
  read: () => string | null
}

/**
 * The debounced writer. `key` is a callback because the session id can change
 * under a controller that outlives one song.
 */
export function createGenProgressStore(key: () => string): GenProgressStore {
  let pending: LrcGenProgressPayload | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  const flush = () => {
    const payload = pending
    pending = null
    timer = undefined
    if (payload === null) return
    try {
      localStorage.setItem(key(), JSON.stringify(payload))
    } catch {
      /* storage full */
    }
  }

  return {
    flush,
    save: (payload) => {
      pending = payload
      if (timer !== undefined) return
      timer = setTimeout(flush, SAVE_DEBOUNCE_MS)
    },
    clear: () => {
      pending = null
      if (timer !== undefined) {
        clearTimeout(timer)
        timer = undefined
      }
      try {
        localStorage.removeItem(key())
      } catch {
        /* ignore */
      }
    },
    read: () => {
      try {
        return localStorage.getItem(key())
      } catch {
        return null
      }
    },
  }
}
