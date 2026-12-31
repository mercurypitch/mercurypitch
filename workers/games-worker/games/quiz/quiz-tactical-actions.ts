// ============================================================
// Kviz na Eks Tactical Mode action handlers & private player view projector
// ============================================================

import type { GamesErrorCode } from '../../src/protocol'
import { FLAVOR_BY_ID, isActiveMocFlavor } from './flavors'
import { buildLetterMask } from './fuzzy-match'
import type { QuizActor, QuizOutcome, QuizRoomHost, QuizRoomPlayer, } from './quiz-core'
import { allStakeCommitted, computeWagerAmount, hasActiveBluffHold, hasSleepingPlayers, latestBluffEndsAt, maybeApplyAntiStallClamp, maybeWakeSpavalicaOnLocks, nextAnsweringAlarmAt, rivalsOf, stealFeeFor, TACTICAL_CONSTANTS, wagerAmountsFor, } from './quiz-tactical'
import type { PrivateQuizPlayerView, QuizRoundState, QuizSessionState, QuizSubmission, QuizWagerTier, } from './types'
import { QUIZ_SCORING, QUIZ_SHOP_COSTS } from './types'

const fail = (error: GamesErrorCode): QuizOutcome => ({ ok: false, error })

export interface TacticalActionDeps {
  ensureSubmission: (round: QuizRoundState, guestId: string) => QuizSubmission
  enterQuestionFromStake: (
    room: QuizRoomHost,
    round: QuizRoundState,
    onlineIds: ReadonlySet<string>,
    now: number,
  ) => number | null
  allOnlineLocked: (
    room: QuizRoomHost,
    round: QuizRoundState,
    onlineIds: ReadonlySet<string>,
  ) => boolean
  finalizeQuizRound: (
    room: QuizRoomHost,
    now: number,
    rng: () => number,
  ) => number | null
}

function getGuestPlayer(
  room: QuizRoomHost,
  actor: QuizActor,
): QuizRoomPlayer | null {
  if (actor.kind !== 'guest') return null
  return room.players.find((p) => p.id === actor.guestId) ?? null
}

export function handleCommitStakeAction(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  actor: QuizActor,
  choice: 'normal' | 'duplo' | 'moc',
  onlineIds: ReadonlySet<string>,
  now: number,
  deps: TacticalActionDeps,
): QuizOutcome {
  if (!room.quizConfig.tacticalMode || round.phase !== 'stake_select') {
    return fail('invalid_action')
  }
  const player = getGuestPlayer(room, actor)
  if (player === null) return fail('not_joined')
  const sub = deps.ensureSubmission(round, player.id)
  if (sub.stakeCommitted === true) return fail('invalid_action')

  if (choice === 'duplo') {
    const charges = session.duploCharges?.[player.id] ?? 0
    if (round.duploOpen !== true || charges <= 0) return fail('invalid_action')
    if (player.points <= 0) return fail('insufficient_points')
    const duploMap = session.duploCharges ?? (session.duploCharges = {})
    duploMap[player.id] = charges - 1
    sub.commit = 'duplo'
    sub.duploStake = Math.min(TACTICAL_CONSTANTS.duploMaxStake, player.points)
  } else if (choice === 'moc') {
    const charges = session.mocCharges?.[player.id] ?? 0
    if (
      round.mocOpen !== true ||
      charges <= 0 ||
      !isActiveMocFlavor(player.flavorId)
    ) {
      return fail('invalid_action')
    }
    const mocMap = session.mocCharges ?? (session.mocCharges = {})
    mocMap[player.id] = charges - 1
    sub.commit = 'moc'
  } else if (choice === 'normal') {
    sub.commit = 'normal'
  } else {
    return fail('bad_message')
  }

  sub.stakeCommitted = true
  if (allStakeCommitted(room, round, onlineIds)) {
    const nextAt = deps.enterQuestionFromStake(room, round, onlineIds, now)
    return { ok: true, nextAlarmAt: nextAt }
  }
  return { ok: true, nextAlarmAt: round.phaseEndsAt }
}

