// ============================================================
// Kviz na Eks public view projector — recipient-redacted PublicQuizView
// ============================================================

import { localizedTeamName } from './content-packs'
import type { QuizRoomHost } from './quiz-core'
import { roundKeyOf } from './quiz-round'
import { buildPrivateQuizView } from './quiz-tactical-actions'
import { buildActiveTvBanner, buildStakeNotices } from './quiz-tactical-view'
import { roundRosterSize } from './quiz-waiting'
import type { PublicQuizAnswerRow, PublicQuizQuestion, PublicQuizView, QuizChoiceQuestion, QuizImageOption, QuizQuestion, QuizRoundState, QuizSessionState, QuizSubmission, QuizTeamId, TeamStanding, } from './types'
import { QUIZ_SCORING, QUIZ_TEAMS } from './types'

export function computeTeamStandings(room: QuizRoomHost): TeamStanding[] {
  if (!room.quizConfig.teamMode) return []
  const loc = room.locale ?? 'hr'
  const byTeam: Record<QuizTeamId, TeamStanding> = {
    t1: {
      teamId: 't1',
      name: localizedTeamName('t1', loc),
      color: QUIZ_TEAMS[0]?.color ?? '#ff6bb0',
      points: 0,
      memberIds: [],
    },
    t2: {
      teamId: 't2',
      name: localizedTeamName('t2', loc),
      color: QUIZ_TEAMS[1]?.color ?? '#63f2dc',
      points: 0,
      memberIds: [],
    },
    t3: {
      teamId: 't3',
      name: localizedTeamName('t3', loc),
      color: QUIZ_TEAMS[2]?.color ?? '#b8f04a',
      points: 0,
      memberIds: [],
    },
    t4: {
      teamId: 't4',
      name: localizedTeamName('t4', loc),
      color: QUIZ_TEAMS[3]?.color ?? '#ffd9a0',
      points: 0,
      memberIds: [],
    },
  }
  for (const p of room.players) {
    if (p.teamId === null) continue
    const bucket = byTeam[p.teamId]
    bucket.points += p.points
    bucket.memberIds.push(p.id)
  }
  return Object.values(byTeam)
    .filter((t) => t.memberIds.length > 0)
    .sort((a, b) => b.points - a.points)
}

function normalizeOptions(
  q: QuizQuestion,
): readonly QuizImageOption[] | undefined {
  if (q.kind === 'choice' || q.kind === 'two_lies') {
    return (q as QuizChoiceQuestion).options.map((label) => ({ label }))
  }
  if (q.kind === 'image') return q.options
  return undefined
}

function correctAnswerDisplayOf(q: QuizQuestion): string {
  switch (q.kind) {
    case 'choice':
    case 'two_lies':
      return q.options[q.correctIndex] ?? ''
    case 'image':
      return q.options[q.correctIndex]?.label ?? ''
    case 'estimate':
      return `${q.answer} ${q.unit}`.trim()
    case 'type':
      return q.displayAnswer
  }
}

function formatSubmissionDisplay(q: QuizQuestion, sub: QuizSubmission): string {
  if (sub.skipped === true) return 'Preskočeno (štit)'
  if (q.kind === 'choice' || q.kind === 'two_lies') {
    return typeof sub.choiceIndex === 'number'
      ? (q.options[sub.choiceIndex] ?? '')
      : ''
  }
  if (q.kind === 'image') {
    return typeof sub.choiceIndex === 'number'
      ? (q.options[sub.choiceIndex]?.label ?? '')
      : ''
  }
  if (q.kind === 'estimate') {
    return typeof sub.estimateValue === 'number'
      ? `${sub.estimateValue} ${q.unit}`.trim()
      : ''
  }
  return sub.typedText ?? ''
}

function buildPublicQuestion(
  q: QuizQuestion,
  questionIndex: number,
  promptVisible: boolean,
  isReveal: boolean,
  options: readonly QuizImageOption[] | undefined,
): PublicQuizQuestion {
  const isOption =
    q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image'
  return {
    id: promptVisible ? q.id : `hidden-${questionIndex}`,
    topicId: q.topicId,
    kind: q.kind,
    prompt: promptVisible ? q.prompt : '',
    options,
    unit: promptVisible && q.kind === 'estimate' ? q.unit : undefined,
    min: promptVisible && q.kind === 'estimate' ? q.min : undefined,
    max: promptVisible && q.kind === 'estimate' ? q.max : undefined,
    visualId: promptVisible && q.kind === 'image' ? q.visualId : undefined,
    imageUrl: promptVisible && q.kind === 'image' ? q.imageUrl : undefined,
    correctIndex: isReveal && isOption ? q.correctIndex : undefined,
    correctAnswerDisplay: isReveal ? correctAnswerDisplayOf(q) : undefined,
    explanation: isReveal ? q.explanation : undefined,
  }
}

function buildOptionCounts(
  room: QuizRoomHost,
  round: QuizRoundState,
  options: readonly QuizImageOption[] | undefined,
): number[] {
  if (options === undefined) return []
  const counts = options.map(() => 0)
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (
      sub === undefined ||
      sub.skipped === true ||
      typeof sub.choiceIndex !== 'number'
    ) {
      continue
    }
    if (sub.choiceIndex >= 0 && sub.choiceIndex < counts.length) {
      counts[sub.choiceIndex] = (counts[sub.choiceIndex] ?? 0) + 1
    }
  }
  return counts
}

