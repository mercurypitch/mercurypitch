// ============================================================
// Kviz na Eks Tactical Mode edge-case & security regression tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { activeRoomAlarmAt, createGameRoomState, handleQuizAction, handleRoomPresenceChange, joinPlayer, setRoomPlayerFlavor, startRoomGame, tickRoomTimer, toRecipientState, updateQuizConfig, } from '../../src/room-core'
import { QUIZ_DECK_HR } from './content-hr'
import { TACTICAL_CONSTANTS } from './quiz-tactical'
import type { QuizChoiceQuestion, QuizEstimateQuestion, QuizFlavorId, QuizTypeQuestion, } from './types'
import { QUIZ_SCORING, QUIZ_SHOP_COSTS } from './types'

function seededRng(initial = 90909): () => number {
  let seed = initial >>> 0
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function makeRoom(
  players: Array<{ name: string; flavor: QuizFlavorId }>,
  patch?: Parameters<typeof updateQuizConfig>[2],
) {
  const room = createGameRoomState(
    'EDGE2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'quiz',
    1000,
  )
  for (let i = 0; i < players.length; i += 1) {
    const p = players[i]!
    const res = joinPlayer(room, `edge-secret-${i + 1}-0000000`, p.name)
    if (!res.ok) throw new Error('join failed')
    setRoomPlayerFlavor(room, res.player.id, p.flavor)
  }
  if (patch !== undefined) {
    updateQuizConfig(room, { kind: 'tv' }, patch)
  }
  return { room, online: new Set(room.players.map((p) => p.id)) }
}

const CHOICE_Q = QUIZ_DECK_HR.questions.find(
  (q): q is QuizChoiceQuestion => q.kind === 'choice',
)!
const EST_Q = QUIZ_DECK_HR.questions.find(
  (q): q is QuizEstimateQuestion => q.kind === 'estimate',
)!
const TYPE_Q = QUIZ_DECK_HR.questions.find(
  (q): q is QuizTypeQuestion => q.kind === 'type',
)!

function stepToAnswering(
  room: ReturnType<typeof makeRoom>['room'],
  online: ReadonlySet<string>,
  now: number,
  rng: () => number,
): number {
  let t = now
  for (let i = 0; i < 4; i += 1) {
    const ph = room.quiz?.round?.phase
    if (ph === 'answering' || ph === 'reveal' || ph === undefined) return t
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering', fromPhase: ph },
      online,
      t,
      rng,
    )
    t += 2000
  }
  return t
}

function advanceRounds(
  room: ReturnType<typeof makeRoom>['room'],
  online: ReadonlySet<string>,
  count: number,
  startNow: number,
  rng: () => number,
): number {
  let t = startNow
  for (let i = 0; i < count; i += 1) {
    t = stepToAnswering(room, online, t, rng)
    t += 1000
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      t,
      rng,
    )
    t += 1000
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      t,
      rng,
    )
    t += 1000
  }
  return t
}