export function handleCommitWagerAction(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  actor: QuizActor,
  tier: QuizWagerTier,
  onlineIds: ReadonlySet<string>,
  now: number,
  deps: TacticalActionDeps,
): QuizOutcome {
  if (!room.quizConfig.tacticalMode || round.phase !== 'final_wager') {
    return fail('invalid_action')
  }
  if (tier !== 'zero' && tier !== 'half' && tier !== 'all') {
    return fail('bad_message')
  }
  const player = getGuestPlayer(room, actor)
  if (player === null) return fail('not_joined')
  const sub = deps.ensureSubmission(round, player.id)
  if (sub.stakeCommitted === true) return fail('invalid_action')

  const basePts = session.preFinalPoints?.[player.id] ?? player.points
  const amount = computeWagerAmount(basePts, tier)
  sub.wagerTier = tier
  sub.wagerAmount = amount
  sub.commit = amount > 0 ? 'wager' : 'normal'
  sub.stakeCommitted = true

  if (allStakeCommitted(room, round, onlineIds)) {
    const nextAt = deps.enterQuestionFromStake(room, round, onlineIds, now)
    return { ok: true, nextAlarmAt: nextAt }
  }
  return { ok: true, nextAlarmAt: round.phaseEndsAt }
}

export function handleToggleLateDuploAction(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  actor: QuizActor,
  now: number,
  deps: TacticalActionDeps,
): QuizOutcome {
  if (!room.quizConfig.tacticalMode || round.phase !== 'answering') {
    return fail('invalid_action')
  }
  const player = getGuestPlayer(room, actor)
  if (player === null) return fail('not_joined')
  if (player.flavorId !== 'vatreni-takticar') return fail('invalid_action')
  const sub = deps.ensureSubmission(round, player.id)
  if (
    sub.submittedAt > 0 ||
    round.duploOpen !== true ||
    (sub.commit ?? 'normal') !== 'normal'
  ) {
    return fail('invalid_action')
  }
  const charges = session.duploCharges?.[player.id] ?? 0
  if (charges <= 0) return fail('invalid_action')
  if (player.points <= 0) return fail('insufficient_points')

  const duploMap = session.duploCharges ?? (session.duploCharges = {})
  duploMap[player.id] = charges - 1
  sub.commit = 'duplo'
  sub.duploStake = Math.min(TACTICAL_CONSTANTS.duploMaxStake, player.points)
  return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
}

export function handlePostAnswerLock(
  room: QuizRoomHost,
  round: QuizRoundState,
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number,
  deps: TacticalActionDeps,
): QuizOutcome {
  if (
    room.quizConfig.tacticalMode &&
    player.flavorId === 'dimljeni-blefer' &&
    sub.commit === 'moc' &&
    round.phaseEndsAt !== null &&
    round.phaseEndsAt - now >= TACTICAL_CONSTANTS.bluffHoldMs
  ) {
    sub.bluffClaimed = true
    const bluffs = round.bluffs ?? (round.bluffs = [])
    const bluffEnds = now + TACTICAL_CONSTANTS.bluffHoldMs
    bluffs.push({
      blufferId: player.id,
      claimedAt: now,
      endsAt: bluffEnds,
      callerIds: [],
    })
    round.phaseEndsAt = Math.max(round.phaseEndsAt, bluffEnds)
  }

  maybeWakeSpavalicaOnLocks(room, round, onlineIds, now)
  maybeApplyAntiStallClamp(room, round, onlineIds, now)

  if (
    !hasSleepingPlayers(room, round) &&
    deps.allOnlineLocked(room, round, onlineIds)
  ) {
    if (hasActiveBluffHold(round, now)) {
      const holdUntil = latestBluffEndsAt(round)
      if (holdUntil !== null) round.phaseEndsAt = holdUntil
      return { ok: true, nextAlarmAt: round.phaseEndsAt }
    }
    const nextAlarmAt = deps.finalizeQuizRound(room, now, rng)
    return { ok: true, nextAlarmAt }
  }
  return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
}

