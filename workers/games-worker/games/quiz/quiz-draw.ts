// ============================================================
// Kviz na Eks draw — which question this room gets next
// ============================================================
//
// The room's history says which questions are still new, the balanced draw says
// which pack or topic has its turn among them.

import { drawBalanced } from '../balanced-draw'
import { drawFresh, marksOf, RECENT_TOPICS_LIMIT, remember } from '../freshness'
import { buildQuestionPool, questionKey } from './question-pool'
import type { QuizRoomHost } from './quiz-core'
import type { QuizQuestion, QuizSessionState } from './types'

export interface QuestionDraw {
  question: QuizQuestion
  /** True when everything in the selection was played and it starts over. */
  hasWrapped: boolean
}

const questionMark = marksOf(questionKey)

/** Every question of the selection, with the official packs of this session. */
export function poolOf(
  room: QuizRoomHost,
  session: QuizSessionState,
): QuizQuestion[] {
  return buildQuestionPool(
    room.quizConfig,
    room.contentPack,
    room.locale,
    session,
  )
}

/** Draws the next question; `skippedId` is the one the host just skipped. */
export function drawNextQuestion(
  room: QuizRoomHost,
  session: QuizSessionState,
  rng: () => number,
  skippedId?: string,
): QuestionDraw | null {
  const draw = drawFresh(
    poolOf(room, session),
    (q) => q.id,
    {
      seen: room.seenQuizQuestionIds,
      played: session.usedQuestionIds,
      pass: room.quizPass,
    },
    (candidates, hasWrapped) => {
      if (hasWrapped) session.drawnByTopic = {}
      return drawBalanced(
        candidates,
        (q) => q.topicId,
        session,
        rng,
        room.recentQuizTopicIds,
      )
    },
    skippedId,
    questionMark,
  )
  if (draw === null) return null
  room.quizPass = draw.pass
  remember(room.recentQuizTopicIds, draw.item.topicId, RECENT_TOPICS_LIMIT)
  return { question: draw.item, hasWrapped: draw.hasWrapped }
}
