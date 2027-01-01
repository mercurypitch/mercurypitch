// ============================================================
// Between-songs room handlers — end-card messages, legacy TVs and alarms
// ============================================================
//
// Translates between-songs WebSocket messages, legacy TV fallbacks and Durable
// Object alarm deadlines for PartyRoom.

import { scoreOf, text, voiceOf } from './messages'
import { closeScoreboard, continueAfter, holdAfter, setAutoAdvance, setScoreboard, showPlayed, } from './party-after'
import type { Actor, Outcome, PartyState } from './party-core'
import { isHost, songEnded } from './party-core'
import type { ClientMessage } from './protocol'
import type { Attachment } from './screens'
import { readAttachment } from './screens'

export type TvAttachment = Extract<Attachment, { role: 'tv' }>

function applyShowPlayed(
  party: PartyState,
  actor: Actor,
  itemId: unknown,
  tvs: readonly TvAttachment[],
  now: number,
): Outcome {
  if (actor.kind !== 'tv' && !isHost(party, actor.guestId)) {
    return { ok: false, error: 'not_allowed' }
  }
  if (tvs.length > 0 && !tvs.some((tv) => tv.after === true)) {
    return { ok: true }
  }
  return showPlayed(party, actor, text(itemId), now)
}

/** Opens only where a TV can show it, or where no TV is connected yet. */
function applyScoreboard(
  party: PartyState,
  actor: Actor,
  open: unknown,
  tvs: readonly TvAttachment[],
  now: number,
): Outcome {
  if (actor.kind !== 'tv' && !isHost(party, actor.guestId)) {
    return { ok: false, error: 'not_allowed' }
  }
  const cannot = tvs.length > 0 && !tvs.some((tv) => tv.scoreboard === true)
  if (open === true && cannot) return { ok: true }
  return setScoreboard(party, actor, open, now)
}

function applyEnded(
  party: PartyState,
  actor: Actor,
  msg: Extract<ClientMessage, { t: 'ended' }>,
  ws: WebSocket,
  now: number,
): Outcome {
  const outcome = songEnded(
    party,
    actor,
    text(msg.itemId),
    scoreOf(msg.score),
    now,
    voiceOf(msg.voice),
  )
  // An older TV page doesn't draw or dismiss the room's between-songs
  // screen, so move straight on rather than stranding it on a free stage.
  const page = readAttachment(ws)
  if (
    outcome.ok &&
    page.role === 'tv' &&
    page.after !== true &&
    party.after !== undefined
  ) {
    continueAfter(party, actor)
  }
  return outcome
}

/** Handles between-songs messages; returns null for all other message types. */
export function applyAfterMessage(
  party: PartyState,
  actor: Actor,
  msg: ClientMessage,
  ws: WebSocket,
  tvs: readonly TvAttachment[],
  now: number,
): Outcome | null {
  switch (msg.t) {
    case 'autoAdvance':
      return setAutoAdvance(party, actor, msg.on, now)
    case 'hold':
      return holdAfter(
        party,
        actor,
        msg.itemId === undefined ? undefined : text(msg.itemId),
      )
    case 'continue':
      return continueAfter(
        party,
        actor,
        msg.itemId === undefined ? undefined : text(msg.itemId),
      )
    case 'showPlayed':
      return applyShowPlayed(party, actor, msg.itemId, tvs, now)
    case 'scoreboard':
      return applyScoreboard(party, actor, msg.open, tvs, now)
    case 'ended':
      return applyEnded(party, actor, msg, ws, now)
    default:
      return null
  }
}

/** An older TV connecting while an end card stands cannot dismiss it. */
export function clearAfterForLegacyTv(
  party: PartyState,
  tvAfter: boolean,
): void {
  if (!tvAfter && party.after !== undefined) {
    continueAfter(party, { kind: 'tv' })
  }
}

/** An older TV that takes the party over shows neither the scoreboard nor,
 * maybe, the end card under it. */
export function clearForLegacyTv(
  party: PartyState,
  tv: TvAttachment,
  now: number,
): void {
  if (tv.scoreboard !== true) closeScoreboard(party, now)
  clearAfterForLegacyTv(party, tv.after === true)
}

/** A party nobody touched for this long is deleted. */
export const IDLE_EXPIRY_MS = 6 * 60 * 60 * 1000
/** After "End party", long enough for every screen to hear it. */
const ENDED_GRACE_MS = 60 * 1000

/** Keeps one Durable Object alarm for both the countdown between two songs
 * and the party's idle expiry. Returns null when the current alarm stands. */
export function nextAlarmAt(
  party: PartyState,
  current: number | null,
  now: number,
): number | null {
  if (party.status === 'ended') return now + ENDED_GRACE_MS
  if (party.after?.kind === 'counting' && party.after.endsAt !== undefined) {
    return current === party.after.endsAt ? null : party.after.endsAt
  }
  const idleAt = party.lastActiveAt + IDLE_EXPIRY_MS
  return current === null || current < idleAt - 60_000 ? idleAt : null
}
