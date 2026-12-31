// ============================================================
// Kviz na Eks (Pub Quiz) engine — pure state machine, scoring, hints, Krađa
// ============================================================
//
// Zero DOM or Durable Object dependencies so all 5 party formats, progressive
// hints, Croatian fuzzy matching, host overrides, Krađa wager steals, team
// standings, and strict pre-reveal answer redaction test cleanly in Vitest.

import type { GamesLocale } from '../../src/i18n'
import type { GamesErrorCode, QuizAction } from '../../src/protocol'
import { localizedTeamName, quizDeckForPack } from './content-packs'
import { ALL_FLAVOR_IDS, isQuizFlavorId } from './flavors'
import { buildLetterMask, matchesTypedAnswer } from './fuzzy-match'
import type { CustomQuizQuestionInput } from './quiz-custom'
import { addCustomQuizQuestion, clearCustomQuizCollection, customToQuestion, loadCustomQuizCollection, QUIZ_LIMITS, removeCustomQuizQuestion, } from './quiz-custom'
import { isQuizPresetId } from './topics'
import type { PrivateQuizPlayerView, PublicQuizAnswerRow, PublicQuizQuestion, PublicQuizView, QuizAutoAdvanceSec, QuizChoiceQuestion, QuizConfig, QuizFlavorId, QuizImageOption, QuizPresetId, QuizQuestion, QuizRoundState, QuizSessionState, QuizSubmission, QuizTeamId, StealOutcome, TeamStanding, } from './types'
import { QUIZ_SCORING, QUIZ_SHOP_COSTS, QUIZ_TEAMS } from './types'
import { hasQuizVoice, quizVoiceDurationMs } from './voice-demo'

export type { CustomQuizQuestionInput }
export {
  addCustomQuizQuestion,
  clearCustomQuizCollection,
  loadCustomQuizCollection,
  QUIZ_LIMITS,
  removeCustomQuizQuestion,
}

export interface QuizRoomPlayer {
  id: string
  name: string
  isHost: boolean
  points: number
  matchesWon: number
  roundsWon: number
  guessesCorrect: number
  flavorId: QuizFlavorId
  teamId: QuizTeamId | null
}

export interface QuizRoomHost {
  players: QuizRoomPlayer[]
  quizConfig: QuizConfig
  quiz: QuizSessionState | null
  phase: 'lobby' | 'playing' | 'scoreboard' | 'ended'
  notice: { id: number; text: string } | null
  locale?: GamesLocale
  contentPack?: GamesLocale
}

export type QuizActor = { kind: 'tv' } | { kind: 'guest'; guestId: string }

export type QuizOutcome =
  | { ok: true; nextAlarmAt?: number | null }
  | { ok: false; error: GamesErrorCode }

const TOPIC_SPIN_MS = 3_500
const REVEAL_VOICE_PAD_MS = 2_500

function isAutoAdvanceSec(raw: unknown): raw is QuizAutoAdvanceSec {
  return raw === 0 || raw === 8 || raw === 12 || raw === 15
}

const OK: QuizOutcome = { ok: true }
const fail = (error: GamesErrorCode): QuizOutcome => ({ ok: false, error })

export function isQuizTeamId(raw: unknown): raw is QuizTeamId {
  return raw === 't1' || raw === 't2' || raw === 't3' || raw === 't4'
}

export function defaultFlavorForIndex(index: number): QuizFlavorId {
  return ALL_FLAVOR_IDS[index % ALL_FLAVOR_IDS.length] ?? 'ljuti-feferon'
}

function isHostLike(room: QuizRoomHost, actor: QuizActor): boolean {
  if (actor.kind === 'tv') return true
  return room.players.some((p) => p.id === actor.guestId && p.isHost)
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const idx = Math.floor(rng() * items.length)
  return items[Math.min(items.length - 1, Math.max(0, idx))] as T
}

function setNotice(room: QuizRoomHost, text: string): void {
  room.notice = { id: (room.notice?.id ?? 0) + 1, text }
}

function topicNameOf(
  topicId: string,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
  collectionTitle?: string,
  liveTopicNames?: Record<string, string>,
): string {
  if (topicId === 'custom') {
    if (collectionTitle && collectionTitle.trim() !== '') {
      return collectionTitle.trim()
    }
    return locale === 'en' ? 'Host question' : 'Pitanje domaćina'
  }
  if (liveTopicNames && liveTopicNames[topicId] !== undefined) {
    return liveTopicNames[topicId]
  }
  const deck = quizDeckForPack(contentPack)
  return (
    deck.topics.find((t) => t.id === topicId)?.name ??
    (locale === 'en' ? 'Quiz mix' : 'Kviz miks')
  )
}

function resolvePresetForPack(
  patchPreset: unknown,
  currentPreset: unknown,
  contentPack: GamesLocale,
): QuizPresetId {
  const raw: QuizPresetId = isQuizPresetId(patchPreset)
    ? patchPreset
    : isQuizPresetId(currentPreset)
      ? currentPreset
      : 'all'
  const hrOnly = raw === 'croatia' || raw === 'voice_demo'
  return contentPack === 'en' && hrOnly ? 'all' : raw
}

