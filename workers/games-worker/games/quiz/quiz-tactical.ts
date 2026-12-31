// ============================================================
// Kviz na Eks Tactical Mode engine — pure rules, scoring & abilities
// ============================================================

import type { QuizRoomHost, QuizRoomPlayer } from './quiz-core'
import type { QuizBluffOutcome, QuizBluffState, QuizChaosMultiplier, QuizChaosRoll, QuizConfig, QuizFlavorId, QuizRoundState, QuizSessionState, QuizSubmission, QuizTacticalStage, QuizWagerTier, StealOutcome, } from './types'
import { QUIZ_SCORING, QUIZ_SHOP_COSTS } from './types'

export const TACTICAL_CONSTANTS = {
  stakeSelectMs: 6_000,
  stakeSelectLongMs: 15_000,
  finalWagerMs: 12_000,
  stakeAdvanceGuardMs: 1_500,
  disconnectGraceMs: 5_000,
  speedCapSec: 30,
  speedCapReadSec: 10,
  antiStallThreshold: 0.75,
  antiStallClampMs: 30_000,
  duploMaxStake: 100,
  feferonMaxSpeed: 80,
  feferonWindowRatio: 0.75,
  gorkiStreakThreshold: 2,
  gorkiStreakBonus: 40,
  spricerWrongBonus: 20,
  hypeBonus: 80,
  skeptikBonus: 150,
  spavalicaBonus: 80,
  spavalicaAlarmMs: 5_000,
  spavalicaLongAlarmMs: 10_000,
  bluffHoldMs: 5_000,
  bluffCallStake: 20,
  bluffSuccessBonus: 100,
  bluffTrapCap: 100,
} as const

export function scaledChargesForQuestions(totalQuestions: number): number {
  return Math.max(2, Math.round(totalQuestions / 5))
}

export function computeTacticalStage(
  config: QuizConfig,
  questionIndex: number,
  totalQuestions: number,
): QuizTacticalStage {
  if (!config.tacticalMode) return 'plain'
  if (totalQuestions < 4) return 'full'
  if (questionIndex === 0) return 'plain'
  if (questionIndex === 1) return 'duplo_only'
  if (questionIndex === totalQuestions - 1) return 'final'
  return 'full'
}

export function stakeWindowMs(config: QuizConfig): number {
  return config.answerSec >= 120
    ? TACTICAL_CONSTANTS.stakeSelectLongMs
    : TACTICAL_CONSTANTS.stakeSelectMs
}

export function spavalicaAlarmDurationMs(
  config: QuizConfig,
  allAsleep: boolean,
): number {
  return allAsleep || config.answerSec >= 120
    ? TACTICAL_CONSTANTS.spavalicaLongAlarmMs
    : TACTICAL_CONSTANTS.spavalicaAlarmMs
}

export function rivalsOf(
  room: QuizRoomHost,
  guestId: string,
): QuizRoomPlayer[] {
  const me = room.players.find((p) => p.id === guestId)
  if (me === undefined) return []
  return room.players.filter(
    (other) =>
      other.id !== guestId &&
      (!room.quizConfig.teamMode || other.teamId !== me.teamId),
  )
}

export function activeRivalsOf(
  room: QuizRoomHost,
  round: QuizRoundState,
  guestId: string,
  onlineIds: ReadonlySet<string>,
  extraActiveIds?: ReadonlySet<string>,
): QuizRoomPlayer[] {
  const all = rivalsOf(room, guestId)
  if (onlineIds.size === 0) return all
  return all.filter(
    (other) =>
      onlineIds.has(other.id) ||
      (round.submissions[other.id]?.submittedAt ?? 0) > 0 ||
      extraActiveIds?.has(other.id) === true,
  )
}

export function wagerAmountsFor(points: number): {
  zero: number
  half: number
  all: number
} {
  const safe = Math.max(0, Math.round(points))
  return { zero: 0, half: Math.floor(safe / 2), all: safe }
}

export function computeWagerAmount(
  points: number,
  tier: QuizWagerTier,
): number {
  return wagerAmountsFor(points)[tier]
}

export function stealFeeFor(
  flavorId: QuizFlavorId,
  tacticalMode: boolean,
): number {
  return tacticalMode && flavorId === 'papreni-osvetnik'
    ? 0
    : QUIZ_SHOP_COSTS.stealFee
}

