// ============================================================
// Party song clock — where a song is, from a TV's coarse readings
// ============================================================
//
// `currentTime` moves in steps: some TV engines renew it four times a second.
// Lyrics drawn from it would jerk along, so this clock runs on between two
// readings and bends towards each new one.

export interface SongClock {
  /** The position at `now` (ms), given what the player says (seconds). */
  read(raw: number, now: number, running: boolean): number
}

/** Further off than this is a seek or a stall, not a coarse reading. */
const JUMP_SEC = 0.3
/** How much of a small error each new reading takes away. */
const BEND = 0.2
/** A player that says the same for this long has stopped to load. */
const STALE_MS = 700

export function createSongClock(): SongClock {
  let lastRaw = -1
  let freshAt = 0
  let position = 0
  let at = 0

  function settle(value: number, now: number): number {
    position = value
    at = now
    return value
  }

  return {
    read(raw, now, running) {
      const ran = position + (now - at) / 1000
      if (raw !== lastRaw) {
        lastRaw = raw
        freshAt = now
        const off = raw - ran
        if (!running || Math.abs(off) > JUMP_SEC) return settle(raw, now)
        return settle(ran + off * BEND, now)
      }
      if (!running || now - freshAt > STALE_MS) return settle(raw, now)
      return settle(ran, now)
    },
  }
}