function pickBool(next: unknown, fallback: boolean): boolean {
  return typeof next === 'boolean' ? next : fallback
}

function pickClamped(
  next: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof next === 'number' && Number.isFinite(next)
    ? clamp(next, min, max)
    : fallback
}

function matchesPreset(q: QuizQuestion, preset: QuizPresetId): boolean {
  if (preset === 'all') return true
  const tags = q.tags ?? []
  switch (preset) {
    case 'party_fun':
      return (
        q.kind === 'estimate' ||
        q.kind === 'two_lies' ||
        tags.indexOf('party') !== -1 ||
        tags.indexOf('spicy') !== -1 ||
        tags.indexOf('guinness') !== -1
      )
    case 'croatia':
      return tags.indexOf('croatia') !== -1
    case 'hard':
      return tags.indexOf('hard') !== -1
    case 'world_history':
      return (
        tags.indexOf('world') !== -1 ||
        tags.indexOf('history') !== -1 ||
        tags.indexOf('guinness') !== -1
      )
    case 'estimates':
      return q.kind === 'estimate'
    case 'voice_demo':
      return hasQuizVoice(q.id)
  }
}

export function buildQuestionPool(
  config: QuizConfig,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
): QuizQuestion[] {
  const customPool = config.customQuestions.map((c) =>
    customToQuestion(c, locale),
  )
  if (config.customOnly === true && customPool.length > 0) return customPool
  const deck = quizDeckForPack(contentPack)
  const selected = new Set(config.selectedTopicIds)
  const preset = resolvePresetForPack(config.preset, 'all', contentPack)
  const presetPool = deck.questions.filter((q) => matchesPreset(q, preset))
  const combinedPool =
    selected.size === 0
      ? presetPool
      : presetPool.filter((q) => selected.has(q.topicId))
  if (combinedPool.length > 0) {
    return [...customPool, ...combinedPool]
  }
  const fallbackByTopic =
    selected.size > 0
      ? deck.questions.filter((q) => selected.has(q.topicId))
      : presetPool
  return [
    ...customPool,
    ...(fallbackByTopic.length > 0 ? fallbackByTopic : deck.questions),
  ]
}

/** Validates and merges a host QuizConfig patch. */
export function sanitizeQuizConfig(
  current: QuizConfig,
  patch: Partial<QuizConfig>,
  contentPack: GamesLocale = 'hr',
): QuizConfig {
  const deck = quizDeckForPack(contentPack)
  const validTopics = new Set(deck.topics.map((t) => t.id))
  const autoAdvanceSec: QuizAutoAdvanceSec = isAutoAdvanceSec(
    patch.autoAdvanceSec,
  )
    ? patch.autoAdvanceSec
    : isAutoAdvanceSec(current.autoAdvanceSec)
      ? current.autoAdvanceSec
      : 0
  const maxQ =
    current.customOnly === true ? QUIZ_LIMITS.maxCollectionQuestions : 25
  const selectedTopicIds = Array.isArray(patch.selectedTopicIds)
    ? [...new Set(patch.selectedTopicIds.filter((id) => validTopics.has(id)))]
    : current.selectedTopicIds

  return {
    ...current,
    deckId: deck.id,
    answerSec: pickClamped(patch.answerSec, current.answerSec, 15, 600),
    waitForRead: pickBool(patch.waitForRead, current.waitForRead),
    voiceHost:
      contentPack === 'en'
        ? false
        : pickBool(patch.voiceHost, current.voiceHost === true),
    autoAdvanceSec,
    questionCount: pickClamped(
      patch.questionCount,
      current.questionCount,
      5,
      maxQ,
    ),
    preset: resolvePresetForPack(patch.preset, current.preset, contentPack),
    selectedTopicIds,
    teamMode: pickBool(patch.teamMode, current.teamMode),
    stealEnabled: pickBool(patch.stealEnabled, current.stealEnabled),
    customOnly: pickBool(patch.customOnly, current.customOnly === true),
  }
}

export function setPlayerFlavor(
  room: QuizRoomHost,
  guestId: string,
  flavorId: unknown,
): QuizOutcome {
  if (!isQuizFlavorId(flavorId)) return fail('bad_message')
  const player = room.players.find((p) => p.id === guestId)
  if (player === undefined) return fail('not_joined')
  player.flavorId = flavorId
  return OK
}

export function setPlayerTeam(
  room: QuizRoomHost,
  guestId: string,
  teamId: unknown,
): QuizOutcome {
  if (teamId !== null && !isQuizTeamId(teamId)) return fail('bad_message')
  const player = room.players.find((p) => p.id === guestId)
  if (player === undefined) return fail('not_joined')
  player.teamId = teamId
  return OK
}