describe('Phase gating, opaque ids & rival redaction', () => {
  it('advances one phase at a time on start_answering and keeps question id + private targets hidden', () => {
    const rng = seededRng(11)
    const { room, online } = makeRoom(
      [
        { name: 'Ana', flavor: 'slatki-muljator' },
        { name: 'Borna', flavor: 'hladni-spricer' },
      ],
      { questionCount: 5, waitForRead: true, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    // Q1 plain: topic_spin -> reading (not answering!) -> answering (10s speed window)
    const spinView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
      1500,
    )
    expect(spinView.quiz!.question.id).toBe('hidden-0')
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      2000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('reading')
    expect(
      toRecipientState(room, { tvOnline: true, tvReady: true, online }, 'g1')
        .quiz!.question.id,
    ).toBe(room.quiz!.round!.question.id)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      3000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.readAloud).toBe(true)

    // Advance to Q2 (duplo_only): start_answering from topic_spin MUST enter stake_select
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      4000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      5000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      6000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('stake_select')
    expect(
      toRecipientState(room, { tvOnline: true, tvReady: true, online }, 'g2')
        .quiz!.question.id,
    ).toBe('hidden-1')

    // Stale double-tap with fromPhase='topic_spin' OR rapid tap within 1.5s stake guard is rejected!
    expect(
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'start_answering', fromPhase: 'topic_spin' },
        online,
        8500,
        rng,
      ).ok,
    ).toBe(false)
    expect(
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'start_answering', fromPhase: 'stake_select' },
        online,
        6500,
        rng,
      ).ok,
    ).toBe(false)
    expect(room.quiz!.round!.phase).toBe('stake_select')

    // Stake timeout enters reading (waitForRead = true)
    const expAt = room.quiz!.round!.phaseEndsAt!
    const tStake = tickRoomTimer(room, online, expAt, rng)
    expect(tStake.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('reading')
    expect(tStake.nextAlarmAt).toBeNull()

    // On Q3 (full): test private copyTargetId & stealTargetId redaction across rival views
    stepToAnswering(room, online, expAt + 500, rng)
    advanceRounds(room, online, 1, expAt + 1000, rng) // Now Q3 (index 2, full)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      expAt + 4000,
      rng,
    ) // -> stake_select
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      expAt + 4100,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'commit_stake', choice: 'normal' },
      online,
      expAt + 4200,
      rng,
    ) // -> reading (waitForRead)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      expAt + 4500,
      rng,
    ) // -> answering
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'set_steal', targetId: 'g1' },
      online,
      expAt + 4600,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'copy_rival', targetId: 'g2' },
      online,
      expAt + 4700,
      rng,
    )
    const anaMidView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
      expAt + 4800,
    )
    const bornaMidView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g2',
      expAt + 4800,
    )
    expect(anaMidView.quiz!.myQuiz!.copyTargetId).toBe('g2')
    expect(anaMidView.quiz!.myQuiz!.stealTargetId).toBeNull()
    expect(JSON.stringify(anaMidView)).not.toContain('"stealTargetId":"g1"')
    expect(bornaMidView.quiz!.myQuiz!.stealTargetId).toBe('g1')
    expect(bornaMidView.quiz!.myQuiz!.copyTargetId).toBeNull()
    expect(JSON.stringify(bornaMidView)).not.toContain('"copyTargetId":"g2"')

    // Jump to Q5 (final, index 4): start_answering from topic_spin MUST enter final_wager
    const q5Start = advanceRounds(room, online, 2, expAt + 5000, rng)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering', fromPhase: 'topic_spin' },
      online,
      q5Start,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('final_wager')
    expect(
      toRecipientState(room, { tvOnline: true, tvReady: true, online }, null)
        .quiz!.question.id,
    ).toBe('hidden-4')

    // Ana locks secret wager ALL; Borna's view must NOT leak Ana's wager tier/amount
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_wager', tier: 'all' },
      online,
      q5Start + 500,
      rng,
    )
    const bornaView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g2',
      q5Start + 600,
    )
    expect(bornaView.quiz!.answerRows).toEqual([])
    expect(bornaView.quiz!.myQuiz!.wagerTier).toBeNull()
    expect(JSON.stringify(bornaView)).not.toContain('"wagerAmount":100')
    expect(bornaView.quiz!.stakeNotices).toEqual([
      { guestId: 'g1', commit: 'wager' },
    ])

    // Disconnecting Borna caps final_wager to 5s reconnect grace instead of ending immediately!
    const wagerOrigEnd = room.quiz!.round!.phaseEndsAt!
    expect(wagerOrigEnd).toBe(q5Start + TACTICAL_CONSTANTS.finalWagerMs)
    const dropRes = handleRoomPresenceChange(
      room,
      new Set(['g1']),
      q5Start + 1000,
    )
    expect(dropRes.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('final_wager')
    expect(room.quiz!.round!.phaseEndsAt).toBe(
      q5Start + 1000 + TACTICAL_CONSTANTS.disconnectGraceMs,
    )

    // Final wager timeout transitions cleanly into reading (waitForRead = true)
    const finalTick = tickRoomTimer(
      room,
      new Set(['g1']),
      room.quiz!.round!.phaseEndsAt!,
      rng,
    )
    expect(finalTick.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('reading')
    expect(finalTick.nextAlarmAt).toBeNull()
  })
})