function buildAnswerRows(
  room: QuizRoomHost,
  round: QuizRoundState,
): PublicQuizAnswerRow[] {
  const chaosByGuest = new Map(
    (round.chaosRolls ?? []).map((r) => [r.guestId, r.multiplier]),
  )
  return room.players
    .filter((p) => {
      const sub = round.submissions[p.id]
      return (
        sub !== undefined &&
        (sub.submittedAt > 0 ||
          (sub.duploStake ?? 0) > 0 ||
          (sub.wagerAmount ?? 0) > 0)
      )
    })
    .map((p) => {
      const sub = round.submissions[p.id] as QuizSubmission
      return {
        guestId: p.id,
        displayValue: formatSubmissionDisplay(round.question, sub),
        correct: sub.correct,
        skipped: sub.skipped === true,
        hostApproved: sub.hostApproved === true,
        pointsDelta: sub.pointsDelta,
        commit: sub.commit,
        abilityTag: sub.abilityTag,
        duploStake: sub.duploStake,
        wagerAmount: sub.wagerAmount,
        wagerTier: sub.wagerTier,
        chaosMultiplier: chaosByGuest.get(p.id),
      }
    })
}

function cooldownLeftOf(
  session: QuizSessionState,
  guestId: string,
  questionIndex: number,
): number {
  const last = session.lastStealAtIndex[guestId]
  if (last === undefined) return 0
  return Math.max(
    0,
    QUIZ_SCORING.stealCooldownRounds + 1 - (questionIndex - last),
  )
}

function hasStealTargetsOf(room: QuizRoomHost, guestId: string): boolean {
  const me = room.players.find((p) => p.id === guestId)
  if (me === undefined) return false
  return room.players.some(
    (other) =>
      other.id !== guestId &&
      (!room.quizConfig.teamMode || other.teamId !== me.teamId),
  )
}

function buildActiveBluffsView(
  round: QuizRoundState,
  now: number,
): PublicQuizView['activeBluffs'] {
  if (round.phase !== 'answering') return []
  return (round.bluffs ?? [])
    .filter((b) => now < b.endsAt)
    .map((b) => ({
      blufferId: b.blufferId,
      endsAt: b.endsAt,
      callerCount: b.callerIds.length,
    }))
}

/** Projects internal Quiz state into a recipient-redacted PublicQuizView. */
export function toPublicQuizView(
  room: QuizRoomHost,
  recipientGuestId: string | null,
  onlineIds: ReadonlySet<string>,
  now: number = Date.now(),
): PublicQuizView | null {
  const session = room.quiz
  const round = session?.round ?? null
  if (session === null || round === null) return null

  const isReveal = round.phase === 'reveal'
  const promptVisible =
    round.phase === 'reading' ||
    round.phase === 'answering' ||
    round.phase === 'reveal'
  const options = promptVisible ? normalizeOptions(round.question) : undefined
  const me =
    recipientGuestId !== null
      ? room.players.find((p) => p.id === recipientGuestId)
      : undefined
  const tactical = room.quizConfig.tacticalMode === true

  return {
    questionIndex: round.questionIndex,
    totalQuestions: round.totalQuestions,
    roundKey: roundKeyOf(round),
    topicName: round.topicName,
    phase: round.phase,
    phaseEndsAt: round.phaseEndsAt,
    phaseDurationMs:
      round.phaseEndsAt !== null
        ? Math.max(1000, round.phaseEndsAt - round.phaseStartedAt)
        : null,
    question: buildPublicQuestion(
      round.question,
      round.questionIndex,
      promptVisible,
      isReveal,
      options,
    ),
    answeredCount: room.players.filter(
      (p) => (round.submissions[p.id]?.submittedAt ?? 0) > 0,
    ).length,
    totalPlayersCount: roundRosterSize(room, round, onlineIds, now),
    optionCounts: isReveal ? buildOptionCounts(room, round, options) : [],
    answerRows: isReveal ? buildAnswerRows(room, round) : [],
    stealOutcomes: isReveal ? round.stealOutcomes : [],
    closestEstimateGuestIds: isReveal ? round.closestEstimateGuestIds : [],
    teamStandings: computeTeamStandings(room),
    tacticalMode: tactical,
    tacticalStage: round.tacticalStage ?? 'plain',
    isFinalQuestion: round.isFinalQuestion === true,
    isPenultimateWarning:
      tactical &&
      round.totalQuestions >= 4 &&
      round.questionIndex === round.totalQuestions - 2,
    stakeNotices: buildStakeNotices(room, round),
    activeBanner: buildActiveTvBanner(room, round, now),
    activeBluffs: buildActiveBluffsView(round, now),
    bluffOutcomes: isReveal ? (round.bluffOutcomes ?? []) : [],
    chaosRolls: isReveal ? (round.chaosRolls ?? []) : [],
    revealHeadline: isReveal ? (round.revealHeadline ?? null) : null,
    preFinalPoints: session.preFinalPoints ?? {},
    finalRevealOrder: isReveal ? (round.finalRevealOrder ?? []) : [],
    myQuiz:
      me !== undefined
        ? buildPrivateQuizView(
            room,
            session,
            round,
            me,
            cooldownLeftOf(session, me.id, round.questionIndex),
            hasStealTargetsOf(room, me.id),
            now,
          )
        : null,
  }
}
