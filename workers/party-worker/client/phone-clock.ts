// ============================================================
// Party phone clock — a phone's times on this page's clock
// ============================================================

/** Silence this long means the link stalled or the phone slept: re-sync. */
const GAP_MS = 3000

/** Takes the time a message was sent, on the phone's clock, and the time it
 * arrived, on ours. The quickest message so far shows how far the clocks are
 * apart, so a late one is placed right too. Clocks drift, and it creeps along.
 * After a long silence it re-syncs rather than staying behind a paused clock. */
export function createPhoneClock(): (sent: number, arrived: number) => number {
  let apart: number | null = null
  let lastArrived: number | null = null
  return (sent, arrived) => {
    const seen = arrived - sent
    if (
      apart === null ||
      (lastArrived !== null && arrived - lastArrived >= GAP_MS)
    ) {
      apart = seen
    } else {
      apart = Math.min(apart + 0.05, seen)
    }
    lastArrived = arrived
    return sent + apart
  }
}