describe('Host approve_answer full re-settlement', () => {
  it('re-settles Blefer, Kaos (reusing existing roll), Hype/Skeptik, Gorki streak, Krađa split & headline', () => {
    const rng = seededRng(22)
    const { room, online } = makeRoom(
      [
        { name: 'Blefer', flavor: 'dimljeni-blefer' },
        { name: 'Caller', flavor: 'slani-kaos' },
        { name: 'Gorki', flavor: 'gorki-genijalac' },
        { name: 'Hype', flavor: 'pjenusavi-hype' },
        { name: 'Thief1', flavor: 'papreni-osvetnik' },
        { name: 'Thief2', flavor: 'papreni-osvetnik' },
        { name: 'Skep', flavor: 'trpki-skeptik' },
        { name: 'Miss', flavor: 'ljuti-feferon' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    const t0 = advanceRounds(room, online, 2, 2000, rng) // Now Q3 (full)
    tickRoomTimer(room, online, t0 + 4000, rng) // -> stake_select
    expect(room.quiz!.round!.phase).toBe('stake_select')

    // Blefer, Caller (Kaos), Hype, Skeptik arm MOĆ; others normal
    for (const id of ['g1', 'g2', 'g4', 'g7']) {
      handleQuizAction(
        room,
        { kind: 'guest', guestId: id },
        { kind: 'commit_stake', choice: 'moc' },
        online,
        t0 + 4500,
        rng,
      )
    }
    for (const id of ['g3', 'g5', 'g6', 'g8']) {
      handleQuizAction(
        room,
        { kind: 'guest', guestId: id },
        { kind: 'commit_stake', choice: 'normal' },
        online,
        t0 + 4600,
        rng,
      )
    }
    expect(room.quiz!.round!.phase).toBe('answering')
    room.quiz!.round!.question = TYPE_Q
    room.quiz!.streaks['g3'] = 1 // Gorki needs 1 more for +40 streak!
    for (const p of room.players) p.points = 200

    // Both Thief1 & Thief2 target Gorki (g3)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g5' },
      { kind: 'set_steal', targetId: 'g3' },
      online,
      t0 + 5000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g6' },
      { kind: 'set_steal', targetId: 'g3' },
      online,
      t0 + 5100,
      rng,
    )

    // Blefer (g1) submits synonym -> triggers bluff; Caller (g2) calls LAŽE!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', typedText: 'blefer-sinonim' },
      online,
      t0 + 6000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'call_bluff', blufferId: 'g1' },
      online,
      t0 + 6500,
      rng,
    )

    // Caller (Kaos), Hype, Thief1 & Skeptik right; Gorki, Thief2 & Miss wrong (4/7 rivals wrong -> Skeptik +150!)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      t0 + 7000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', typedText: 'gorki-sinonim' },
      online,
      t0 + 7500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      t0 + 8000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g5' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      t0 + 8500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g6' },
      { kind: 'submit_answer', typedText: 'thief2-sinonim' },
      online,
      t0 + 9000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g7' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      t0 + 9200,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g8' },
      { kind: 'submit_answer', typedText: 'potpuno-krivo' },
      online,
      t0 + 9400,
      rng,
    )

    // Finalize after bluff hold ends with deterministic x3 roll for Kaos
    tickRoomTimer(room, online, t0 + 11_000, () => 0.99)
    expect(room.quiz!.round!.phase).toBe('reveal')

    // Initially: Blefer +100 bluff (300), Kaos x3, Hype 3/7 (<50% -> 0), Skeptik 4/7 wrong (>50% -> +150)!
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferDelta).toBe(100)
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferCorrect).toBe(false)
    expect(room.players[0]!.points).toBe(300)
    expect(room.quiz!.round!.chaosRolls![0]!.multiplier).toBe(3)
    expect(room.quiz!.round!.submissions['g4']!.abilityTag).toBeUndefined()
    expect(room.quiz!.round!.submissions['g7']!.abilityTag).toBe('SKEPTIK')
    expect(room.quiz!.round!.submissions['g7']!.abilityBonus).toBe(150)

    // 1) Approve Thief2 -> pool splits 50 + 50; Kaos x3 NOT rerolled; Skeptik revoked (3/7 wrong) & Hype activates (4/7 right)!
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'approve_answer', guestId: 'g6' },
      online,
      t0 + 12_000,
      () => 0.0,
    )
    expect(room.quiz!.round!.chaosRolls![0]!.multiplier).toBe(3)
    expect(room.quiz!.round!.submissions['g7']!.abilityTag).toBeUndefined()
    expect(room.quiz!.round!.submissions['g7']!.abilityBonus).toBe(0)
    expect(room.quiz!.round!.submissions['g4']!.abilityTag).toBe('HYPE')
    expect(room.quiz!.round!.submissions['g4']!.abilityBonus).toBe(80)
    const stealsAfterThief2 = room.quiz!.round!.stealOutcomes.filter(
      (s) => s.succeeded,
    )
    expect(stealsAfterThief2).toHaveLength(2)
    expect(stealsAfterThief2[0]!.amount).toBe(50)
    expect(stealsAfterThief2[1]!.amount).toBe(50)

    // 2) Approve Blefer -> reverses +100 bluff, flips Caller from +20 to -20, Blefer gets +100 base + +20 trap = 320!
    const callerBefore = room.players[1]!.points
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'approve_answer', guestId: 'g1' },
      online,
      t0 + 13_000,
      () => 0.0,
    )
    expect(room.players[0]!.points).toBe(320) // 200 + 100 base + 20 trap (NOT 400!)
    expect(room.players[1]!.points).toBe(callerBefore - 40) // +20 reversed to -20
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferCorrect).toBe(true)

    // 3) Approve Gorki -> streak restores from 1 -> 2 (+40 bonus) & cancels both steals!
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'approve_answer', guestId: 'g3' },
      online,
      t0 + 14_000,
      () => 0.0,
    )
    expect(room.quiz!.streaks['g3']).toBe(2)
    expect(room.quiz!.round!.submissions['g3']!.streakBonus).toBe(40)
    expect(room.players[2]!.points).toBe(340) // 200 + 100 base + 40 Gorki streak!
    expect(room.quiz!.round!.stealOutcomes.every((s) => !s.succeeded)).toBe(
      true,
    )
  })
})

