// ============================================================
// Party phone clock — a phone's times on this page's clock
// ============================================================

/** Silence this long means the link stalled or the phone slept: re-sync. */
const GAP_MS = 3000
/** A steady shift this big over this many messages is a paused clock, not one
 * late packet. */
const JUMP_MS = 1000
const JUMP_RUN = 10

/** Takes the time a message was sent, on the phone's clock, and the time it
 * arrived, on ours. The quickest message so far shows how far the clocks are
 * apart, so a late one is placed right too. Clocks drift, and it creeps along.
 * After a long silence or a paused phone clock it re-syncs rather than staying
 * seconds in the past. */
export function createPhoneClock(): (sent: number, arrived: number) => number {
  let apart: number | null = null
  let lastArrived: number | null = null
  let lateRun = 0
  let lateMin = Infinity
  return (sent, arrived) => {
    const seen = arrived - sent
    if (
      apart === null ||
      (lastArrived !== null && arrived - lastArrived >= GAP_MS)
    ) {
      apart = seen
      lateRun = 0
      lateMin = Infinity
    } else if (seen - apart > JUMP_MS) {
      lateRun += 1
      if (seen < lateMin) lateMin = seen
      if (lateRun >= JUMP_RUN) {
        apart = lateMin
        lateRun = 0
        lateMin = Infinity
      }
    } else {
      lateRun = 0
      lateMin = Infinity
      apart = Math.min(apart + 0.05, seen)
    }
    lastArrived = arrived
    return sent + apart
  }
}