function assignBalancedTeams(players: QuizRoomPlayer[]): void {
  const bucketCount = players.length <= 5 ? 2 : players.length <= 8 ? 3 : 4
  const teamIds = QUIZ_TEAMS.slice(0, bucketCount).map((t) => t.id)
  const counts: Record<QuizTeamId, number> = { t1: 0, t2: 0, t3: 0, t4: 0 }
  for (const p of players) {
    if (p.teamId !== null) counts[p.teamId] += 1
  }
  for (const p of players) {
    if (p.teamId !== null) continue
    let best = teamIds[0] ?? 't1'
    for (const id of teamIds) {
      if (counts[id] < counts[best]) best = id
    }
    p.teamId = best
    counts[best] += 1
  }
}

const MAX_LIVE_QUIZ_SESSION_ITEMS = 120

function normPromptKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

function canUseLiveQuizQuestions(config: QuizConfig): boolean {
  return (
    config.customOnly !== true &&
    config.preset === 'all' &&
    config.selectedTopicIds.length === 0
  )
}

function mergeLiveQuizQuestions(
  pool: QuizQuestion[],
  room: QuizRoomHost,
  session: QuizSessionState,
): QuizQuestion[] {
  const live = session.liveQuestions
  if (!live || live.length === 0 || !canUseLiveQuizQuestions(room.quizConfig)) {
    return pool
  }
  const loadedTopicId = room.quizConfig.officialPackSlug
    ? `live:${room.quizConfig.officialPackSlug}`
    : ''
  const seenIds = new Set(pool.map((q) => q.id))
  const seenPrompts = new Set(pool.map((q) => normPromptKey(q.prompt)))
  const extra = live.filter(
    (q) =>
      q.topicId !== loadedTopicId &&
      !seenIds.has(q.id) &&
      !seenPrompts.has(normPromptKey(q.prompt)),
  )
  return extra.length > 0 ? [...pool, ...extra] : pool
}

function drawNextQuestion(
  room: QuizRoomHost,
  session: QuizSessionState,
  rng: () => number,
): QuizQuestion | null {
  const pool = mergeLiveQuizQuestions(
    buildQuestionPool(
      room.quizConfig,
      room.contentPack ?? 'hr',
      room.locale ?? 'hr',
    ),
    room,
    session,
  )
  const used = new Set(session.usedQuestionIds)
  const unusedCustom = pool.filter(
    (q) => q.topicId === 'custom' && !used.has(q.id),
  )
  if (unusedCustom.length > 0) {
    const picked = unusedCustom[0] as QuizQuestion
    session.usedQuestionIds.push(picked.id)
    return picked
  }
  const unused = pool.filter((q) => !used.has(q.id))
  if (unused.length === 0) return null

  // Pick a random topic first, preferring topics different from the previous round.
  const prevTopic = session.round?.topicId ?? ''
  const topicIds = [...new Set(unused.map((q) => q.topicId))]
  const freshTopics = topicIds.filter((id) => id !== prevTopic)
  const chosenTopic = pickRandom(
    freshTopics.length > 0 ? freshTopics : topicIds,
    rng,
  )
  const candidates = unused.filter((q) => q.topicId === chosenTopic)
  const picked = pickRandom(candidates, rng)
  session.usedQuestionIds.push(picked.id)
  return picked
}

function createRound(
  room: QuizRoomHost,
  question: QuizQuestion,
  questionIndex: number,
  totalQuestions: number,
  now: number,
): QuizRoundState {
  return {
    questionIndex,
    totalQuestions,
    topicId: question.topicId,
    topicName: topicNameOf(
      question.topicId,
      room.contentPack ?? 'hr',
      room.locale ?? 'hr',
      room.quizConfig.collectionTitle,
      room.quiz?.liveTopicNames,
    ),
    question,
    phase: 'topic_spin',
    phaseStartedAt: now,
    phaseEndsAt: now + TOPIC_SPIN_MS,
    submissions: {},
    stealOutcomes: [],
    closestEstimateGuestIds: [],
  }
}

function ensureSubmission(
  round: QuizRoundState,
  guestId: string,
): QuizSubmission {
  const existing = round.submissions[guestId]
  if (existing !== undefined) return existing
  const created: QuizSubmission = {
    guestId,
    submittedAt: 0,
    hintsBought: 0,
    eliminatedIndices: [],
    stealTargetId: null,
    correct: false,
    pointsDelta: 0,
    speedBonus: 0,
    streakBonus: 0,
  }
  round.submissions[guestId] = created
  return created
}

function cooldownRoundsLeft(
  session: QuizSessionState,
  guestId: string,
  questionIndex: number,
): number {
  const last = session.lastStealAtIndex[guestId]
  if (last === undefined) return 0
  const diff = questionIndex - last
  return Math.max(0, QUIZ_SCORING.stealCooldownRounds + 1 - diff)
}

function hasStealTargets(room: QuizRoomHost, guestId: string): boolean {
  const me = room.players.find((p) => p.id === guestId)
  if (me === undefined) return false
  return room.players.some(
    (other) =>
      other.id !== guestId &&
      (!room.quizConfig.teamMode || other.teamId !== me.teamId),
  )
}

function startAnsweringPhase(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): number {
  round.phase = 'answering'
  round.phaseStartedAt = now
  round.phaseEndsAt = now + room.quizConfig.answerSec * 1000
  return round.phaseEndsAt
}