describe('Spavalica timers, close_question guards, bluff expiry & disconnects', () => {
  it('handles timer wake, late alarm wake, close_question guards, mid-round bluff expiry, and disconnect wake', () => {
    const rng = seededRng(33)
    const { room, online } = makeRoom(
      [
        { name: 'Spav', flavor: 'kremasti-spavalica' },
        { name: 'Blef', flavor: 'dimljeni-blefer' },
        { name: 'Cora', flavor: 'hladni-spricer' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    const t0 = advanceRounds(room, online, 2, 2000, rng) // Q3 full
    tickRoomTimer(room, online, t0 + 4000, rng) // -> stake_select
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      t0 + 4500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      t0 + 4600,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'commit_stake', choice: 'normal' },
      online,
      t0 + 4700,
      rng,
    )
    const ansStart = room.quiz!.round!.phaseStartedAt
    const roundEnd = room.quiz!.round!.phaseEndsAt!

    // 1) nextQuizAlarmAt schedules Spavalica wake 5s before roundEnd
    expect(activeRoomAlarmAt(room, ansStart + 1000)).toBe(
      roundEnd - TACTICAL_CONSTANTS.spavalicaAlarmMs,
    )

    // 2) Blefer locks early at ansStart + 2000 -> next alarm is bluff.endsAt (ansStart + 7000)
    room.quiz!.round!.question = CHOICE_Q
    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      ansStart + 2000,
      rng,
    )
    expect(activeRoomAlarmAt(room, ansStart + 2500)).toBe(ansStart + 7000)

    // Host taps close_question while Spavalica sleeps -> wakes Spavalica with full 5s alarm (ansStart + 8000)!
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      ansStart + 3000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.submissions['g1']!.sleeping).toBe(false)
    expect(room.quiz!.round!.spavalicaAlarmEndsAt).toBe(ansStart + 8000)

    // Host taps close_question again -> MUST hold until LATER of alarm end (+8000) and bluff end (+7000)!
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      ansStart + 4000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.phaseEndsAt).toBe(ansStart + 8000)

    // Tick at ansStart + 7000 expires bluff cleanly while Spavalica still has 1s left; +8000 finalizes!
    tickRoomTimer(room, online, ansStart + 7000, rng)
    expect(room.quiz!.round!.phase).toBe('answering')
    tickRoomTimer(room, online, ansStart + 8000, rng)
    expect(room.quiz!.round!.phase).toBe('reveal')

    // 3) Q4: test late wake alarm (> phaseEndsAt) + mid-round bluff expiry broadcast + disconnect wake
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      ansStart + 8000,
      rng,
    )
    tickRoomTimer(room, online, ansStart + 12_000, rng) // -> stake_select
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      ansStart + 12_500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      ansStart + 12_600,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'commit_stake', choice: 'normal' },
      online,
      ansStart + 12_700,
      rng,
    )
    const q4Start = room.quiz!.round!.phaseStartedAt
    const q4End = room.quiz!.round!.phaseEndsAt!
    room.quiz!.round!.question = CHOICE_Q
    // Blefer locks early -> bluff ends mid-round at q4Start + 6000
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      q4Start + 1000,
      rng,
    )
    const bluffExpireTick = tickRoomTimer(room, online, q4Start + 6000, rng)
    expect(bluffExpireTick.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')
    const tvAfterBluff = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
      q4Start + 6000,
    )
    expect(tvAfterBluff.quiz!.activeBluffs).toEqual([])

    // Late wake alarm (arrives 2s AFTER q4End!) MUST still wake Spavalica with full 5s window!
    const lateTick = tickRoomTimer(room, online, q4End + 2000, rng)
    expect(lateTick.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.submissions['g1']!.sleeping).toBe(false)
    expect(room.quiz!.round!.phaseEndsAt).toBe(
      q4End + 2000 + TACTICAL_CONSTANTS.spavalicaAlarmMs,
    )
  })

  it('wakes Spavalica on disconnect, extends Blefer in last 5s, and excludes offline rivals from scoring ratios', () => {
    const rng = seededRng(44)
    const { room, online } = makeRoom(
      [
        { name: 'Spav', flavor: 'kremasti-spavalica' },
        { name: 'Skep', flavor: 'trpki-skeptik' },
        { name: 'Hype', flavor: 'pjenusavi-hype' },
        { name: 'Blef', flavor: 'dimljeni-blefer' },
        { name: 'Off1', flavor: 'ljuti-feferon' },
        { name: 'Off2', flavor: 'ljuti-feferon' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    const t0 = advanceRounds(room, online, 2, 2000, rng) // Q3 full
    tickRoomTimer(room, online, t0 + 4000, rng) // -> stake_select
    for (const p of room.players) {
      handleQuizAction(
        room,
        { kind: 'guest', guestId: p.id },
        {
          kind: 'commit_stake',
          choice:
            p.id === 'g1' || p.id === 'g2' || p.id === 'g3' || p.id === 'g4'
              ? 'moc'
              : 'normal',
        },
        online,
        t0 + 4500,
        rng,
      )
    }
    const ansStart = room.quiz!.round!.phaseStartedAt
    const roundEnd = room.quiz!.round!.phaseEndsAt!
    room.quiz!.round!.question = CHOICE_Q
    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length

    // Skep & Hype answer right; Blefer locks wrong with only 2s left -> extends timer by 5s!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      ansStart + 2000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      ansStart + 2500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      roundEnd - 2000,
      rng,
    )
    expect(room.quiz!.round!.bluffs).toHaveLength(1)
    expect(room.quiz!.round!.phaseEndsAt).toBe(roundEnd + 3000)

    // Both Skep & Hype call LAŽE! on Blefer (2/3 online rivals once Off1 & Off2 drop!)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'call_bluff', blufferId: 'g4' },
      online,
      roundEnd - 1500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'call_bluff', blufferId: 'g4' },
      online,
      roundEnd - 1400,
      rng,
    )

    // Off1 & Off2 disconnect -> Spavalica wakes immediately via handleRoomPresenceChange!
    const reducedOnline = new Set(['g1', 'g2', 'g3', 'g4'])
    const presRes = handleRoomPresenceChange(
      room,
      reducedOnline,
      roundEnd - 1000,
    )
    expect(presRes.changed).toBe(true)
    expect(room.quiz!.round!.submissions['g1']!.sleeping).toBe(false)

    // Spavalica answers right -> finalize
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      reducedOnline,
      roundEnd - 500,
      rng,
    )
    tickRoomTimer(room, reducedOnline, room.quiz!.round!.phaseEndsAt!, rng)
    expect(room.quiz!.round!.phase).toBe('reveal')

    // Active rivals of Skep (g2) are Spav(R), Hype(R), Blef(W) -> 1/3 wrong (NOT >50%) -> Skep gets 0!
    expect(room.quiz!.round!.submissions['g2']!.abilityBonus).toBe(0)
    // Active rivals of Hype (g3) are Spav(R), Skep(R), Blef(W) -> 2/3 right (>=50%) -> Hype gets +80!
    expect(room.quiz!.round!.submissions['g3']!.abilityBonus).toBe(80)
    // Active rivals of Blef (g4) are Spav, Skep, Hype (3) -> 2/3 called (>=50%) -> Blefer CAUGHT (0 bonus)!
    expect(room.quiz!.round!.bluffOutcomes![0]!.succeeded).toBe(false)
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferDelta).toBe(0)
  })

  it('gives 5s reconnect grace on disconnect during answering and counts dropped bluff callers in denominator', () => {
    const rng = seededRng(66)
    const { room, online } = makeRoom(
      [
        { name: 'Blef', flavor: 'dimljeni-blefer' },
        { name: 'Caller', flavor: 'hladni-spricer' },
        { name: 'Rival2', flavor: 'ljuti-feferon' },
        { name: 'Rival3', flavor: 'gorki-genijalac' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    const t0 = advanceRounds(room, online, 2, 2000, rng) // Q3 full
    tickRoomTimer(room, online, t0 + 4000, rng)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'moc' },
      online,
      t0 + 4500,
      rng,
    )
    for (const id of ['g2', 'g3', 'g4']) {
      handleQuizAction(
        room,
        { kind: 'guest', guestId: id },
        { kind: 'commit_stake', choice: 'normal' },
        online,
        t0 + 4600,
        rng,
      )
    }
    const ansStart = room.quiz!.round!.phaseStartedAt
    room.quiz!.round!.question = CHOICE_Q
    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length

    // Blefer locks wrong; Caller calls LAŽE! and then drops WITHOUT answering!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      ansStart + 1000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'call_bluff', blufferId: 'g1' },
      online,
      ansStart + 1500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      ansStart + 2000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      ansStart + 2500,
      rng,
    )

    // Caller (g2) disconnects -> round must NOT finalize immediately; caps to 5s reconnect grace!
    const afterDropOnline = new Set(['g1', 'g3', 'g4'])
    const dropRes = handleRoomPresenceChange(
      room,
      afterDropOnline,
      ansStart + 3000,
    )
    expect(dropRes.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.phaseEndsAt).toBe(
      ansStart + 3000 + TACTICAL_CONSTANTS.disconnectGraceMs,
    )

    // After grace expires -> finalize: Caller stays in denominator (1/3 < 50% -> Blefer fools room for +100!)
    tickRoomTimer(room, afterDropOnline, room.quiz!.round!.phaseEndsAt!, rng)
    expect(room.quiz!.round!.phase).toBe('reveal')
    expect(room.quiz!.round!.bluffOutcomes![0]!.succeeded).toBe(true)
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferDelta).toBe(100)
  })
})