export function handleCopyRivalAction(
  room: QuizRoomHost,
  round: QuizRoundState,
  actor: QuizActor,
  targetId: string,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number,
  deps: TacticalActionDeps,
): QuizOutcome {
  if (!room.quizConfig.tacticalMode || round.phase !== 'answering') {
    return fail('invalid_action')
  }
  const player = getGuestPlayer(room, actor)
  if (player === null) return fail('not_joined')
  if (player.flavorId !== 'slatki-muljator') return fail('invalid_action')
  const sub = deps.ensureSubmission(round, player.id)
  if (sub.submittedAt > 0 || sub.commit !== 'moc') {
    return fail('invalid_action')
  }
  const rivals = rivalsOf(room, player.id)
  if (!rivals.some((r) => r.id === targetId)) return fail('bad_message')

  sub.copyTargetId = targetId
  sub.submittedAt = now
  return handlePostAnswerLock(
    room,
    round,
    player,
    sub,
    onlineIds,
    now,
    rng,
    deps,
  )
}

export function handleCallBluffAction(
  room: QuizRoomHost,
  round: QuizRoundState,
  actor: QuizActor,
  blufferId: string,
  now: number,
): QuizOutcome {
  if (!room.quizConfig.tacticalMode || round.phase !== 'answering') {
    return fail('invalid_action')
  }
  const player = getGuestPlayer(room, actor)
  if (player === null) return fail('not_joined')
  const bluffs = round.bluffs ?? []
  const bluff = bluffs.find((b) => b.blufferId === blufferId)
  if (bluff === undefined || now >= bluff.endsAt) {
    return fail('invalid_action')
  }
  if (!rivalsOf(room, bluff.blufferId).some((r) => r.id === player.id)) {
    return fail('invalid_action')
  }
  if (bluff.callerIds.indexOf(player.id) !== -1) {
    return fail('invalid_action')
  }
  const alreadyCalled = bluffs.filter(
    (b) => b.callerIds.indexOf(player.id) !== -1,
  ).length
  const needed = (alreadyCalled + 1) * TACTICAL_CONSTANTS.bluffCallStake
  if (player.points < needed) return fail('insufficient_points')

  bluff.callerIds.push(player.id)
  return { ok: true, nextAlarmAt: nextAnsweringAlarmAt(room, round, now) }
}

export function applyHostApproveTacticalDelta(
  room: QuizRoomHost,
  player: QuizRoomPlayer,
  sub: QuizSubmission,
  session: QuizSessionState,
): number {
  const tactical = room.quizConfig.tacticalMode === true
  const nextStreak = (session.streaks[player.id] ?? 0) + 1
  session.streaks[player.id] = nextStreak
  const isGorki = tactical && player.flavorId === 'gorki-genijalac'
  const threshold = isGorki
    ? TACTICAL_CONSTANTS.gorkiStreakThreshold
    : QUIZ_SCORING.streakThreshold
  const streakAmt = isGorki
    ? TACTICAL_CONSTANTS.gorkiStreakBonus
    : QUIZ_SCORING.streakBonus
  const streakBonus = nextStreak >= threshold ? streakAmt : 0
  let gain = QUIZ_SCORING.baseCorrect + streakBonus
  if (tactical) {
    if (player.flavorId === 'hladni-spricer' && sub.abilityTag === 'ŠPRICER') {
      gain -= TACTICAL_CONSTANTS.spricerWrongBonus
      sub.abilityBonus =
        (sub.abilityBonus ?? 0) - TACTICAL_CONSTANTS.spricerWrongBonus
      sub.abilityTag = undefined
    }
    if (sub.commit === 'duplo' && (sub.duploStake ?? 0) > 0) {
      const swing = (sub.duploStake ?? 0) * 2
      gain += swing
      sub.abilityBonus = (sub.abilityBonus ?? 0) + swing
    } else if (sub.commit === 'wager' && (sub.wagerAmount ?? 0) > 0) {
      const swing = (sub.wagerAmount ?? 0) * 2
      gain += swing
      sub.abilityBonus = (sub.abilityBonus ?? 0) + swing
    }
  }
  sub.streakBonus = streakBonus
  sub.pointsDelta += gain
  player.points = Math.max(0, player.points + gain)
  player.roundsWon += 1
  return gain
}