export function speedWindowMsFor(
  config: QuizConfig,
  readAloud: boolean,
): number {
  const cap = readAloud
    ? TACTICAL_CONSTANTS.speedCapReadSec
    : TACTICAL_CONSTANTS.speedCapSec
  return Math.max(1000, Math.min(config.answerSec, cap) * 1000)
}

export function computeSpeedBonus(
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  answeringStartedAt: number,
  speedWinMs: number,
  tacticalMode: boolean,
): number {
  if (sub.copyTargetId !== null && sub.copyTargetId !== undefined) return 0
  if (sub.wokeInAlarm === true) return 0
  const elapsed = Math.max(0, sub.submittedAt - answeringStartedAt)
  if (tacticalMode && player.flavorId === 'ljuti-feferon') {
    const fastWin = Math.max(
      500,
      Math.round(speedWinMs * TACTICAL_CONSTANTS.feferonWindowRatio),
    )
    const ratio = Math.max(0, Math.min(1, 1 - elapsed / fastWin))
    return Math.round(TACTICAL_CONSTANTS.feferonMaxSpeed * ratio)
  }
  const ratio = Math.max(0, Math.min(1, 1 - elapsed / speedWinMs))
  return Math.round(QUIZ_SCORING.maxSpeedBonus * ratio)
}

export function activeRosterOf(
  room: QuizRoomHost,
  onlineIds: ReadonlySet<string>,
): QuizRoomPlayer[] {
  const online = room.players.filter((p) => onlineIds.has(p.id))
  return online.length > 0 ? online : room.players
}

export function allStakeCommitted(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
): boolean {
  const roster = activeRosterOf(room, onlineIds)
  if (roster.length === 0) return false
  return roster.every((p) => round.submissions[p.id]?.stakeCommitted === true)
}

export function hasActiveBluffHold(
  round: QuizRoundState,
  now: number,
): boolean {
  return (round.bluffs ?? []).some((b) => now < b.endsAt)
}

export function latestBluffEndsAt(round: QuizRoundState): number | null {
  const bluffs = round.bluffs ?? []
  let maxEnd = 0
  for (const b of bluffs) {
    if (b.endsAt > maxEnd) maxEnd = b.endsAt
  }
  return maxEnd > 0 ? maxEnd : null
}

export function hasSleepingPlayers(
  room: QuizRoomHost,
  round: QuizRoundState,
): boolean {
  return room.players.some((p) => round.submissions[p.id]?.sleeping === true)
}

export function activeSpavalicaAlarmEndsAt(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): number | null {
  const endsAt = round.spavalicaAlarmEndsAt
  if (endsAt == null || now >= endsAt) return null
  const pendingAwake = room.players.some((p) => {
    if (p.flavorId !== 'kremasti-spavalica') return false
    const sub = round.submissions[p.id]
    return (
      sub !== undefined &&
      sub.commit === 'moc' &&
      sub.sleeping !== true &&
      sub.submittedAt <= 0
    )
  })
  return pendingAwake ? endsAt : null
}

export function wakeSpavalicaSleepers(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
  allAsleep: boolean,
): boolean {
  let wokeAny = false
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (sub !== undefined && sub.sleeping === true) {
      sub.sleeping = false
      wokeAny = true
    }
  }
  if (!wokeAny) return false
  const alarmMs = spavalicaAlarmDurationMs(room.quizConfig, allAsleep)
  round.spavalicaAlarmAt = now
  const targetEnd = now + alarmMs
  round.spavalicaAlarmEndsAt = targetEnd
  const bluffEnd = latestBluffEndsAt(round) ?? 0
  round.phaseEndsAt = Math.max(targetEnd, bluffEnd)
  return true
}

export function prepareSpavalicaSleepers(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  if (!room.quizConfig.tacticalMode) return
  let sleeperCount = 0
  for (const p of room.players) {
    const sub = round.submissions[p.id]
    if (p.flavorId === 'kremasti-spavalica' && sub?.commit === 'moc') {
      sub.sleeping = true
      sleeperCount += 1
    }
  }
  if (sleeperCount === 0) return
  const roster = activeRosterOf(room, onlineIds)
  const anyNonSleeper = roster.some(
    (p) => round.submissions[p.id]?.sleeping !== true,
  )
  if (!anyNonSleeper) wakeSpavalicaSleepers(room, round, now, true)
}