describe('Classic isolation, late joiner, flavor lock & NIT fixes', () => {
  it('grants zero free hints in Classic mode, locks flavor during play, initializes late joiners, and fixes NITs', () => {
    const rng = seededRng(55)
    // 1) Classic mode solo Osvetnik pays full 25 pts for hint1
    const classic = makeRoom([{ name: 'Solo', flavor: 'papreni-osvetnik' }], {
      tacticalMode: false,
      questionCount: 5,
    })
    startRoomGame(classic.room, { kind: 'tv' }, classic.online, rng, 1000)
    expect(classic.room.quiz!.freeHintCharges!['g1']).toBeUndefined()
    stepToAnswering(classic.room, classic.online, 2000, rng)
    expect(
      handleQuizAction(
        classic.room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'buy_hint1' },
        classic.online,
        2500,
        rng,
      ).ok,
    ).toBe(true)
    expect(classic.room.players[0]!.points).toBe(
      QUIZ_SCORING.starterPoints - QUIZ_SHOP_COSTS.hint1,
    )

    // 2) Flavor is locked during play; late joiner in Tactical gets charges; solo Osvetnik gets overtime hints
    const tact = makeRoom([{ name: 'Solo', flavor: 'papreni-osvetnik' }], {
      tacticalMode: true,
      questionCount: 5,
    })
    startRoomGame(tact.room, { kind: 'tv' }, tact.online, rng, 1000)
    expect(setRoomPlayerFlavor(tact.room, 'g1', 'slani-kaos').ok).toBe(false)
    // Finish to scoreboard and continue_quiz -> solo Osvetnik gains overtime free hints
    handleQuizAction(
      tact.room,
      { kind: 'tv' },
      { kind: 'finish_game' },
      tact.online,
      2000,
      rng,
    )
    const beforeHints = tact.room.quiz!.freeHintCharges!['g1']!
    handleQuizAction(
      tact.room,
      { kind: 'tv' },
      { kind: 'continue_quiz', extraQuestions: 5 },
      tact.online,
      3000,
      rng,
    )
    expect(tact.room.quiz!.freeHintCharges!['g1']).toBeGreaterThan(beforeHints)

    const lateJoin = joinPlayer(tact.room, 'late-join-secret-000000', 'Late')
    expect(lateJoin.ok).toBe(true)
    if (lateJoin.ok) {
      expect(
        tact.room.quiz!.duploCharges![lateJoin.player.id],
      ).toBeGreaterThanOrEqual(1)
    }

    // 3) Solo wild estimate + Muljator copy still requires tolerance; Špricer 20-pt Duplo miss headline is BUST
    const est = makeRoom(
      [
        { name: 'Spric', flavor: 'hladni-spricer' },
        { name: 'Mulj', flavor: 'slatki-muljator' },
      ],
      { questionCount: 5, tacticalMode: true },
    )
    startRoomGame(est.room, { kind: 'tv' }, est.online, rng, 1000)
    const t3 = advanceRounds(est.room, est.online, 2, 2000, rng) // Q3 full
    est.room.players[0]!.points = 20
    tickRoomTimer(est.room, est.online, t3 + 4000, rng)
    handleQuizAction(
      est.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'duplo' },
      est.online,
      t3 + 4500,
      rng,
    )
    handleQuizAction(
      est.room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'commit_stake', choice: 'moc' },
      est.online,
      t3 + 4600,
      rng,
    )
    est.room.quiz!.round!.question = EST_Q
    const farVal =
      Math.abs(EST_Q.max - EST_Q.answer) > Math.abs(EST_Q.min - EST_Q.answer)
        ? EST_Q.max
        : EST_Q.min
    handleQuizAction(
      est.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', estimateValue: farVal },
      est.online,
      t3 + 5000,
      rng,
    )
    handleQuizAction(
      est.room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'copy_rival', targetId: 'g1' },
      est.online,
      t3 + 5500,
      rng,
    )
    expect(est.room.quiz!.round!.phase).toBe('reveal')
    expect(est.room.quiz!.round!.submissions['g1']!.correct).toBe(false)
    expect(est.room.quiz!.round!.submissions['g2']!.correct).toBe(false)
    expect(est.room.quiz!.round!.revealHeadline?.textHr).toContain('DUPLO PALO')
    expect(est.room.quiz!.round!.revealHeadline?.textEn).toContain(
      'DOUBLE BUST',
    )

    // 4) Classic skip_shield triggers anti-stall clamp at 75% (3/4 locked on 180s timer)
    const skipRoom = makeRoom(
      [
        { name: 'P1', flavor: 'ljuti-feferon' },
        { name: 'P2', flavor: 'hladni-spricer' },
        { name: 'P3', flavor: 'slani-kaos' },
        { name: 'P4', flavor: 'gorki-genijalac' },
      ],
      { tacticalMode: false, answerSec: 180, questionCount: 5 },
    )
    startRoomGame(skipRoom.room, { kind: 'tv' }, skipRoom.online, rng, 1000)
    stepToAnswering(skipRoom.room, skipRoom.online, 2000, rng)
    skipRoom.room.quiz!.round!.question = CHOICE_Q
    handleQuizAction(
      skipRoom.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: 0 },
      skipRoom.online,
      3000,
      rng,
    )
    handleQuizAction(
      skipRoom.room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: 0 },
      skipRoom.online,
      4000,
      rng,
    )
    handleQuizAction(
      skipRoom.room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'skip_shield' },
      skipRoom.online,
      5000,
      rng,
    )
    expect(skipRoom.room.quiz!.round!.antiStallClamped).toBe(true)
    expect(skipRoom.room.quiz!.round!.phaseEndsAt).toBe(35_000)
  })
})