/** Starts a new Kviz na Eks session from lobby or scoreboard. */
export function startQuizSession(
  room: QuizRoomHost,
  _onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
  liveExtra?: {
    questions: QuizQuestion[]
    topicNames: Record<string, string>
  },
): QuizOutcome {
  if (room.players.length < 1) return fail('need_players')
  const basePool = buildQuestionPool(
    room.quizConfig,
    room.contentPack ?? 'hr',
    room.locale ?? 'hr',
  )
  const useLive =
    liveExtra !== undefined &&
    liveExtra.questions.length > 0 &&
    canUseLiveQuizQuestions(room.quizConfig)
  const session: QuizSessionState = {
    usedQuestionIds: [],
    lastStealAtIndex: {},
    streaks: {},
    ...(useLive
      ? {
          liveQuestions: liveExtra.questions.slice(
            0,
            MAX_LIVE_QUIZ_SESSION_ITEMS,
          ),
          liveTopicNames: liveExtra.topicNames,
        }
      : {}),
    round: null,
  }
  const pool = mergeLiveQuizQuestions(basePool, room, session)
  if (pool.length === 0) return fail('invalid_action')

  for (let i = 0; i < room.players.length; i += 1) {
    const p = room.players[i] as QuizRoomPlayer
    p.points = QUIZ_SCORING.starterPoints
    p.matchesWon = 0
    p.roundsWon = 0
    p.guessesCorrect = 0
    if (!isQuizFlavorId(p.flavorId)) {
      p.flavorId = defaultFlavorForIndex(i)
    }
  }
  if (room.quizConfig.teamMode) {
    assignBalancedTeams(room.players)
  }

  const totalQuestions = Math.max(
    1,
    Math.min(room.quizConfig.questionCount, pool.length),
  )
  room.quiz = session
  const firstQ = drawNextQuestion(room, session, rng)
  if (firstQ === null) {
    room.quiz = null
    return fail('invalid_action')
  }

  session.round = createRound(room, firstQ, 0, totalQuestions, now)
  room.phase = 'playing'
  room.notice = null
  return { ok: true, nextAlarmAt: session.round.phaseEndsAt }
}

function allOnlineLocked(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
): boolean {
  const activePlayers = room.players.filter((p) => onlineIds.has(p.id))
  const roster = activePlayers.length > 0 ? activePlayers : room.players
  if (roster.length === 0) return false
  return roster.every((p) => {
    const sub = round.submissions[p.id]
    return sub !== undefined && sub.submittedAt > 0
  })
}

function evaluateRoundAnswers(
  room: QuizRoomHost,
  round: QuizRoundState,
  answeringStartedAt: number,
): void {
  const q = round.question
  const durationMs = Math.max(1000, room.quizConfig.answerSec * 1000)

  if (q.kind === 'estimate') {
    const entries: { guestId: string; diff: number }[] = []
    for (const p of room.players) {
      const sub = round.submissions[p.id]
      if (
        sub === undefined ||
        sub.skipped === true ||
        sub.submittedAt <= 0 ||
        typeof sub.estimateValue !== 'number'
      ) {
        continue
      }
      entries.push({
        guestId: p.id,
        diff: Math.abs(sub.estimateValue - q.answer),
      })
    }
    if (entries.length === 0) return
    const minDiff = Math.min(...entries.map((e) => e.diff))
    const tolerance = Math.max(
      Math.abs(q.answer) * 0.15,
      (q.max - q.min) * 0.08,
    )
    const closest: string[] = []
    for (const entry of entries) {
      const sub = round.submissions[entry.guestId]
      if (sub === undefined) continue
      if (entry.diff === minDiff) {
        closest.push(entry.guestId)
        sub.correct = true
        sub.pointsDelta = QUIZ_SCORING.estimateWinner
      } else if (entry.diff <= tolerance) {
        sub.correct = true
        sub.pointsDelta = QUIZ_SCORING.estimateClose
      } else {
        sub.correct = false
        sub.pointsDelta = 0
      }
    }
    round.closestEstimateGuestIds = closest
    return
  }

  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (sub === undefined || sub.skipped === true || sub.submittedAt <= 0) {
      continue
    }
    let isCorrect = false
    if (q.kind === 'type') {
      isCorrect =
        typeof sub.typedText === 'string' &&
        matchesTypedAnswer(sub.typedText, q.accepted)
    } else {
      isCorrect = sub.choiceIndex === q.correctIndex
    }
    sub.correct = isCorrect
    if (isCorrect) {
      const elapsed = Math.max(0, sub.submittedAt - answeringStartedAt)
      const ratio = Math.max(0, Math.min(1, 1 - elapsed / durationMs))
      sub.speedBonus = Math.round(QUIZ_SCORING.maxSpeedBonus * ratio)
      sub.pointsDelta = QUIZ_SCORING.baseCorrect + sub.speedBonus
    }
  }
}