export function maybeWakeSpavalicaOnLocks(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): boolean {
  if (!hasSleepingPlayers(room, round)) return false
  const nonSleepers = activeRosterOf(room, onlineIds).filter(
    (p) => round.submissions[p.id]?.sleeping !== true,
  )
  if (nonSleepers.length === 0) {
    return wakeSpavalicaSleepers(room, round, now, true)
  }
  const allLocked = nonSleepers.every(
    (p) => (round.submissions[p.id]?.submittedAt ?? 0) > 0,
  )
  return allLocked ? wakeSpavalicaSleepers(room, round, now, false) : false
}

export function maybeApplyAntiStallClamp(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  now: number,
): void {
  if (round.antiStallClamped === true || round.phaseEndsAt === null) return
  if (round.phaseEndsAt - now <= TACTICAL_CONSTANTS.antiStallClampMs) return
  const roster = activeRosterOf(room, onlineIds).filter(
    (p) => round.submissions[p.id]?.sleeping !== true,
  )
  if (roster.length < 2) return
  const locked = roster.filter(
    (p) => (round.submissions[p.id]?.submittedAt ?? 0) > 0,
  ).length
  if (locked / roster.length < TACTICAL_CONSTANTS.antiStallThreshold) return
  const bluffEnd = latestBluffEndsAt(round) ?? 0
  round.phaseEndsAt = Math.max(
    now + TACTICAL_CONSTANTS.antiStallClampMs,
    bluffEnd,
  )
  round.antiStallClamped = true
}

export function nextAnsweringAlarmAt(
  room: QuizRoomHost,
  round: QuizRoundState,
  now: number,
): number | null {
  if (round.phase !== 'answering' || round.phaseEndsAt === null) {
    return round.phaseEndsAt
  }
  let next = round.phaseEndsAt
  if (hasSleepingPlayers(room, round)) {
    const alarmMs = spavalicaAlarmDurationMs(room.quizConfig, false)
    next = Math.min(next, Math.max(now, round.phaseEndsAt - alarmMs))
  }
  for (const b of round.bluffs ?? []) {
    if (b.expiredBroadcasted !== true) {
      next = Math.min(next, Math.max(now, b.endsAt))
    }
  }
  return next
}

function resolveCopyTerminal(
  subs: Record<string, QuizSubmission>,
  startId: string,
  initialTarget: string,
): QuizSubmission | null {
  const seen = new Set<string>([startId])
  let curId: string | null | undefined = initialTarget
  while (curId) {
    if (seen.has(curId)) return null
    seen.add(curId)
    const targetSub: QuizSubmission | undefined = subs[curId]
    if (
      targetSub === undefined ||
      targetSub.submittedAt <= 0 ||
      targetSub.skipped === true
    ) {
      return null
    }
    if (!targetSub.copyTargetId) return targetSub
    curId = targetSub.copyTargetId
  }
  return null
}

/** Step 1: Resolve Slatki Muljator blind copies, breaking cycles to no answer. */
export function resolveMuljatorCopies(
  room: QuizRoomHost,
  round: QuizRoundState,
): void {
  const subs = round.submissions
  const resolved: Record<string, QuizSubmission | null> = {}
  for (const p of room.players) {
    const sub = subs[p.id]
    if (sub?.copyTargetId) {
      resolved[p.id] = resolveCopyTerminal(subs, p.id, sub.copyTargetId)
    }
  }
  for (const p of room.players) {
    const sub = subs[p.id]
    if (!sub?.copyTargetId) continue
    const src = resolved[p.id]
    sub.choiceIndex = src?.choiceIndex
    sub.estimateValue = src?.estimateValue
    sub.typedText = src?.typedText
    if (src?.hostApproved === true) sub.hostApproved = true
  }
}

export function applyPlayerStreak(
  player: QuizRoomPlayer,
  sub: QuizSubmission | undefined,
  session: QuizSessionState,
  tacticalMode: boolean,
): void {
  if (sub?.skipped === true) return
  if (sub?.correct) {
    const next = (session.streaks[player.id] ?? 0) + 1
    session.streaks[player.id] = next
    const isGorki = tacticalMode && player.flavorId === 'gorki-genijalac'
    const threshold = isGorki
      ? TACTICAL_CONSTANTS.gorkiStreakThreshold
      : QUIZ_SCORING.streakThreshold
    const bonus = isGorki
      ? TACTICAL_CONSTANTS.gorkiStreakBonus
      : QUIZ_SCORING.streakBonus
    const earned = next >= threshold ? bonus : 0
    sub.streakBonus = earned
    sub.pointsDelta += earned
    player.points += sub.pointsDelta
    player.roundsWon += 1
    return
  }
  if (tacticalMode && player.flavorId === 'kiseli-krastavac') return
  session.streaks[player.id] = 0
}

