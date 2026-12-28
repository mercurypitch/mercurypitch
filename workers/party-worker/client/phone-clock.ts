// ============================================================
// Party phone clock — a phone's times on this page's clock
// ============================================================

/** Silence long enough that the phone's clock may have paused while asleep. */
const GAP_MS = 3000
/** A new offset after a short gap must hold this long before replacing the old
 * one, so 3–4 s network spikes and stalls never shift the voice. */
const HOLD_MS = 4500
/** Returning within this much of the old offset cancels a pending re-sync. */
const RECOVER_MS = 500
/** An 8+ s silence whose clock jumped by 6+ s is a sleeping phone, not a spike. */
const SLEEP_GAP_MS = 8000
const SLEEP_SHIFT_MS = 6000

/** Takes the time a message was sent, on the phone's clock, and the time it
 * arrived, on ours. The quickest message so far shows how far the clocks are
 * apart, so a late one is placed right too. Clocks drift, and it creeps along.
 * After a long silence it re-syncs if the phone's clock actually paused. */
export function createPhoneClock(): (sent: number, arrived: number) => number {
  let apart: number | null = null
  let lastArrived: number | null = null
  let pending: { since: number; min: number } | null = null
  return (sent, arrived) => {
    const seen = arrived - sent
    if (apart === null) {
      apart = seen
    } else if (lastArrived !== null && arrived - lastArrived >= GAP_MS) {
      const gap = arrived - lastArrived
      if (gap >= SLEEP_GAP_MS && seen - apart >= SLEEP_SHIFT_MS) {
        apart = seen
        pending = null
      } else if (seen > apart + RECOVER_MS) {
        pending = { since: arrived, min: seen }
      } else {
        apart = Math.min(apart + 0.05, seen)
        pending = null
      }
    } else {
      if (pending !== null) {
        pending.min = Math.min(pending.min, seen)
        if (pending.min <= apart + RECOVER_MS) {
          pending = null
        } else if (arrived - pending.since >= HOLD_MS) {
          apart = pending.min
          pending = null
        }
      }
      apart = Math.min(apart + 0.05, seen)
    }
    lastArrived = arrived
    return sent + apart
  }
}
