// ============================================================
// Kviz na Eks (Pub Quiz) engine — pure state machine, scoring, hints, Krađa
// ============================================================
//
// Zero DOM or Durable Object dependencies so all 5 party formats, progressive
// hints, Croatian fuzzy matching, host overrides, Krađa wager steals, team
// standings, and strict pre-reveal answer redaction test cleanly in Vitest.

import type { GamesLocale } from '../../src/i18n'
import type { GamesErrorCode, QuizAction } from '../../src/protocol'
import { quizDeckForPack } from './content-packs'
import { ALL_FLAVOR_IDS, isQuizFlavorId } from './flavors'
import { matchesTypedAnswer } from './fuzzy-match'
import type { CustomQuizQuestionInput } from './quiz-custom'
import { addCustomQuizQuestion, clearCustomQuizCollection, customToQuestion, loadCustomQuizCollection, QUIZ_LIMITS, removeCustomQuizQuestion, } from './quiz-custom'
import { activeSpavalicaAlarmEndsAt, allStakeCommitted, applyPlayerStreak, applyTacticalRoundEffects, computeSpeedBonus, computeTacticalStage, hasActiveBluffHold, hasSleepingPlayers, latestBluffEndsAt, maybeApplyAntiStallClamp, maybeWakeSpavalicaOnLocks, nextAnsweringAlarmAt, prepareSpavalicaSleepers, resolveMuljatorCopies, resolveStealsCapped, settleBluffs, spavalicaAlarmDurationMs, speedWindowMsFor, stakeWindowMs, TACTICAL_CONSTANTS, wakeSpavalicaSleepers, } from './quiz-tactical'
import { grantOvertimeCharges, handleCallBluffAction, handleCommitStakeAction, handleCommitWagerAction, handleCopyRivalAction, handlePostAnswerLock, handleToggleLateDuploAction, initLateJoinerTacticalCharges, initSessionTacticalCharges, } from './quiz-tactical-actions'
import { buildFinalRevealOrder, floorScoresAndPickHeadline, } from './quiz-tactical-view'
import { computeTeamStandings, toPublicQuizView } from './quiz-view'
import { isQuizPresetId } from './topics'
import type { QuizAutoAdvanceSec, QuizChaosMultiplier, QuizConfig, QuizFlavorId, QuizPhase, QuizPresetId, QuizPreSettleSnapshot, QuizQuestion, QuizRoundState, QuizSessionState, QuizSubmission, QuizTeamId, } from './types'
import { QUIZ_SCORING, QUIZ_SHOP_COSTS, QUIZ_TEAMS } from './types'
import { hasQuizVoice, quizVoiceDurationMs } from './voice-demo'

