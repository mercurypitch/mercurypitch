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

/** Fast orb count-up when a host brings a played song's card back onto the TV. */
export const REPLAY_REVEAL_MS = 850

/** Score from which the orb turns gold and its show runs longer (score-show.ts). */
const GOLD_FROM = 90

/** Why an unscored end card still shows the orb: the original singer was on,
 * too few notes were counted, or the song has no vocals, so no notes at all. */
export type AfterVoice = 'original' | 'few' | 'no-vocals'

/** How long the bubble's own animation (count-up, lights and voice) runs before
 * the wait between songs begins. Matches score-show.ts so nobody loses time
 * from AFTER_SONG_MS to the animation. Zero when there is no bubble. */
export function revealMs(
  score: number | null,
  voice?: AfterVoice | null,
): number {
  if (score === null) return voice == null ? 0 : 7_000
  if (score === 100) return 13_000
  return score >= GOLD_FROM ? 10_500 : 7_000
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
  /** True when a host reopened a song from Played ("Show on TV"): always held,
   * fast count-up, closes on Continue/Back or when a song starts. */
  replay?: true
}

/** Public view of the state between two songs, in relative milliseconds so a
 * screen's own clock cannot throw off the countdown. */
export interface PublicAfter {
  /** The song whose end card is standing (matches an entry in `history`). */
  itemId: string
  kind: AfterKind
  /** Milliseconds left of the score reveal before the wait begins. */
  revealMs: number
  /** Milliseconds left until the next song starts by itself; only while
   * `kind === 'counting'`. Includes any remaining `revealMs`. */
  inMs?: number
  /** True when reopened from Played by the host. */
  replay?: true
}

/** Default is on when absent (parties stored before this setting existed). */
export function isAutoAdvance(value: boolean | undefined): boolean {
  return value !== false
}

export function startAfterState(
  itemId: string,
  revealUntil: number,
  autoAdvance: boolean | undefined,
  hasReadySong: boolean,
  now: number,
): AfterState {
  if (!hasReadySong) return { itemId, kind: 'waiting', revealUntil }
  if (!isAutoAdvance(autoAdvance)) {
    return { itemId, kind: 'held', revealUntil }
  }
  const startsAt = Math.max(now, revealUntil)
  return {
    itemId,
    kind: 'counting',
    revealUntil,
    endsAt: startsAt + AFTER_SONG_MS,
  }
}

/** Keeps the between-songs state honest when the queue changes underneath it. */
export function syncAfterState(
  after: AfterState | undefined,
  autoAdvance: boolean | undefined,
  hasReadySong: boolean,
  now: number,
): AfterState | undefined {
  if (after === undefined || after.replay === true) return after
  if (!hasReadySong) {
    return {
      itemId: after.itemId,
      kind: 'waiting',
      revealUntil: after.revealUntil,
      ...(after.heldByHost === true ? { heldByHost: true } : {}),
    }
  }
  if (after.kind !== 'waiting') return after
  if (after.heldByHost === true) {
    return {
      itemId: after.itemId,
      kind: 'held',
      revealUntil: after.revealUntil,
      heldByHost: true,
    }
  }
  return startAfterState(
    after.itemId,
    after.revealUntil,
    autoAdvance,
    true,
    now,
  )
}

/** Updates an active end card when "Next song by itself" is toggled. */
export function applyAutoAdvanceToAfter(
  after: AfterState | undefined,
  on: boolean,
  hasReadySong: boolean,
  now: number,
): AfterState | undefined {
  if (after === undefined) return undefined
  if (!on && after.kind === 'counting') {
    return {
      itemId: after.itemId,
      kind: 'held',
      revealUntil: after.revealUntil,
    }
  }
  if (
    on &&
    after.kind === 'held' &&
    after.heldByHost !== true &&
    hasReadySong
  ) {
    const startsAt = Math.max(now, after.revealUntil)
    return {
      itemId: after.itemId,
      kind: 'counting',
      revealUntil: after.revealUntil,
      endsAt: startsAt + AFTER_SONG_MS,
    }
  }
  return after
}

export function matchesAfterItem(
  after: AfterState | undefined,
  itemId?: string,
): boolean {
  if (after === undefined) return false
  return itemId === undefined || itemId === '' || after.itemId === itemId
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
    ...(after.replay === true ? { replay: true } : {}),
  }
}