function revealAutoAdvanceEndsAt(
  room: QuizRoomHost,
  questionId: string,
  now: number,
): number | null {
  const sec = room.quizConfig.autoAdvanceSec ?? 0
  if (sec <= 0) return null
  const baseMs = sec * 1000
  const voiceMs =
    room.quizConfig.voiceHost === true
      ? quizVoiceDurationMs(questionId, 'r')
      : 0
  const totalMs =
    voiceMs > 0 ? Math.max(baseMs, voiceMs + REVEAL_VOICE_PAD_MS) : baseMs
  return now + totalMs
}

function finalizeQuizRound(room: QuizRoomHost, now: number): number | null {
  const session = room.quiz
  const round = session?.round ?? null
  if (session === null || round === null || round.phase === 'reveal') {
    return round?.phaseEndsAt ?? null
  }

  const answeringStartedAt = round.phaseStartedAt
  round.phase = 'reveal'
  round.phaseStartedAt = now
  round.phaseEndsAt = revealAutoAdvanceEndsAt(room, round.question.id, now)

  evaluateRoundAnswers(room, round, answeringStartedAt)

  for (const player of room.players) {
    const sub = round.submissions[player.id]
    if (sub !== undefined && sub.skipped === true) {
      // Skip shield preserves streak and awards 0.
      continue
    }
    if (sub !== undefined && sub.correct) {
      const nextStreak = (session.streaks[player.id] ?? 0) + 1
      session.streaks[player.id] = nextStreak
      const streakBonus =
        nextStreak >= QUIZ_SCORING.streakThreshold
          ? QUIZ_SCORING.streakBonus
          : 0
      sub.streakBonus = streakBonus
      sub.pointsDelta += streakBonus
      player.points += sub.pointsDelta
      player.roundsWon += 1
    } else {
      session.streaks[player.id] = 0
    }
  }

  // Resolve Krađa wager steals after base points are credited.
  const outcomes: StealOutcome[] = []
  const notices: string[] = []
  for (const stealer of room.players) {
    const sub = round.submissions[stealer.id]
    if (sub === undefined || sub.stealTargetId === null) continue
    const target = room.players.find((p) => p.id === sub.stealTargetId)
    if (target === undefined) continue
    const targetSub = round.submissions[target.id]
    const targetWrong =
      targetSub === undefined ||
      (!targetSub.correct && targetSub.skipped !== true)
    if (sub.correct && targetWrong) {
      const taken = Math.min(target.points, QUIZ_SCORING.stealAmount)
      target.points -= taken
      stealer.points += taken
      sub.pointsDelta += taken
      if (targetSub !== undefined) targetSub.pointsDelta -= taken
      stealer.guessesCorrect += 1
      outcomes.push({
        stealerId: stealer.id,
        targetId: target.id,
        succeeded: true,
        amount: taken,
      })
      notices.push(
        room.locale === 'en'
          ? `Steal: ${stealer.name} takes ${taken} pts from ${target.name}`
          : `Krađa: ${stealer.name} uzima ${taken} bod. od ${target.name}`,
      )
    } else {
      outcomes.push({
        stealerId: stealer.id,
        targetId: target.id,
        succeeded: false,
        amount: 0,
      })
    }
  }
  round.stealOutcomes = outcomes
  if (notices.length > 0) {
    setNotice(room, notices[0] as string)
  }
  return round.phaseEndsAt
}

function advanceFromReveal(
  room: QuizRoomHost,
  now: number,
  rng: () => number,
): number | null {
  const session = room.quiz
  const round = session?.round ?? null
  if (session === null || round === null) return null
  const nextIndex = round.questionIndex + 1
  if (nextIndex >= round.totalQuestions) {
    room.phase = 'scoreboard'
    room.notice = null
    return null
  }
  const nextQ = drawNextQuestion(room, session, rng)
  if (nextQ === null) {
    room.phase = 'scoreboard'
    room.notice = null
    return null
  }
  session.round = createRound(room, nextQ, nextIndex, round.totalQuestions, now)
  room.notice = null
  return session.round.phaseEndsAt
}

