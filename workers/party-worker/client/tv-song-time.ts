// ============================================================
// Party TV song time — tells the room where the song on stage stands
// ============================================================
//
// Once when it starts, stops and goes on. In between the phones count by
// themselves, and this only speaks up when they would be wrong: an ad came in
// between, the web was slow, or somebody dragged YouTube's own timeline. About
// a live stream it says nothing: there is no end to count to.

import type { ClientMessage } from '../src/protocol'
import type { SongTime } from '../src/song-time'
import { timeAfter } from '../src/song-time'

/** Where a player's song is, in seconds. */
export interface SongSpot {
  at: number
  of: number
}

const LOOK_MS = 2000
/** Less than this nobody notices on a phone. */
const DRIFT_MS = 2000
/** While a video stutters along, one word in so many seconds will do. */
const APART_MS = 6000

export interface TvSongTime {
  /** The song went on stage. */
  began(itemId: string): void
  /** It sounds now, or it stands still. */
  turn(runs: boolean): void
  /** It is over, or off the stage. */
  ended(): void
  /** The room may have forgotten it: the connection is new. */
  tellAgain(): void
}

export function createTvSongTime(
  send: (message: ClientMessage) => void,
  /** Null while nobody knows, as during an ad or in a live stream. */
  spot: () => SongSpot | null,
): TvSongTime {
  let itemId: string | null = null
  let runs = false
  let said: (SongTime & { since: number }) | null = null
  /** Where the player stood at the last look. */
  let seen: SongSpot | null = null
  /** What began in the middle has no end to count to: a live stream. */
  let isEndless = false
  let timer = 0

  function say(time: SongTime): void {
    if (itemId === null) return
    said = { ...time, since: Date.now() }
    send({ t: 'songTime', itemId, ...time })
  }

  function tell(where: SongSpot | null): void {
    if (where === null || isEndless || !(where.of > 0)) return
    // YouTube starts a live stream where it is now, and a song at its start.
    if (said === null && where.at * 2 > where.of) {
      isEndless = true
      return
    }
    say({
      atMs: Math.round(where.at * 1000),
      ofMs: Math.round(where.of * 1000),
      runs,
    })
  }

  /** Would a phone that counts on from the last word be wrong by now? */
  function isOff(where: SongSpot): boolean {
    if (said === null || said.runs !== runs) return true
    const gone = Date.now() - said.since
    const apart = Math.max(
      Math.abs(timeAfter(said, gone) - where.at * 1000),
      Math.abs(said.ofMs - where.of * 1000),
    )
    return apart > DRIFT_MS && gone >= APART_MS
  }

  /** An ad came in between: the song stands where it was. */
  function holdAt(last: SongSpot | null): void {
    if (said === null || !said.runs) return
    const atMs = last === null ? said.atMs : Math.round(last.at * 1000)
    say({ atMs, ofMs: said.ofMs, runs: false })
  }

  function look(): void {
    const last = seen
    seen = spot()
    if (seen === null) holdAt(last)
    else if ((said !== null || runs) && isOff(seen)) tell(seen)
  }

  return {
    began(id) {
      itemId = id
      runs = false
      said = null
      seen = null
      isEndless = false
      window.clearInterval(timer)
      timer = window.setInterval(look, LOOK_MS)
    },
    turn(isRunning) {
      if (itemId === null) return
      // YouTube says "playing" again after each stutter.
      const isNews = said === null || runs !== isRunning
      runs = isRunning
      if (isNews) tell(spot())
    },
    ended() {
      window.clearInterval(timer)
      itemId = null
      said = null
    },
    tellAgain() {
      if (said !== null) tell(spot())
    },
  }
}
