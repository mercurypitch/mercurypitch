// ============================================================
// Party song time — how far the song on stage is
// ============================================================
//
// Only the TV knows where its player stands. It says so when the song starts,
// stops and goes on, and every phone counts on from there by itself. Times
// travel as "so far along", never as a clock's hour: no two screens' clocks
// agree.

/** Where the song on stage stands. */
export interface SongTime {
  atMs: number
  ofMs: number
  /** It sounds right now, so the time goes on. */
  runs: boolean
}

/** What the room notes about a TV: its last word, and when it came. */
export interface SaidTime extends SongTime {
  itemId: string
  since: number
}

/** A day of karaoke in one video. Anything longer is no song's length. */
const LONGEST_MS = 24 * 60 * 60 * 1000

const isLength = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value <= LONGEST_MS

/** The TV's word as the room keeps it; undefined for a song without a length. */
export function saidTime(
  msg: { itemId?: unknown; atMs?: unknown; ofMs?: unknown; runs?: unknown },
  now: number,
): SaidTime | undefined {
  const { itemId, atMs, ofMs, runs } = msg
  if (typeof itemId !== 'string' || !isLength(atMs) || !isLength(ofMs))
    return undefined
  if (ofMs === 0) return undefined
  return {
    itemId: itemId.slice(0, 200),
    atMs: Math.min(atMs, ofMs),
    ofMs,
    runs: runs === true,
    since: now,
  }
}

/** Where a song is `goneMs` after somebody said where it was. */
export function timeAfter(time: SongTime, goneMs: number): number {
  const at = time.runs ? time.atMs + Math.max(0, goneMs) : time.atMs
  return Math.min(at, time.ofMs)
}

/** What the screens hear of the song on stage, from the TV that plays it. */
export function publicTime(
  said: readonly SaidTime[],
  itemId: string | undefined,
  now: number,
): SongTime | undefined {
  const time = said.find((each) => each.itemId === itemId)
  if (time === undefined) return undefined
  const { ofMs, runs } = time
  return { atMs: Math.round(timeAfter(time, now - time.since)), ofMs, runs }
}