function handleHostApproveAnswer(
  room: QuizRoomHost,
  round: QuizRoundState,
  guestId: string,
): QuizOutcome {
  const session = room.quiz
  if (session === null || round.phase !== 'reveal') {
    return fail('invalid_action')
  }
  if (round.question.kind !== 'type') return fail('invalid_action')
  const player = room.players.find((p) => p.id === guestId)
  const sub = round.submissions[guestId]
  if (
    player === undefined ||
    sub === undefined ||
    sub.correct ||
    sub.skipped === true ||
    typeof sub.typedText !== 'string' ||
    sub.typedText.trim() === ''
  ) {
    return fail('invalid_action')
  }

  sub.correct = true
  sub.hostApproved = true
  const nextStreak = (session.streaks[player.id] ?? 0) + 1
  session.streaks[player.id] = nextStreak
  const streakBonus =
    nextStreak >= QUIZ_SCORING.streakThreshold ? QUIZ_SCORING.streakBonus : 0
  const gain = QUIZ_SCORING.baseCorrect + streakBonus
  sub.streakBonus = streakBonus
  sub.pointsDelta += gain
  player.points += gain
  player.roundsWon += 1

  // Refund any Krađa steal that succeeded against this player.
  for (const outcome of round.stealOutcomes) {
    if (outcome.targetId === player.id && outcome.succeeded) {
      const stealer = room.players.find((p) => p.id === outcome.stealerId)
      const stealerSub = round.submissions[outcome.stealerId]
      const refund = outcome.amount
      if (stealer !== undefined) {
        stealer.points = Math.max(0, stealer.points - refund)
        stealer.guessesCorrect = Math.max(0, stealer.guessesCorrect - 1)
      }
      if (stealerSub !== undefined) stealerSub.pointsDelta -= refund
      player.points += refund
      sub.pointsDelta += refund
      outcome.succeeded = false
      outcome.amount = 0
    }
  }

  // Trigger this player's own Krađa if they had targeted someone who got it wrong.
  for (const outcome of round.stealOutcomes) {
    if (outcome.stealerId === player.id && !outcome.succeeded) {
      const target = room.players.find((p) => p.id === outcome.targetId)
      const targetSub = round.submissions[outcome.targetId]
      const targetWrong =
        targetSub === undefined ||
        (!targetSub.correct && targetSub.skipped !== true)
      if (target !== undefined && targetWrong) {
        const taken = Math.min(target.points, QUIZ_SCORING.stealAmount)
        target.points -= taken
        player.points += taken
        sub.pointsDelta += taken
        if (targetSub !== undefined) targetSub.pointsDelta -= taken
        player.guessesCorrect += 1
        outcome.succeeded = true
        outcome.amount = taken
      }
    }
  }

  setNotice(
    room,
    room.locale === 'en'
      ? `Host approved answer: ${player.name} (+${gain} pts)`
      : `Domaćin priznaje odgovor: ${player.name} (+${gain} bod.)`,
  )
  round.phaseEndsAt = null
  return { ok: true, nextAlarmAt: null }
}

/** Handles one live Quiz action from a phone or the TV remote. */
export function applyQuizAction(
  room: QuizRoomHost,
  actor: QuizActor,
  action: QuizAction,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): QuizOutcome {
  const session = room.quiz
  if (action.kind === 'continue_quiz') {
    if (!isHostLike(room, actor)) return fail('not_allowed')
    if (room.phase !== 'scoreboard' || session === null) {
      return fail('invalid_action')
    }
    const extra = clamp(action.extraQuestions ?? 5, 1, 10)
    let nextQ = drawNextQuestion(room, session, rng)
    if (nextQ === null) {
      session.usedQuestionIds = []
      nextQ = drawNextQuestion(room, session, rng)
    }
    if (nextQ === null) return fail('invalid_action')
    const prevDone = (session.round?.questionIndex ?? -1) + 1
    const nextTotal = prevDone + extra
    session.round = createRound(room, nextQ, prevDone, nextTotal, now)
    room.phase = 'playing'
    room.notice = null
    return { ok: true, nextAlarmAt: session.round.phaseEndsAt }
  }
  const round = session?.round ?? null
  if (room.phase !== 'playing' || session === null || round === null) {
    return fail('invalid_action')
  }

  switch (action.kind) {
    case 'start_answering': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      if (round.phase !== 'topic_spin' && round.phase !== 'reading') {
        return fail('invalid_action')
      }
      const endsAt = startAnsweringPhase(room, round, now)
      return { ok: true, nextAlarmAt: endsAt }
    }

    case 'submit_answer': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0) return fail('invalid_action')

      const q = round.question
      if (q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image') {
        const idx = action.choiceIndex
        if (
          typeof idx !== 'number' ||
          !Number.isInteger(idx) ||
          idx < 0 ||
          idx >= q.options.length ||
          sub.eliminatedIndices.indexOf(idx) !== -1
        ) {
          return fail('bad_message')
        }
        sub.choiceIndex = idx
      } else if (q.kind === 'estimate') {
        const val = action.estimateValue
        if (typeof val !== 'number' || !Number.isFinite(val)) {
          return fail('bad_message')
        }
        sub.estimateValue = Math.max(q.min, Math.min(q.max, Math.round(val)))
      } else {
        const typed = (action.typedText ?? '')
          .trim()
          .slice(0, QUIZ_LIMITS.maxAnswerLength)
        if (typed === '') return fail('bad_message')
        sub.typedText = typed
      }

      sub.submittedAt = now
      if (allOnlineLocked(room, round, onlineIds)) {
        const nextAlarmAt = finalizeQuizRound(room, now)
        return { ok: true, nextAlarmAt }
      }
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }

    case 'buy_hint1': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0 || sub.hintsBought >= 1) {
        return fail('invalid_action')
      }
      if (player.points < QUIZ_SHOP_COSTS.hint1) {
        return fail('insufficient_points')
      }
      player.points -= QUIZ_SHOP_COSTS.hint1
      sub.hintsBought = 1

      const q = round.question
      if (q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image') {
        const wrongIndices: number[] = []
        for (let i = 0; i < q.options.length; i += 1) {
          if (i !== q.correctIndex) wrongIndices.push(i)
        }
        const dropCount = q.options.length >= 4 ? 2 : 1
        const eliminated: number[] = []
        while (eliminated.length < dropCount && wrongIndices.length > 0) {
          const pickIdx = Math.floor(rng() * wrongIndices.length)
          const removed = wrongIndices.splice(pickIdx, 1)[0]
          if (removed !== undefined) eliminated.push(removed)
        }
        sub.eliminatedIndices = eliminated
      }
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }

    case 'buy_hint2': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0 || sub.hintsBought !== 1) {
        return fail('invalid_action')
      }
      if (player.points < QUIZ_SHOP_COSTS.hint2) {
        return fail('insufficient_points')
      }
      player.points -= QUIZ_SHOP_COSTS.hint2
      sub.hintsBought = 2
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }

    case 'skip_shield': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0) return fail('invalid_action')
      if (player.points < QUIZ_SHOP_COSTS.skipShield) {
        return fail('insufficient_points')
      }
      player.points -= QUIZ_SHOP_COSTS.skipShield
      sub.skipped = true
      sub.submittedAt = now
      if (allOnlineLocked(room, round, onlineIds)) {
        const nextAlarmAt = finalizeQuizRound(room, now)
        return { ok: true, nextAlarmAt }
      }
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }

    case 'set_steal': {
      if (
        actor.kind !== 'guest' ||
        round.phase !== 'answering' ||
        !room.quizConfig.stealEnabled
      ) {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      const target = room.players.find((p) => p.id === action.targetId)
      if (player === undefined) return fail('not_joined')
      if (target === undefined || target.id === player.id) {
        return fail('bad_message')
      }
      if (room.quizConfig.teamMode && target.teamId === player.teamId) {
        return fail('bad_message')
      }
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0 || sub.stealTargetId !== null) {
        return fail('invalid_action')
      }
      if (cooldownRoundsLeft(session, player.id, round.questionIndex) > 0) {
        return fail('invalid_action')
      }
      if (player.points < QUIZ_SHOP_COSTS.stealFee) {
        return fail('insufficient_points')
      }
      player.points -= QUIZ_SHOP_COSTS.stealFee
      sub.stealTargetId = target.id
      session.lastStealAtIndex[player.id] = round.questionIndex
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }

    case 'close_question': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      if (round.phase !== 'answering') return fail('invalid_action')
      const nextAlarmAt = finalizeQuizRound(room, now)
      return { ok: true, nextAlarmAt }
    }

    case 'approve_answer': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      return handleHostApproveAnswer(room, round, action.guestId)
    }

    case 'hold_reveal': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      if (round.phase !== 'reveal') return fail('invalid_action')
      round.phaseEndsAt = null
      return { ok: true, nextAlarmAt: null }
    }

    case 'next_question': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      if (round.phase !== 'reveal') return fail('invalid_action')
      const nextAlarmAt = advanceFromReveal(room, now, rng)
      return { ok: true, nextAlarmAt }
    }

    case 'finish_game': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      room.phase = 'scoreboard'
      room.notice = null
      return { ok: true, nextAlarmAt: null }
    }
  }
}