function rollChaosMultiplier(rng: () => number): QuizChaosMultiplier {
  const idx = Math.floor(rng() * 4)
  if (idx <= 0) return 0
  if (idx === 1) return 1
  if (idx === 2) return 2
  return 3
}

function basePointsForSub(round: QuizRoundState, sub: QuizSubmission): number {
  if (!sub.correct) return 0
  if (round.question.kind === 'estimate') {
    return round.closestEstimateGuestIds.indexOf(sub.guestId) !== -1
      ? QUIZ_SCORING.estimateWinner
      : QUIZ_SCORING.estimateClose
  }
  return QUIZ_SCORING.baseCorrect
}

function addAbilityDelta(
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  delta: number,
  tag?: string,
): void {
  player.points += delta
  sub.pointsDelta += delta
  sub.abilityBonus = (sub.abilityBonus ?? 0) + delta
  if (tag !== undefined) sub.abilityTag = tag
}

function applyMocEffect(
  room: QuizRoomHost,
  round: QuizRoundState,
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  onlineIds: ReadonlySet<string>,
  chaosRolls: QuizChaosRoll[],
  rng: () => number,
  reuseChaos?: ReadonlyMap<string, QuizChaosMultiplier>,
): void {
  if (player.flavorId === 'slani-kaos' && sub.correct) {
    const mult = reuseChaos?.get(player.id) ?? rollChaosMultiplier(rng)
    const basePts = basePointsForSub(round, sub)
    chaosRolls.push({
      guestId: player.id,
      multiplier: mult,
      basePoints: basePts,
    })
    addAbilityDelta(player, sub, basePts * (mult - 1), `x${mult}`)
    return
  }
  if (player.flavorId === 'kremasti-spavalica' && sub.correct) {
    if (sub.wokeInAlarm === true) {
      addAbilityDelta(player, sub, TACTICAL_CONSTANTS.spavalicaBonus, 'ALARM')
    }
    return
  }
  if (player.flavorId === 'slatki-muljator' && sub.copyTargetId) {
    sub.abilityTag = 'PREPIS'
    return
  }
  if (!sub.correct) return
  const rivals = activeRivalsOf(room, round, player.id, onlineIds)
  if (rivals.length === 0) return
  const rightCount = rivals.filter(
    (r) => round.submissions[r.id]?.correct === true,
  ).length
  if (player.flavorId === 'pjenusavi-hype' && rightCount >= rivals.length / 2) {
    addAbilityDelta(player, sub, TACTICAL_CONSTANTS.hypeBonus, 'HYPE')
  } else if (
    player.flavorId === 'trpki-skeptik' &&
    rivals.length - rightCount > rivals.length / 2
  ) {
    addAbilityDelta(player, sub, TACTICAL_CONSTANTS.skeptikBonus, 'SKEPTIK')
  }
}

function applyPlayerTacticalEffect(
  room: QuizRoomHost,
  round: QuizRoundState,
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  onlineIds: ReadonlySet<string>,
  chaosRolls: QuizChaosRoll[],
  rng: () => number,
  reuseChaos?: ReadonlyMap<string, QuizChaosMultiplier>,
): void {
  const commit = sub.commit ?? 'normal'
  if (commit === 'duplo' && (sub.duploStake ?? 0) > 0) {
    const stake = sub.duploStake ?? 0
    addAbilityDelta(player, sub, sub.correct ? stake : -stake, 'DUPLO')
  } else if (commit === 'wager' && (sub.wagerAmount ?? 0) > 0) {
    const amt = sub.wagerAmount ?? 0
    const tag = sub.wagerTier === 'all' ? 'SVE' : 'POLA'
    addAbilityDelta(player, sub, sub.correct ? amt : -amt, tag)
  } else if (commit === 'moc') {
    applyMocEffect(
      room,
      round,
      player,
      sub,
      onlineIds,
      chaosRolls,
      rng,
      reuseChaos,
    )
  }
  if (
    player.flavorId === 'hladni-spricer' &&
    sub.submittedAt > 0 &&
    !sub.correct &&
    sub.skipped !== true
  ) {
    addAbilityDelta(
      player,
      sub,
      TACTICAL_CONSTANTS.spricerWrongBonus,
      'ŠPRICER',
    )
  }
}