function buildBluffCallState(
  room: QuizRoomHost,
  round: QuizRoundState,
  me: QuizRoomPlayer,
  now: number,
): {
  canCallBluffIds: string[]
  calledBluffIds: string[]
  myBluffActive: boolean
} {
  const bluffs = round.bluffs ?? []
  const calledBluffIds: string[] = []
  const canCallBluffIds: string[] = []
  let myBluffActive = false
  if (round.phase !== 'answering' || bluffs.length === 0) {
    return { canCallBluffIds, calledBluffIds, myBluffActive }
  }
  for (const b of bluffs) {
    if (b.blufferId === me.id && now < b.endsAt) myBluffActive = true
    if (b.callerIds.indexOf(me.id) !== -1) calledBluffIds.push(b.blufferId)
  }
  const needed = (calledBluffIds.length + 1) * TACTICAL_CONSTANTS.bluffCallStake
  for (const b of bluffs) {
    if (
      now >= b.endsAt ||
      b.blufferId === me.id ||
      calledBluffIds.indexOf(b.blufferId) !== -1
    ) {
      continue
    }
    if (
      me.points >= needed &&
      rivalsOf(room, b.blufferId).some((r) => r.id === me.id)
    ) {
      canCallBluffIds.push(b.blufferId)
    }
  }
  return { canCallBluffIds, calledBluffIds, myBluffActive }
}

function computeShopPermissions(
  room: QuizRoomHost,
  round: QuizRoundState,
  me: QuizRoomPlayer,
  sub: QuizSubmission | undefined,
  cooldownLeft: number,
  hasTargets: boolean,
  freeHintChargesLeft: number,
) {
  const tactical = room.quizConfig.tacticalMode === true
  const isAnswering = round.phase === 'answering'
  const locked = sub !== undefined && sub.submittedAt > 0
  const sleeping = sub?.sleeping === true
  const commit = sub?.commit ?? 'normal'
  const hintsBought: 0 | 1 | 2 = sub?.hintsBought ?? 0
  const shopOpen = !tactical || commit === 'normal' || commit === 'shop'
  const hintsAllowed = !tactical || me.flavorId !== 'gorki-genijalac'
  const nextHintCost =
    freeHintChargesLeft > 0
      ? 0
      : hintsBought === 0
        ? QUIZ_SHOP_COSTS.hint1
        : QUIZ_SHOP_COSTS.hint2
  const canHintBase =
    isAnswering && !locked && !sleeping && shopOpen && hintsAllowed
  const stealFee = stealFeeFor(me.flavorId, tactical)
  const finalStealOk =
    round.isFinalQuestion !== true ||
    (tactical && me.flavorId === 'papreni-osvetnik')
  return {
    canBuyHint1: canHintBase && hintsBought === 0 && me.points >= nextHintCost,
    canBuyHint2: canHintBase && hintsBought === 1 && me.points >= nextHintCost,
    canSkipShield:
      !tactical &&
      isAnswering &&
      !locked &&
      me.points >= QUIZ_SHOP_COSTS.skipShield,
    canSteal:
      isAnswering &&
      !locked &&
      !sleeping &&
      shopOpen &&
      finalStealOk &&
      room.quizConfig.stealEnabled &&
      (sub?.stealTargetId ?? null) === null &&
      cooldownLeft === 0 &&
      me.points >= stealFee &&
      hasTargets,
    nextHintCost,
    stealFee,
  }
}

