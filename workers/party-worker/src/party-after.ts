// ============================================================
// Between-songs actions — switch, hold, continue, replay and timer tick
// ============================================================
//
// Applies host and TV controls while an end card stands between two songs.

import { applyAutoAdvanceToAfter, matchesAfterItem, REPLAY_REVEAL_MS, } from './after-song'
import type { Actor, Outcome, PartyState } from './party-core'
import { advance, hasReady, isHostLike } from './party-core'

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
  state.after = applyAutoAdvanceToAfter(state.after, on, hasReady(state), now)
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
  if (!matchesAfterItem(state.after, itemId)) return OK
  state.after = undefined
  advance(state)
  return OK
}

/** Advances when a between-songs countdown has reached its deadline. */
export function tickAfter(state: PartyState, now: number): boolean {
  const after = state.after
  if (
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
