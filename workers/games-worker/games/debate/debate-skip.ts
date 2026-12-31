// ============================================================
// Bez Filtera skip — the host swaps the prompt before the speeches start
// ============================================================

import { noticeDraw } from '../notice'
import type { DebateOutcome, DebateRoomHost } from './debate-core'
import { drawPrompt, showPrompt } from './debate-draw'
import type { DebateMatchState, DebatePhase, DebateSessionState } from './types'
import { DEBATE_PREP_MS, DEBATE_SHOP_COSTS } from './types'

const SKIPPABLE_PHASES: readonly DebatePhase[] = [
  'match_intro',
  'prep',
  'twist_reveal',
]

/** Pays back hints bought for a prompt nobody will debate. */
function refundHints(room: DebateRoomHost, match: DebateMatchState): void {
  for (const side of [match.sideA, match.sideB]) {
    const player = room.players.find((p) => p.id === side.guestId)
    if (player === undefined) continue
    player.points += (side.hintsUnlocked - 1) * DEBATE_SHOP_COSTS.extraHint
  }
}

/**
 * Swaps the prompt and keeps the debaters, personas, forced words and score.
 * `promptId` names the prompt the host was looking at: once that one is gone, a
 * second tap has nothing left to do.
 */
export function skipPrompt(
  room: DebateRoomHost,
  session: DebateSessionState,
  match: DebateMatchState,
  promptId: string | undefined,
  now: number,
  rng: () => number,
): DebateOutcome {
  if (promptId !== undefined && promptId !== match.promptId) {
    return { ok: true }
  }
  if (!SKIPPABLE_PHASES.includes(match.phase)) {
    return { ok: false, error: 'invalid_action' }
  }
  const drawn = drawPrompt(room, session, null, rng, match.promptId)
  if (drawn === null) return { ok: false, error: 'invalid_action' }
  refundHints(room, match)
  showPrompt(match, drawn)
  if (match.phase === 'prep') match.phaseEndsAt = now + DEBATE_PREP_MS
  noticeDraw(room, drawn.hasWrapped, { hr: 'Nova tema', en: 'New topic' })
  return { ok: true, nextAlarmAt: match.phaseEndsAt }
}