export type { CustomQuizQuestionInput }
export {
  addCustomQuizQuestion,
  clearCustomQuizCollection,
  computeTeamStandings,
  initLateJoinerTacticalCharges,
  loadCustomQuizCollection,
  QUIZ_LIMITS,
  removeCustomQuizQuestion,
  toPublicQuizView,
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
    tacticalMode: pickBool(patch.tacticalMode, current.tacticalMode === true),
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
  const tacticalStage = computeTacticalStage(
    room.quizConfig,
    questionIndex,
    totalQuestions,
  )
  const isFinalQuestion = tacticalStage === 'final'
  if (isFinalQuestion && room.quiz !== null) {
    const pre: Record<string, number> = {}
    for (const p of room.players) pre[p.id] = p.points
    room.quiz.preFinalPoints = pre
  }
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
    commit: 'normal',
    stakeCommitted: false,
    duploStake: 0,
    wagerAmount: 0,
    copyTargetId: null,
    correct: false,
    pointsDelta: 0,
    speedBonus: 0,
    streakBonus: 0,
    abilityBonus: 0,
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

function startAnsweringPhase(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): number | null {
  if (round.phase === 'reading') {
    round.readAloud = true
  }
  round.phase = 'answering'
  round.phaseStartedAt = now
  round.answeringStartedAt = now
  round.phaseEndsAt = now + room.quizConfig.answerSec * 1000
  prepareSpavalicaSleepers(room, round, onlineIds, now)
  return nextAnsweringAlarmAt(room, round, now)
}

function enterQuestionFromStake(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): number | null {
  if (room.quizConfig.waitForRead) {
    round.phase = 'reading'
    round.phaseStartedAt = now
    round.phaseEndsAt = null
    round.readAloud = true
    return null
  }
  return startAnsweringPhase(room, round, onlineIds, now)
}

function enterPostTopicSpin(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): number | null {
  const stage = round.tacticalStage ?? 'plain'
  if (
    room.quizConfig.tacticalMode &&
    (stage === 'duplo_only' || stage === 'full')
  ) {
    round.phase = 'stake_select'
    round.phaseStartedAt = now
    round.phaseEndsAt = now + stakeWindowMs(room.quizConfig)
    return round.phaseEndsAt
  }
  if (room.quizConfig.tacticalMode && stage === 'final') {
    round.phase = 'final_wager'
    round.phaseStartedAt = now
    round.phaseEndsAt = now + TACTICAL_CONSTANTS.finalWagerMs
    return round.phaseEndsAt
  }
  return enterQuestionFromStake(room, round, onlineIds, now)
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
  initSessionTacticalCharges(room, session, totalQuestions)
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
  resolveMuljatorCopies(room, round)
  const q = round.question
  const tactical = room.quizConfig.tacticalMode === true
  const speedWinMs = speedWindowMsFor(room.quizConfig, round.readAloud === true)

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
    const originalCount = entries.filter(
      (e) => !round.submissions[e.guestId]?.copyTargetId,
    ).length
    const soloOutside = originalCount <= 1 && minDiff > tolerance
    const closest: string[] = []
    for (const entry of entries) {
      const sub = round.submissions[entry.guestId]
      if (sub === undefined) continue
      if (!soloOutside && entry.diff === minDiff) {
        closest.push(entry.guestId)
        sub.correct = true
        sub.pointsDelta = QUIZ_SCORING.estimateWinner
      } else if (!soloOutside && entry.diff <= tolerance) {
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
    const autoCorrect =
      q.kind === 'type'
        ? typeof sub.typedText === 'string' &&
          matchesTypedAnswer(sub.typedText, q.accepted)
        : sub.choiceIndex === q.correctIndex
    const isCorrect = autoCorrect || sub.hostApproved === true
    sub.correct = isCorrect
    if (isCorrect) {
      sub.speedBonus = autoCorrect
        ? computeSpeedBonus(p, sub, answeringStartedAt, speedWinMs, tactical)
        : 0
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

function capturePreSettleSnapshot(
  room: QuizRoomHost,
  session: QuizSessionState,
  answeringStartedAt: number,
  onlineIds: ReadonlySet<string>,
): QuizPreSettleSnapshot {
  const players: QuizPreSettleSnapshot['players'] = {}
  for (const p of room.players) {
    players[p.id] = {
      points: p.points,
      roundsWon: p.roundsWon,
      guessesCorrect: p.guessesCorrect,
    }
  }
  return {
    answeringStartedAt,
    onlineIds: [...onlineIds],
    players,
    streaks: { ...session.streaks },
    lastStealAtIndex: { ...session.lastStealAtIndex },
  }
}

function restorePreSettleSnapshot(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  snap: QuizPreSettleSnapshot,
): void {
  for (const p of room.players) {
    const saved = snap.players[p.id]
    if (saved === undefined) continue
    p.points = saved.points
    p.roundsWon = saved.roundsWon
    p.guessesCorrect = saved.guessesCorrect
  }
  session.streaks = { ...snap.streaks }
  session.lastStealAtIndex = { ...snap.lastStealAtIndex }
  for (const sub of Object.values(round.submissions)) {
    sub.correct = false
    sub.pointsDelta = 0
    sub.speedBonus = 0
    sub.streakBonus = 0
    sub.abilityBonus = 0
    sub.abilityTag = undefined
  }
  round.closestEstimateGuestIds = []
  round.stealOutcomes = []
  round.bluffOutcomes = []
  round.chaosRolls = []
  round.revealHeadline = null
}

function settleQuizRound(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  answeringStartedAt: number,
  onlineIds: ReadonlySet<string>,
  rng: () => number,
  reuseChaos?: ReadonlyMap<string, QuizChaosMultiplier>,
): string[] {
  evaluateRoundAnswers(room, round, answeringStartedAt)
  const tactical = room.quizConfig.tacticalMode === true
  for (const player of room.players) {
    applyPlayerStreak(player, round.submissions[player.id], session, tactical)
  }
  applyTacticalRoundEffects(room, round, onlineIds, rng, reuseChaos)
  settleBluffs(room, round, onlineIds, ensureSubmission)
  const { outcomes, notices } = resolveStealsCapped(room, round, session)
  round.stealOutcomes = outcomes
  floorScoresAndPickHeadline(room, round)
  if (round.isFinalQuestion === true) {
    round.finalRevealOrder = buildFinalRevealOrder(room, session)
  }
  return notices
}

function finalizeQuizRound(
  room: QuizRoomHost,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): number | null {
  const session = room.quiz
  const round = session?.round ?? null
  if (session === null || round === null || round.phase === 'reveal') {
    return round?.phaseEndsAt ?? null
  }

  const answeringStartedAt =
    round.answeringStartedAt !== undefined && round.answeringStartedAt > 0
      ? round.answeringStartedAt
      : round.phaseStartedAt
  round.preSettleSnapshot = capturePreSettleSnapshot(
    room,
    session,
    answeringStartedAt,
    onlineIds,
  )
  round.phase = 'reveal'
  round.phaseStartedAt = now
  round.phaseEndsAt = revealAutoAdvanceEndsAt(room, round.question.id, now)

  const notices = settleQuizRound(
    room,
    session,
    round,
    answeringStartedAt,
    onlineIds,
    rng,
  )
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
  round.preSettleSnapshot = undefined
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
  rng: () => number,
): QuizOutcome {
  const session = room.quiz
  if (session === null || round.phase !== 'reveal') {
    return fail('invalid_action')
  }
  if (round.question.kind !== 'type') return fail('invalid_action')
  const player = room.players.find((p) => p.id === guestId)
  const sub = round.submissions[guestId]
  const snap = round.preSettleSnapshot
  if (
    player === undefined ||
    sub === undefined ||
    snap === undefined ||
    sub.correct ||
    sub.skipped === true ||
    typeof sub.typedText !== 'string' ||
    sub.typedText.trim() === ''
  ) {
    return fail('invalid_action')
  }

  const prevPts = player.points
  const reuseChaos = new Map(
    (round.chaosRolls ?? []).map((r) => [r.guestId, r.multiplier]),
  )
  restorePreSettleSnapshot(room, session, round, snap)
  sub.hostApproved = true
  settleQuizRound(
    room,
    session,
    round,
    snap.answeringStartedAt,
    new Set(snap.onlineIds),
    rng,
    reuseChaos,
  )

  const delta = player.points - prevPts
  const deltaStr = delta >= 0 ? `+${delta}` : String(delta)
  setNotice(
    room,
    room.locale === 'en'
      ? `Host approved answer: ${player.name} (${deltaStr} pts)`
      : `Domaćin priznaje odgovor: ${player.name} (${deltaStr} bod.)`,
  )
  round.phaseEndsAt = null
  return { ok: true, nextAlarmAt: null }
}

function handleStartAnsweringAction(
  room: QuizRoomHost,
  round: QuizRoundState,
  actor: QuizActor,
  fromPhase: QuizPhase | undefined,
  onlineIds: ReadonlySet<string>,
  now: number,
): QuizOutcome {
  if (!isHostLike(room, actor)) return fail('not_allowed')
  if (fromPhase !== undefined && round.phase !== fromPhase) {
    return fail('invalid_action')
  }
  if (round.phase === 'topic_spin') {
    return {
      ok: true,
      nextAlarmAt: enterPostTopicSpin(room, round, onlineIds, now),
    }
  }
  if (round.phase === 'stake_select' || round.phase === 'final_wager') {
    if (now - round.phaseStartedAt < TACTICAL_CONSTANTS.stakeAdvanceGuardMs) {
      return fail('invalid_action')
    }
    return {
      ok: true,
      nextAlarmAt: enterQuestionFromStake(room, round, onlineIds, now),
    }
  }
  if (round.phase === 'reading') {
    return {
      ok: true,
      nextAlarmAt: startAnsweringPhase(room, round, onlineIds, now),
    }
  }
  return fail('invalid_action')
}

function handleCloseQuestionAction(
  room: QuizRoomHost,
  round: QuizRoundState,
  actor: QuizActor,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number,
): QuizOutcome {
  if (!isHostLike(room, actor)) return fail('not_allowed')
  if (round.phase !== 'answering') return fail('invalid_action')
  if (hasSleepingPlayers(room, round)) {
    wakeSpavalicaSleepers(room, round, now, false)
    return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
  }
  const bluffEnd = hasActiveBluffHold(round, now)
    ? (latestBluffEndsAt(round) ?? 0)
    : 0
  const alarmEnd = activeSpavalicaAlarmEndsAt(room, round, now) ?? 0
  const holdUntil = Math.max(bluffEnd, alarmEnd)
  if (holdUntil > now) {
    round.phaseEndsAt = holdUntil
    return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
  }
  return { ok: true, nextAlarmAt: finalizeQuizRound(room, onlineIds, now, rng) }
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
    grantOvertimeCharges(room, session, extra)
    session.round = createRound(room, nextQ, prevDone, nextTotal, now)
    room.phase = 'playing'
    room.notice = null
    return { ok: true, nextAlarmAt: session.round.phaseEndsAt }
  }
  const round = session?.round ?? null
  if (room.phase !== 'playing' || session === null || round === null) {
    return fail('invalid_action')
  }

  const tacticalDeps = {
    ensureSubmission,
    enterQuestionFromStake,
    allOnlineLocked,
    finalizeQuizRound,
  }
  const tactical = room.quizConfig.tacticalMode === true

  switch (action.kind) {
    case 'commit_stake':
      return handleCommitStakeAction(
        room,
        session,
        round,
        actor,
        action.choice,
        onlineIds,
        now,
        tacticalDeps,
      )

    case 'commit_wager':
      return handleCommitWagerAction(
        room,
        session,
        round,
        actor,
        action.tier,
        onlineIds,
        now,
        tacticalDeps,
      )

    case 'toggle_late_duplo':
      return handleToggleLateDuploAction(
        room,
        session,
        round,
        actor,
        now,
        tacticalDeps,
      )

    case 'copy_rival':
      return handleCopyRivalAction(
        room,
        round,
        actor,
        action.targetId,
        onlineIds,
        now,
        rng,
        tacticalDeps,
      )

    case 'call_bluff':
      return handleCallBluffAction(room, round, actor, action.blufferId, now)

    case 'start_answering':
      return handleStartAnsweringAction(
        room,
        round,
        actor,
        action.fromPhase,
        onlineIds,
        now,
      )

    case 'submit_answer': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      if (sub.submittedAt > 0 || sub.sleeping === true) {
        return fail('invalid_action')
      }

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
          .slice(0, QUIZ_LIMITS.maxTypedAnswerLength)
        if (typed === '') return fail('bad_message')
        sub.typedText = typed
      }

      sub.submittedAt = now
      if (
        tactical &&
        player.flavorId === 'kremasti-spavalica' &&
        sub.commit === 'moc' &&
        round.spavalicaAlarmAt != null
      ) {
        sub.wokeInAlarm = true
      }
      return handlePostAnswerLock(
        room,
        round,
        player,
        sub,
        onlineIds,
        now,
        rng,
        tacticalDeps,
      )
    }

    case 'buy_hint1': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      const commit = sub.commit ?? 'normal'
      if (
        sub.submittedAt > 0 ||
        sub.sleeping === true ||
        sub.hintsBought >= 1 ||
        (tactical && player.flavorId === 'gorki-genijalac') ||
        (tactical && commit !== 'normal' && commit !== 'shop')
      ) {
        return fail('invalid_action')
      }
      const freeLeft = tactical
        ? (session.freeHintCharges?.[player.id] ?? 0)
        : 0
      const cost = freeLeft > 0 ? 0 : QUIZ_SHOP_COSTS.hint1
      if (player.points < cost) return fail('insufficient_points')
      if (freeLeft > 0 && session.freeHintCharges !== undefined) {
        session.freeHintCharges[player.id] = freeLeft - 1
      } else {
        player.points -= cost
      }
      sub.commit = 'shop'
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
      return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
    }

    case 'buy_hint2': {
      if (actor.kind !== 'guest' || round.phase !== 'answering') {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined) return fail('not_joined')
      const sub = ensureSubmission(round, player.id)
      const commit = sub.commit ?? 'normal'
      if (
        sub.submittedAt > 0 ||
        sub.sleeping === true ||
        sub.hintsBought !== 1 ||
        (tactical && player.flavorId === 'gorki-genijalac') ||
        (tactical && commit !== 'normal' && commit !== 'shop')
      ) {
        return fail('invalid_action')
      }
      const freeLeft = tactical
        ? (session.freeHintCharges?.[player.id] ?? 0)
        : 0
      const cost = freeLeft > 0 ? 0 : QUIZ_SHOP_COSTS.hint2
      if (player.points < cost) return fail('insufficient_points')
      if (freeLeft > 0 && session.freeHintCharges !== undefined) {
        session.freeHintCharges[player.id] = freeLeft - 1
      } else {
        player.points -= cost
      }
      sub.commit = 'shop'
      sub.hintsBought = 2
      return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
    }

    case 'skip_shield': {
      if (tactical || actor.kind !== 'guest' || round.phase !== 'answering') {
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
      maybeApplyAntiStallClamp(room, round, onlineIds, now)
      if (allOnlineLocked(room, round, onlineIds)) {
        const nextAlarmAt = finalizeQuizRound(room, onlineIds, now, rng)
        return { ok: true, nextAlarmAt }
      }
      return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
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
      const commit = sub.commit ?? 'normal'
      const finalBlocked =
        round.isFinalQuestion === true &&
        !(tactical && player.flavorId === 'papreni-osvetnik')
      if (
        sub.submittedAt > 0 ||
        sub.sleeping === true ||
        sub.stealTargetId !== null ||
        finalBlocked ||
        (tactical && commit !== 'normal' && commit !== 'shop')
      ) {
        return fail('invalid_action')
      }
      if (cooldownRoundsLeft(session, player.id, round.questionIndex) > 0) {
        return fail('invalid_action')
      }
      const fee =
        tactical && player.flavorId === 'papreni-osvetnik'
          ? 0
          : QUIZ_SHOP_COSTS.stealFee
      if (player.points < fee) {
        return fail('insufficient_points')
      }
      player.points -= fee
      sub.commit = 'shop'
      sub.stealTargetId = target.id
      sub.stealFeePaid = fee
      session.lastStealAtIndex[player.id] = round.questionIndex
      return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
    }

    case 'close_question':
      return handleCloseQuestionAction(room, round, actor, onlineIds, now, rng)

    case 'approve_answer': {
      if (!isHostLike(room, actor)) return fail('not_allowed')
      return handleHostApproveAnswer(room, round, action.guestId, rng)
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

/** Returns the next Durable Object alarm timestamp for an active Quiz round. */
export function nextQuizAlarmAt(
  room: QuizRoomHost,
  now: number,
): number | null {
  const round = room.quiz?.round ?? null
  if (room.phase !== 'playing' || round === null) return null
  return nextAnsweringAlarmAt(room, round, now)
}

function markExpiredBluffs(round: QuizRoundState, now: number): boolean {
  let expired = false
  for (const b of round.bluffs ?? []) {
    if (b.expiredBroadcasted !== true && now >= b.endsAt) {
      b.expiredBroadcasted = true
      expired = true
    }
  }
  return expired
}

function maybeTickSpavalicaWake(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): { changed: boolean; nextAlarmAt: number | null } | null {
  if (
    round.phase !== 'answering' ||
    round.phaseEndsAt === null ||
    !hasSleepingPlayers(room, round)
  ) {
    return null
  }
  const alarmMs = spavalicaAlarmDurationMs(room.quizConfig, false)
  const wakeAt = round.phaseEndsAt - alarmMs
  if (now < wakeAt) return null
  wakeSpavalicaSleepers(room, round, now, false)
  markExpiredBluffs(round, now)
  return { changed: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
}

/** Re-evaluates Spavalica wake, anti-stall clamp & reconnect grace when a player disconnects. */
export function onQuizPresenceChange(
  room: QuizRoomHost,
  onlineIds: ReadonlySet<string>,
  now: number,
): { changed: boolean; nextAlarmAt: number | null } {
  const round = room.quiz?.round ?? null
  if (room.phase !== 'playing' || round === null || onlineIds.size === 0) {
    return { changed: false, nextAlarmAt: null }
  }
  if (round.phase === 'stake_select' || round.phase === 'final_wager') {
    const capAt = now + TACTICAL_CONSTANTS.disconnectGraceMs
    if (
      round.phaseEndsAt !== null &&
      round.phaseEndsAt > capAt &&
      allStakeCommitted(room, round, onlineIds)
    ) {
      round.phaseEndsAt = capAt
      return { changed: true, nextAlarmAt: round.phaseEndsAt }
    }
    return { changed: false, nextAlarmAt: null }
  }
  if (round.phase !== 'answering') return { changed: false, nextAlarmAt: null }
  const woke = maybeWakeSpavalicaOnLocks(room, round, onlineIds, now)
  const prevEnd = round.phaseEndsAt
  maybeApplyAntiStallClamp(room, round, onlineIds, now)
  let changed = woke || round.phaseEndsAt !== prevEnd
  if (
    round.phaseEndsAt !== null &&
    !hasSleepingPlayers(room, round) &&
    allOnlineLocked(room, round, onlineIds)
  ) {
    const minEnd = Math.max(
      now + TACTICAL_CONSTANTS.disconnectGraceMs,
      latestBluffEndsAt(round) ?? 0,
      activeSpavalicaAlarmEndsAt(room, round, now) ?? 0,
    )
    if (round.phaseEndsAt > minEnd) {
      round.phaseEndsAt = minEnd
      changed = true
    }
  }
  return changed
    ? { changed: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
    : { changed: false, nextAlarmAt: null }
}

/** Advances timed Quiz phases (topic_spin -> stake/wager -> reading/answering -> reveal -> next). */
export function tickQuizTimer(
  room: QuizRoomHost,
  onlineIds: ReadonlySet<string>,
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
  const wakeRes = maybeTickSpavalicaWake(room, round, now)
  if (wakeRes !== null) return wakeRes
  if (now < round.phaseEndsAt) {
    const expiredBluff =
      round.phase === 'answering' && markExpiredBluffs(round, now)
    return {
      changed: expiredBluff,
      nextAlarmAt: nextAnsweringAlarmAt(room, round, now),
    }
  }
  if (round.phase === 'topic_spin') {
    return {
      changed: true,
      nextAlarmAt: enterPostTopicSpin(room, round, onlineIds, now),
    }
  }
  if (round.phase === 'stake_select' || round.phase === 'final_wager') {
    return {
      changed: true,
      nextAlarmAt: enterQuestionFromStake(room, round, onlineIds, now),
    }
  }
  if (round.phase === 'answering') {
    return {
      changed: true,
      nextAlarmAt: finalizeQuizRound(room, onlineIds, now, rng),
    }
  }
  if (round.phase === 'reveal') {
    return { changed: true, nextAlarmAt: advanceFromReveal(room, now, rng) }
  }
  return { changed: false, nextAlarmAt: null }
}
