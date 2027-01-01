// ============================================================
// Between-songs actions — switch, hold, continue, replay and timer tick
// ============================================================
//
// Applies host and TV controls while an end card stands between two songs.
//
// The scoreboard also stands between two songs, over an end card if there is
// one. While it does, no song starts by itself: a card that counted holds, and
// gets its countdown afresh, from the full wait, when the scoreboard goes.

import type { AfterState } from './after-song'
import { applyAutoAdvanceToAfter, matchesAfterItem, REPLAY_REVEAL_MS, startAfterState, } from './after-song'
import type { Actor, Outcome, PartyState } from './party-core'
import { advance, hasReady, isHostLike } from './party-core'
import { singerCount } from './scoreboard'

const OK: Outcome = { ok: true }

/** Host or TV: whether the next song starts by itself after the end card. */
export function setAutoAdvance(
  state: PartyState,
  actor: Actor,
  on: unknown,
  now = Date.now(),
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  if (typeof on !== 'boolean') return { ok: false, error: 'bad_message' }
  state.autoAdvance = on
  const counts = on && state.board !== true
  state.after = applyAutoAdvanceToAfter(
    state.after,
    counts,
    hasReady(state),
    now,
  )
  return OK
}

/** Host or TV: stop the countdown and stay on the end card until Continue. */
export function holdAfter(
  state: PartyState,
  actor: Actor,
  itemId?: string,
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  const after = state.after
  if (after === undefined || !matchesAfterItem(after, itemId)) return OK
  if (after.kind === 'counting' || after.kind === 'held') {
    state.after = {
      itemId: after.itemId,
      kind: 'held',
      revealUntil: after.revealUntil,
      heldByHost: true,
      ...(after.replay === true ? { replay: true } : {}),
    }
  }
  return OK
}

/** Host or TV: reopen a sung song's end card on the TV, always held, until
 * the host closes it or a song starts. Ignored while somebody is singing. */
export function showPlayed(
  state: PartyState,
  actor: Actor,
  itemId: string,
  now = Date.now(),
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  if (state.status === 'ended') return { ok: false, error: 'ended' }
  if (state.current !== null) return OK
  const played = state.history.find(
    (item) => item.id === itemId && item.ended === 'sung',
  )
  if (played === undefined) return OK
  delete state.board
  state.after = {
    itemId: played.id,
    kind: 'held',
    revealUntil: now + REPLAY_REVEAL_MS,
    heldByHost: true,
    replay: true,
  }
  return OK
}

/** Host or TV: leave the end card and move on to the next ready song (or an
 * empty stage when none is ready). */
export function continueAfter(
  state: PartyState,
  actor: Actor,
  itemId?: string,
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  const closes = state.board === true && state.after === undefined
  if (!closes && !matchesAfterItem(state.after, itemId)) return OK
  delete state.board
  state.after = undefined
  advance(state)
  return OK
}

/** The end card under the scoreboard, held: it counts no longer. */
function heldUnder(after: AfterState, hasReadySong: boolean): AfterState {
  return {
    itemId: after.itemId,
    kind: hasReadySong ? 'held' : 'waiting',
    revealUntil: after.revealUntil,
    ...(after.heldByHost === true ? { heldByHost: true } : {}),
  }
}

/** The end card as the scoreboard leaves it: afresh, with its reveal over, and
 * held still if a host held it before. */
function afresh(state: PartyState, after: AfterState, now: number): AfterState {
  const ready = hasReady(state)
  if (after.heldByHost === true) return heldUnder(after, ready)
  const revealUntil = Math.min(after.revealUntil, now)
  return startAfterState(
    after.itemId,
    revealUntil,
    state.autoAdvance,
    ready,
    now,
  )
}

function openScoreboard(state: PartyState): void {
  if (state.board === true || state.current !== null) return
  if (state.status !== 'open' || singerCount(state) === 0) return
  state.board = true
  const after = state.after
  if (after === undefined) return
  // A card brought back from Played was only ever a look back.
  state.after =
    after.replay === true ? undefined : heldUnder(after, hasReady(state))
}

/** Takes the scoreboard down: back to the end card, or on to the next song. */
export function closeScoreboard(state: PartyState, now: number): void {
  if (state.board !== true) return
  delete state.board
  if (state.after === undefined) advance(state)
  else state.after = afresh(state, state.after, now)
}

/** Host or TV: the scoreboard on the TV between two songs, or down again. It
 * opens once somebody has sung, and never over a song. */
export function setScoreboard(
  state: PartyState,
  actor: Actor,
  open: unknown,
  now = Date.now(),
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  if (typeof open !== 'boolean') return { ok: false, error: 'bad_message' }
  if (open) openScoreboard(state)
  else closeScoreboard(state, now)
  return OK
}

/** Advances when a between-songs countdown has reached its deadline. */
export function tickAfter(state: PartyState, now: number): boolean {
  const after = state.after
  if (
    state.board === true ||
    after === undefined ||
    after.kind !== 'counting' ||
    after.endsAt === undefined ||
    now < after.endsAt
  ) {
    return false
  }
  state.after = undefined
  advance(state)
  return true
}
