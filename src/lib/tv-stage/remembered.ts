// ============================================================
// TV stage memory — an answer worked out once, while it is asked the same
// ============================================================
//
// A frame asks what the frame before it asked: how wide the title is, how the
// next line fits, where everything goes on this screen. Measuring text alone
// was a tenth of what the stage's own script took of a TV's frame.
//
// Tests: src/lib/tv-stage/remembered.test.ts.

export const isSame = (
  a: readonly unknown[],
  b: readonly unknown[],
): boolean => {
  if (a.length !== b.length) return false
  for (let at = 0; at < a.length; at += 1) if (a[at] !== b[at]) return false
  return true
}

/**
 * `work`, giving its last answers again while it is asked the same. `kept` is
 * how many of them it holds on to, for one that is asked as many things in
 * every frame.
 */
export function remembered<Of extends readonly unknown[], Answer>(
  work: (...of: Of) => Answer,
  kept = 1,
): (...of: Of) => Answer {
  const known: { readonly of: Of; readonly answer: Answer }[] = []
  let oldest = 0
  return (...of) => {
    for (const one of known) if (isSame(one.of, of)) return one.answer
    const answer = work(...of)
    known[oldest] = { of, answer }
    oldest = (oldest + 1) % kept
    return answer
  }
}