export function buildPrivateQuizView(
  room: QuizRoomHost,
  session: QuizSessionState,
  round: QuizRoundState,
  me: QuizRoomPlayer,
  cooldownLeft: number,
  hasTargets: boolean,
  now: number,
): PrivateQuizPlayerView {
  const q = round.question
  const sub = round.submissions[me.id]
  const tactical = room.quizConfig.tacticalMode === true
  const isReveal = round.phase === 'reveal'
  const isAnswering = round.phase === 'answering'
  const locked = sub !== undefined && sub.submittedAt > 0
  const commit = sub?.commit ?? 'normal'
  const hintsBought: 0 | 1 | 2 = sub?.hintsBought ?? 0
  const hintsUnlocked =
    hintsBought >= 2
      ? [q.hints[0], q.hints[1]]
      : hintsBought === 1
        ? [q.hints[0]]
        : []
  const duploChargesLeft = session.duploCharges?.[me.id] ?? 0
  const mocChargesLeft = session.mocCharges?.[me.id] ?? 0
  const freeHintChargesLeft = session.freeHintCharges?.[me.id] ?? 0
  const shop = computeShopPermissions(
    room,
    round,
    me,
    sub,
    cooldownLeft,
    hasTargets,
    freeHintChargesLeft,
  )
  const basePts =
    round.isFinalQuestion === true
      ? (session.preFinalPoints?.[me.id] ?? me.points)
      : me.points
  const bluffState = buildBluffCallState(room, round, me, now)

  return {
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
    canBuyHint1: shop.canBuyHint1,
    canBuyHint2: shop.canBuyHint2,
    canSkipShield: shop.canSkipShield,
    canSteal: shop.canSteal,
    stealCooldownLeft: cooldownLeft,
    myStreak: session.streaks[me.id] ?? 0,
    myCorrect: isReveal ? (sub?.correct ?? false) : null,
    myPointsDelta: isReveal ? (sub?.pointsDelta ?? 0) : null,
    tacticalMode: tactical,
    tacticalStage: round.tacticalStage ?? 'plain',
    abilityKind: FLAVOR_BY_ID[me.flavorId].ability.kind,
    duploChargesLeft,
    mocChargesLeft,
    freeHintChargesLeft,
    commit,
    stakeCommitted: sub?.stakeCommitted === true,
    duploStakeAmount: Math.min(TACTICAL_CONSTANTS.duploMaxStake, me.points),
    wagerTier: sub?.wagerTier ?? null,
    wagerAmounts: wagerAmountsFor(basePts),
    canCommitDuplo:
      tactical &&
      round.phase === 'stake_select' &&
      round.duploOpen === true &&
      sub?.stakeCommitted !== true &&
      duploChargesLeft > 0 &&
      me.points > 0,
    canCommitMoc:
      tactical &&
      round.phase === 'stake_select' &&
      round.mocOpen === true &&
      sub?.stakeCommitted !== true &&
      mocChargesLeft > 0 &&
      isActiveMocFlavor(me.flavorId),
    canLateDuplo:
      tactical &&
      isAnswering &&
      !locked &&
      me.flavorId === 'vatreni-takticar' &&
      round.duploOpen === true &&
      commit === 'normal' &&
      duploChargesLeft > 0 &&
      me.points > 0,
    canUsePomoc: shop.canBuyHint1 || shop.canBuyHint2,
    pomocNextCost: shop.nextHintCost,
    stealFee: shop.stealFee,
    isSleeping: sub?.sleeping === true,
    alarmActive:
      isAnswering &&
      round.spavalicaAlarmAt != null &&
      me.flavorId === 'kremasti-spavalica' &&
      commit === 'moc' &&
      !locked,
    copyTargetId: sub?.copyTargetId ?? null,
    canCopyRival:
      tactical &&
      isAnswering &&
      !locked &&
      me.flavorId === 'slatki-muljator' &&
      commit === 'moc' &&
      hasTargets,
    canCallBluffIds: bluffState.canCallBluffIds,
    calledBluffIds: bluffState.calledBluffIds,
    myBluffActive: bluffState.myBluffActive,
  }
}