/** Advances timed Quiz phases (topic_spin -> reading/answering, answering -> reveal, reveal -> next). */
export function tickQuizTimer(
  room: QuizRoomHost,
  now: number,
  rng: () => number = Math.random,
): { changed: boolean; nextAlarmAt: number | null } {
  const round = room.quiz?.round ?? null
  if (
    room.phase !== 'playing' ||
    round === null ||
    round.phaseEndsAt === null
  ) {
    return { changed: false, nextAlarmAt: null }
  }
  if (now < round.phaseEndsAt) {
    return { changed: false, nextAlarmAt: round.phaseEndsAt }
  }
  if (round.phase === 'topic_spin') {
    if (room.quizConfig.waitForRead) {
      round.phase = 'reading'
      round.phaseStartedAt = now
      round.phaseEndsAt = null
      return { changed: true, nextAlarmAt: null }
    }
    const endsAt = startAnsweringPhase(room, round, now)
    return { changed: true, nextAlarmAt: endsAt }
  }
  if (round.phase === 'answering') {
    const nextAlarmAt = finalizeQuizRound(room, now)
    return { changed: true, nextAlarmAt }
  }
  if (round.phase === 'reveal') {
    const nextAlarmAt = advanceFromReveal(room, now, rng)
    return { changed: true, nextAlarmAt }
  }
  return { changed: false, nextAlarmAt: null }
}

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
  if (q.kind === 'image') {
    return q.options
  }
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