/** Step 3: Apply Duplo, Final Wager, active Moć effects, and Hladni Špricer. */
export function applyTacticalRoundEffects(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  rng: () => number,
  reuseChaos?: ReadonlyMap<string, QuizChaosMultiplier>,
): void {
  if (!room.quizConfig.tacticalMode) return
  const chaosRolls: QuizChaosRoll[] = []
  for (const player of room.players) {
    const sub = round.submissions[player.id]
    if (sub !== undefined) {
      applyPlayerTacticalEffect(
        room,
        round,
        player,
        sub,
        onlineIds,
        chaosRolls,
        rng,
        reuseChaos,
      )
    }
  }
  round.chaosRolls = chaosRolls
}

function settleBluffHit(
  room: QuizRoomHost,
  round: QuizRoundState,
  bluffer: QuizRoomPlayer,
  bSub: QuizSubmission,
  bluff: QuizBluffState,
  ensureSub: (round: QuizRoundState, guestId: string) => QuizSubmission,
): QuizBluffOutcome {
  let collected = 0
  for (const cid of bluff.callerIds) {
    const caller = room.players.find((p) => p.id === cid)
    if (caller === undefined) continue
    const paid = Math.min(
      Math.max(0, caller.points),
      TACTICAL_CONSTANTS.bluffCallStake,
    )
    caller.points -= paid
    ensureSub(round, caller.id).pointsDelta -= paid
    collected += paid
  }
  const gain = Math.min(TACTICAL_CONSTANTS.bluffTrapCap, collected)
  if (gain > 0) addAbilityDelta(bluffer, bSub, gain, 'ZAMKA')
  return {
    blufferId: bluffer.id,
    blufferCorrect: true,
    callerIds: [...bluff.callerIds],
    blufferDelta: gain,
    callerDelta: -TACTICAL_CONSTANTS.bluffCallStake,
    succeeded: gain > 0,
  }
}

function settleBluffMiss(
  room: QuizRoomHost,
  round: QuizRoundState,
  bluffer: QuizRoomPlayer,
  bSub: QuizSubmission,
  bluff: QuizBluffState,
  onlineIds: ReadonlySet<string>,
  ensureSub: (round: QuizRoundState, guestId: string) => QuizSubmission,
): QuizBluffOutcome {
  for (const cid of bluff.callerIds) {
    const caller = room.players.find((p) => p.id === cid)
    if (caller === undefined) continue
    caller.points += TACTICAL_CONSTANTS.bluffCallStake
    ensureSub(round, caller.id).pointsDelta += TACTICAL_CONSTANTS.bluffCallStake
  }
  const rivals = activeRivalsOf(
    room,
    round,
    bluffer.id,
    onlineIds,
    new Set(bluff.callerIds),
  )
  const fooled =
    rivals.length > 0 && bluff.callerIds.length / rivals.length < 0.5
  const gain = fooled ? TACTICAL_CONSTANTS.bluffSuccessBonus : 0
  if (gain > 0) addAbilityDelta(bluffer, bSub, gain, 'BLEF')
  return {
    blufferId: bluffer.id,
    blufferCorrect: false,
    callerIds: [...bluff.callerIds],
    blufferDelta: gain,
    callerDelta: TACTICAL_CONSTANTS.bluffCallStake,
    succeeded: fooled,
  }
}

/** Step 4: Settle Dimljeni Blefer LAŽE! calls. */
export function settleBluffs(
  room: QuizRoomHost,
  round: QuizRoundState,
  onlineIds: ReadonlySet<string>,
  ensureSub: (round: QuizRoundState, guestId: string) => QuizSubmission,
): void {
  const bluffs = round.bluffs ?? []
  const outcomes: QuizBluffOutcome[] = []
  for (const bluff of bluffs) {
    const bluffer = room.players.find((p) => p.id === bluff.blufferId)
    if (bluffer === undefined) continue
    const bSub = ensureSub(round, bluffer.id)
    outcomes.push(
      bSub.correct
        ? settleBluffHit(room, round, bluffer, bSub, bluff, ensureSub)
        : settleBluffMiss(
            room,
            round,
            bluffer,
            bSub,
            bluff,
            onlineIds,
            ensureSub,
          ),
    )
  }
  round.bluffOutcomes = outcomes
}

