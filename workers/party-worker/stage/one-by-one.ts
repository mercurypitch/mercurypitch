// ============================================================
// Party one by one — long work that waits for the one before it
// ============================================================
//
// Packing a song takes its whole sound into memory, and so does its original
// singer. Two at once are more than a small phone holds.

/** When the work is over, or has had its time. */
function overOrLate(work: Promise<unknown>, limitMs: number): Promise<void> {
  return new Promise((go) => {
    const limit = setTimeout(go, limitMs)
    const over = (): void => {
      clearTimeout(limit)
      go()
    }
    work.then(over, over)
  })
}

/** Gives each piece of work its turn. One that never ends holds the others up
 * for `limitMs` from its own start, and no longer. */
export function oneByOne(
  limitMs: number,
): <T>(work: () => T | Promise<T>) => Promise<T> {
  let last: Promise<void> = Promise.resolve()
  return (work) => {
    const turn = last.then(work)
    last = last.then(() => overOrLate(turn, limitMs))
    return turn
  }
}
