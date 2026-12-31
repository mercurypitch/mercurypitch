// ============================================================
// Kviz na Eks skip — the host swaps the question, the round starts over
// ============================================================

import { noticeDraw } from '../notice'
import type { QuizOutcome, QuizRoomHost } from './quiz-core'
import { drawNextQuestion } from './quiz-draw'
import { createRound, refundRound, roundKeyOf } from './quiz-round'
import type { QuizPhase, QuizRoundState, QuizSessionState } from './types'

/** Before the answer is out, and not while players are placing stakes. */
const SKIPPABLE_PHASES: readonly QuizPhase[] = [
  'topic_spin',
  'reading',
  'answering',
]

/**
 * Replaces the open question at the same place in the show. `roundKey` names
 * the question the host was looking at: once that one is gone, a second tap
 * has nothing left to do.
 */
export function skipQuestion(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  roundKey: string | undefined,
  now: number,
  rng: () => number,
): QuizOutcome {
  if (roundKey !== undefined && roundKey !== roundKeyOf(round)) {
    return { ok: true }
  }
  if (!SKIPPABLE_PHASES.includes(round.phase)) {
    return { ok: false, error: 'invalid_action' }
  }
  const draw = drawNextQuestion(room, session, rng, round.question.id)
  if (draw === null) return { ok: false, error: 'invalid_action' }
  refundRound(room, session, round)
  const next = createRound(
    room,
    draw.question,
    round.questionIndex,
    round.totalQuestions,
    now,
    (round.skipCount ?? 0) + 1,
  )
  session.round = next
  noticeDraw(room, draw.hasWrapped, {
    hr: 'Pitanje preskočeno',
    en: 'Question skipped',
  })
  return { ok: true, nextAlarmAt: next.phaseEndsAt }
}
