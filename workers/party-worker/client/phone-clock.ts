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

interface Pending {
  since: number
  min: number
}

/** Updates a held re-sync candidate after a silence gap, returning the base
 * offset to use and the updated pending state. */
function stepPending(
  pending: Pending | null,
  apart: number,
  seen: number,
  arrived: number,
  gap: number,
): { apart: number; pending: Pending | null } {
  if (pending === null) {
    const next =
      gap >= GAP_MS && seen > apart + RECOVER_MS
        ? { since: arrived, min: seen }
        : null
    return { apart, pending: next }
  }
  const min = Math.min(pending.min, seen)
  if (min <= apart + RECOVER_MS) return { apart, pending: null }
  if (arrived - pending.since >= HOLD_MS) return { apart: min, pending: null }
  return { apart, pending: { since: pending.since, min } }
}

/** Takes the time a message was sent, on the phone's clock, and the time it
 * arrived, on ours. The quickest message so far shows how far the clocks are
 * apart, so a late one is placed right too. Clocks drift, and it creeps along.
 * After a long silence it re-syncs if the phone's clock actually paused. */
export function createPhoneClock(): (sent: number, arrived: number) => number {
  let apart: number | null = null
  let lastArrived: number | null = null
  let pending: Pending | null = null
  return (sent, arrived) => {
    const seen = arrived - sent
    const gap = lastArrived === null ? 0 : arrived - lastArrived
    lastArrived = arrived
    if (apart === null) {
      apart = seen
      return sent + apart
    }
    if (gap >= SLEEP_GAP_MS && seen - apart >= SLEEP_SHIFT_MS) {
      apart = seen
      pending = null
      return sent + apart
    }
    const next = stepPending(pending, apart, seen, arrived, gap)
    pending = next.pending
    apart = Math.min(next.apart + 0.05, seen)
    return sent + apart
  }
}
