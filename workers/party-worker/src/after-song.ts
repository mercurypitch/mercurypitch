// ============================================================
// Between two songs — the end card that stays until the next singer is up
// ============================================================
//
// After a song finishes, the room holds the stage between songs instead of
// calling the next singer up at once. With "Next song by itself" on and a
// ready song in the queue, the card stays for the bubble's reveal plus
// AFTER_SONG_MS, then advances on the room's alarm. The host can hold it at
// any time ("Stay here"), turn auto-advance off, or move on ("Continue").

/** How long the end card stays after the score reveal finishes, before the
 * next song starts by itself. */
export const AFTER_SONG_MS = 15_000

/** Score from which the orb turns gold and its show runs longer (score-show.ts). */
const GOLD_FROM = 90

/** How long the bubble's own animation (count-up, lights and voice) runs before
 * the wait between songs begins. Zero when there is no bubble. */
export function revealMs(score: number | null): number {
  if (score === null) return 0
  if (score === 100) return 11_000
  return score >= GOLD_FROM ? 8_500 : 5_000
}

/** 'counting': advances at `endsAt`. 'held': stays until Continue.
 * 'waiting': no ready song in the queue yet. */
export type AfterKind = 'counting' | 'held' | 'waiting'

/** Stored state between two songs while the end card of `itemId` stands. */
export interface AfterState {
  itemId: string
  kind: AfterKind
  /** Epoch ms when the bubble's own animation finishes. */
  revealUntil: number
  /** Epoch ms when the next song starts by itself; only while 'counting'. */
  endsAt?: number
  /** True after a host pressed "Stay here" on this card: toggling
   * "Next song by itself" back on still leaves this card held until Continue. */
  heldByHost?: boolean
}

/** Public view of the state between two songs, in relative milliseconds so a
 * screen's own clock cannot throw off the countdown. */
export interface PublicAfter {
  /** The song whose end card is standing (matches the top of `history`). */
  itemId: string
  kind: AfterKind
  /** Milliseconds left of the score reveal before the wait begins. */
  revealMs: number
  /** Milliseconds left until the next song starts by itself; only while
   * `kind === 'counting'`. Includes any remaining `revealMs`. */
  inMs?: number
}

/** Default is on when absent (parties stored before this setting existed). */
export function isAutoAdvance(value: boolean | undefined): boolean {
  return value !== false
}

export function publicAfter(
  after: AfterState | undefined,
  now: number,
): PublicAfter | undefined {
  if (after === undefined) return undefined
  const reveal = Math.max(0, after.revealUntil - now)
  if (after.kind === 'counting' && after.endsAt !== undefined) {
    return {
      itemId: after.itemId,
      kind: 'counting',
      revealMs: reveal,
      inMs: Math.max(0, after.endsAt - now),
    }
  }
  return {
    itemId: after.itemId,
    kind: after.kind === 'counting' ? 'held' : after.kind,
    revealMs: reveal,
  }
}