function isTargetStakeProtected(
  room: QuizRoomHost,
  round: QuizRoundState,
  stealer: QuizRoomPlayer,
  targetSub: QuizSubmission | undefined,
): boolean {
  if ((targetSub?.duploStake ?? 0) > 0) return true
  if ((targetSub?.wagerAmount ?? 0) <= 0) return false
  return !(
    room.quizConfig.tacticalMode &&
    round.isFinalQuestion === true &&
    stealer.flavorId === 'papreni-osvetnik'
  )
}

function distributeStealPool(
  room: QuizRoomHost,
  round: QuizRoundState,
  target: QuizRoomPlayer,
  thieves: Array<{ stealer: QuizRoomPlayer; sub: QuizSubmission }>,
  outcomes: StealOutcome[],
  notices: string[],
): void {
  const targetSub = round.submissions[target.id]
  thieves.sort((a, b) => a.sub.submittedAt - b.sub.submittedAt)
  const pool = Math.min(Math.max(0, target.points), QUIZ_SCORING.stealAmount)
  const baseShare = Math.floor(pool / thieves.length)
  let rem = pool - baseShare * thieves.length
  let totalTaken = 0
  for (const { stealer, sub } of thieves) {
    const gain = baseShare + (rem > 0 ? 1 : 0)
    if (rem > 0) rem -= 1
    stealer.points += gain
    sub.pointsDelta += gain
    stealer.guessesCorrect += 1
    totalTaken += gain
    outcomes.push({
      stealerId: stealer.id,
      targetId: target.id,
      succeeded: true,
      amount: gain,
    })
    notices.push(
      room.locale === 'en'
        ? `Steal: ${stealer.name} takes ${gain} pts from ${target.name}`
        : `Krađa: ${stealer.name} uzima ${gain} bod. od ${target.name}`,
    )
  }
  target.points = Math.max(0, target.points - totalTaken)
  if (targetSub !== undefined) targetSub.pointsDelta -= totalTaken
}

function refundProtectedSteal(
  session: QuizSessionState,
  round: QuizRoundState,
  stealer: QuizRoomPlayer,
  targetId: string,
  sub: QuizSubmission,
  outcomes: StealOutcome[],
): void {
  const fee = sub.stealFeePaid ?? QUIZ_SHOP_COSTS.stealFee
  if (fee > 0) stealer.points += fee
  if (session.lastStealAtIndex[stealer.id] === round.questionIndex) {
    delete session.lastStealAtIndex[stealer.id]
  }
  outcomes.push({
    stealerId: stealer.id,
    targetId,
    succeeded: false,
    amount: 0,
    refunded: true,
  })
}

/** Step 5: Resolve Krađa with 100-pt victim split cap & Duplo/Wager stake immunity refund. */
export function resolveStealsCapped(
  room: QuizRoomHost,
  round: QuizRoundState,
  session: QuizSessionState,
): { outcomes: StealOutcome[]; notices: string[] } {
  const outcomes: StealOutcome[] = []
  const notices: string[] = []
  const winnersByTarget = new Map<
    string,
    Array<{ stealer: QuizRoomPlayer; sub: QuizSubmission }>
  >()

  for (const stealer of room.players) {
    const sub = round.submissions[stealer.id]
    if (!sub?.stealTargetId) continue
    const target = room.players.find((p) => p.id === sub.stealTargetId)
    if (target === undefined) continue
    const targetSub = round.submissions[target.id]
    if (isTargetStakeProtected(room, round, stealer, targetSub)) {
      refundProtectedSteal(session, round, stealer, target.id, sub, outcomes)
      continue
    }
    const targetWrong = !targetSub?.correct && targetSub?.skipped !== true
    if (sub.correct && targetWrong) {
      const list = winnersByTarget.get(target.id) ?? []
      list.push({ stealer, sub })
      winnersByTarget.set(target.id, list)
    } else {
      outcomes.push({
        stealerId: stealer.id,
        targetId: target.id,
        succeeded: false,
        amount: 0,
      })
    }
  }

  for (const [targetId, thieves] of winnersByTarget.entries()) {
    const target = room.players.find((p) => p.id === targetId)
    if (target !== undefined) {
      distributeStealPool(room, round, target, thieves, outcomes, notices)
    }
  }
  return { outcomes, notices }
}
