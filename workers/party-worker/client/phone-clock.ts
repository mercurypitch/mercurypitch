// ============================================================
// Party phone clock — a phone's times on this page's clock
// ============================================================

/** Takes the time a message was sent, on the phone's clock, and the time it
 * arrived, on ours. The quickest message so far shows how far the clocks are
 * apart, so a late one is placed right too. Clocks drift, and it creeps along. */
export function createPhoneClock(): (sent: number, arrived: number) => number {
  let apart: number | null = null
  return (sent, arrived) => {
    const seen = arrived - sent
    apart = apart === null ? seen : Math.min(apart + 0.05, seen)
    return sent + apart
  }
}
