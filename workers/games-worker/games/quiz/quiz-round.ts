// ============================================================
// Kviz na Eks round — opens a question and can undo what it cost
// ============================================================

import { quizTopicName } from './question-pool'
import type { QuizRoomHost } from './quiz-core'
import { computeTacticalStage } from './quiz-tactical'
import { initLateJoinerTacticalCharges } from './quiz-tactical-actions'
import type { QuizQuestion, QuizRoundEntry, QuizRoundState, QuizSessionState, } from './types'

const TOPIC_SPIN_MS = 3_500

function pointsByPlayer(room: QuizRoomHost): Record<string, number> {
  const points: Record<string, number> = {}
  for (const p of room.players) points[p.id] = p.points
  return points
}

function captureEntry(room: QuizRoomHost): QuizRoundEntry {
  const session = room.quiz
  return {
    points: pointsByPlayer(room),
    lastStealAtIndex: { ...session?.lastStealAtIndex },
    duploCharges: { ...session?.duploCharges },
    mocCharges: { ...session?.mocCharges },
    freeHintCharges: { ...session?.freeHintCharges },
  }
}

export function createRound(
  room: QuizRoomHost,
  question: QuizQuestion,
  questionIndex: number,
  totalQuestions: number,
  now: number,
  skipCount = 0,
): QuizRoundState {
  const tacticalStage = computeTacticalStage(
    room.quizConfig,
    questionIndex,
    totalQuestions,
  )
  const isFinalQuestion = tacticalStage === 'final'
  if (isFinalQuestion && room.quiz !== null) {
    room.quiz.preFinalPoints = pointsByPlayer(room)
  }
  return {
    questionIndex,
    totalQuestions,
    skipCount,
    entry: captureEntry(room),
    topicId: question.topicId,
    topicName: quizTopicName(
      question.topicId,
      room.quizConfig,
      room.quiz ?? {},
      room.contentPack,
      room.locale,
    ),
    question,
    phase: 'topic_spin',
    phaseStartedAt: now,
    phaseEndsAt: now + TOPIC_SPIN_MS,
    tacticalStage,
    isFinalQuestion,
    duploOpen: tacticalStage === 'duplo_only' || tacticalStage === 'full',
    mocOpen: tacticalStage === 'full',
    readAloud: false,
    answeringStartedAt: 0,
    antiStallClamped: false,
    spavalicaAlarmAt: null,
    spavalicaAlarmEndsAt: null,
    bluffs: [],
    bluffOutcomes: [],
    chaosRolls: [],
    revealHeadline: null,
    finalRevealOrder: [],
    submissions: {},
    stealOutcomes: [],
    closestEstimateGuestIds: [],
  }
}

/** Names one opened question: a skip changes it while questionIndex stays. */
export function roundKeyOf(round: QuizRoundState): string {
  return `${round.questionIndex}.${round.skipCount ?? 0}`
}

/** Gives back every point and charge spent since the round opened. */
export function refundRound(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
): void {
  const entry = round.entry
  if (entry === undefined) return
  session.lastStealAtIndex = { ...entry.lastStealAtIndex }
  session.duploCharges = { ...entry.duploCharges }
  session.mocCharges = { ...entry.mocCharges }
  session.freeHintCharges = { ...entry.freeHintCharges }
  for (const player of room.players) {
    const points = entry.points[player.id]
    if (points !== undefined) {
      player.points = points
    } else {
      // Joined during this question: gets a newcomer's charges again.
      initLateJoinerTacticalCharges(room, session, player)
    }
  }
}