/** Projects internal Quiz state into a recipient-redacted PublicQuizView. */
export function toPublicQuizView(
  room: QuizRoomHost,
  recipientGuestId: string | null,
  onlineIds: ReadonlySet<string>,
): PublicQuizView | null {
  const session = room.quiz
  const round = session?.round ?? null
  if (session === null || round === null) return null

  const q = round.question
  const isReveal = round.phase === 'reveal'
  const options = normalizeOptions(q)

  const publicQuestion: PublicQuizQuestion = {
    id: q.id,
    topicId: q.topicId,
    kind: q.kind,
    prompt: q.prompt,
    options,
    unit: q.kind === 'estimate' ? q.unit : undefined,
    min: q.kind === 'estimate' ? q.min : undefined,
    max: q.kind === 'estimate' ? q.max : undefined,
    visualId: q.kind === 'image' ? q.visualId : undefined,
    imageUrl: q.kind === 'image' ? q.imageUrl : undefined,
    correctIndex:
      isReveal &&
      (q.kind === 'choice' || q.kind === 'two_lies' || q.kind === 'image')
        ? q.correctIndex
        : undefined,
    correctAnswerDisplay: isReveal ? correctAnswerDisplayOf(q) : undefined,
    explanation: isReveal ? q.explanation : undefined,
  }

  const activeRoster = room.players.filter((p) => onlineIds.has(p.id))
  const totalPlayersCount =
    activeRoster.length > 0 ? activeRoster.length : room.players.length
  let answeredCount = 0
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (sub !== undefined && sub.submittedAt > 0) answeredCount += 1
  }

  let optionCounts: number[] = []
  let answerRows: PublicQuizAnswerRow[] = []
  if (isReveal) {
    if (options !== undefined) {
      optionCounts = options.map(() => 0)
      for (const p of room.players) {
        const sub = round.submissions[p.id]
        if (
          sub !== undefined &&
          sub.skipped !== true &&
          typeof sub.choiceIndex === 'number' &&
          sub.choiceIndex >= 0 &&
          sub.choiceIndex < optionCounts.length
        ) {
          optionCounts[sub.choiceIndex] =
            (optionCounts[sub.choiceIndex] ?? 0) + 1
        }
      }
    }
    answerRows = room.players
      .filter((p) => {
        const sub = round.submissions[p.id]
        return sub !== undefined && sub.submittedAt > 0
      })
      .map((p) => {
        const sub = round.submissions[p.id] as QuizSubmission
        return {
          guestId: p.id,
          displayValue: formatSubmissionDisplay(q, sub),
          correct: sub.correct,
          skipped: sub.skipped === true,
          hostApproved: sub.hostApproved === true,
          pointsDelta: sub.pointsDelta,
        }
      })
  }

  let myQuiz: PrivateQuizPlayerView | null = null
  if (recipientGuestId !== null) {
    const me = room.players.find((p) => p.id === recipientGuestId)
    if (me !== undefined) {
      const sub = round.submissions[me.id]
      const locked = sub !== undefined && sub.submittedAt > 0
      const hintsBought: 0 | 1 | 2 = sub?.hintsBought ?? 0
      const hintsUnlocked =
        hintsBought >= 2
          ? [q.hints[0], q.hints[1]]
          : hintsBought === 1
            ? [q.hints[0]]
            : []
      const cooldownLeft = cooldownRoundsLeft(
        session,
        me.id,
        round.questionIndex,
      )
      const isAnswering = round.phase === 'answering'
      myQuiz = {
        locked,
        skipped: sub?.skipped === true,
        choiceIndex: sub?.choiceIndex ?? null,
        estimateValue: sub?.estimateValue ?? null,
        typedText: sub?.typedText ?? '',
        hintsUnlocked,
        hintsBought,
        eliminatedIndices: sub?.eliminatedIndices ?? [],
        letterMask:
          hintsBought >= 2 && q.kind === 'type'
            ? buildLetterMask(q.displayAnswer)
            : null,
        stealTargetId: sub?.stealTargetId ?? null,
        canBuyHint1:
          isAnswering &&
          !locked &&
          hintsBought === 0 &&
          me.points >= QUIZ_SHOP_COSTS.hint1,
        canBuyHint2:
          isAnswering &&
          !locked &&
          hintsBought === 1 &&
          me.points >= QUIZ_SHOP_COSTS.hint2,
        canSkipShield:
          isAnswering && !locked && me.points >= QUIZ_SHOP_COSTS.skipShield,
        canSteal:
          isAnswering &&
          !locked &&
          room.quizConfig.stealEnabled &&
          (sub?.stealTargetId ?? null) === null &&
          cooldownLeft === 0 &&
          me.points >= QUIZ_SHOP_COSTS.stealFee &&
          hasStealTargets(room, me.id),
        stealCooldownLeft: cooldownLeft,
        myStreak: session.streaks[me.id] ?? 0,
        myCorrect: isReveal ? (sub?.correct ?? false) : null,
        myPointsDelta: isReveal ? (sub?.pointsDelta ?? 0) : null,
      }
    }
  }

  return {
    questionIndex: round.questionIndex,
    totalQuestions: round.totalQuestions,
    topicName: round.topicName,
    phase: round.phase,
    phaseEndsAt: round.phaseEndsAt,
    phaseDurationMs:
      round.phaseEndsAt !== null
        ? Math.max(1000, round.phaseEndsAt - round.phaseStartedAt)
        : null,
    question: publicQuestion,
    answeredCount,
    totalPlayersCount,
    optionCounts,
    answerRows,
    stealOutcomes: isReveal ? round.stealOutcomes : [],
    closestEstimateGuestIds: isReveal ? round.closestEstimateGuestIds : [],
    teamStandings: computeTeamStandings(room),
    myQuiz,
  }
}
