// ============================================================
// Elapsed time: the transport's mm:ss
// ============================================================
//
// A run's time as the transport shows it, minutes and then seconds in two
// digits. Digits and a colon, the same in every language, so it holds no
// words to translate. The shell's state machine (run-shell-store.ts) keeps
// the clock and hands this on.

/** mm:ss, elapsed only: never a total, because a run does not have one. */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
