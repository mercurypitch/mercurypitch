// ============================================================
// Cheers — what the others think of whoever sings
// ============================================================
//
// Every tap on "Cheer" is one. The room counts them, so a TV page that reloads
// in the middle of a song still knows how many there were.

import type { PartyState, QueueItem } from './party-core'
import { tallyLateCheers } from './scoreboard'

/** Taps a phone may send at once. It gathers them for half a second. */
export const MAX_AT_ONCE = 5

/** The song on stage, any card standing on the TV, or the last one sung: the
 * clapping starts when the singing stops. */
function cheerable(state: PartyState, itemId: string): QueueItem | null {
  if (state.current?.id === itemId) return state.current
  if (state.after?.itemId === itemId) {
    const shown = state.history.find(
      (item) => item.id === itemId && item.ended === 'sung',
    )
    if (shown !== undefined) return shown
  }
  const [last] = state.history
  return last?.id === itemId && last.ended === 'sung' ? last : null
}

/** Counts a guest's cheers: how many of them, and all of theirs for this song
 * so far. Null when they don't count. */
export function cheerFor(
  state: PartyState,
  guestId: string,
  itemId: string,
  taps: unknown,
): { n: number; total: number } | null {
  if (!Number.isInteger(taps) || Number(taps) < 1) return null
  const item = cheerable(state, itemId)
  if (item === null || item.guestId === guestId) return null
  if (state.guests.every(({ id }) => id !== guestId)) return null
  const n = Math.min(Number(taps), MAX_AT_ONCE)
  const total = (item.cheers?.[guestId] ?? 0) + n
  // First: an older party's tallies are made from the songs, and would have
  // these cheers already.
  tallyLateCheers(state, item, n)
  item.cheers = { ...item.cheers, [guestId]: total }
  return { n, total }
}
