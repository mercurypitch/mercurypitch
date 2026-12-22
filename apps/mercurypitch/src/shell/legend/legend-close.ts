// ============================================================
// Legend close: when a Legend ends, in a row's or a card's few words
// ============================================================
//
// Read by the More sheet's row (more-lines.ts) and the Legend's card over
// the Sing room's exercises (legend-card-wiring.ts), which load with the
// app. Apart from the room's lines (legend-lines.ts), so those stay in the
// room's own chunk.

import { durationInWords } from '../duration-words'
import { LEGEND_CARD } from './legend-card.messages'

/** How long a Legend still counts takes past its close (the worker's). */
export const LEGEND_GRACE_MS = 2 * 86_400_000

/**
 * The close in a row's or a card's few words: "Ends in 3 days", "Closing"
 * in the two days' grace, or null once even the grace has gone (a Legend
 * the phone kept while it could not read the next) or the close is unread.
 */
export function closesShortLine(endsAt: string, nowMs: number): string | null {
  const left = Date.parse(endsAt) - nowMs
  if (!Number.isFinite(left) || left <= -LEGEND_GRACE_MS) return null
  return left <= 0
    ? LEGEND_CARD.closing
    : LEGEND_CARD.endsIn({ time: durationInWords(left) })
}
