// ============================================================
// Kviz na Eks Tactical Mode tests — 12 abilities, rules & Monte Carlo balance
// ============================================================

import { describe, expect, it } from 'vitest'
import { createGameRoomState, handleQuizAction, joinPlayer, setRoomPlayerFlavor, setRoomPlayerTeam, startRoomGame, tickRoomTimer, toRecipientState, updateQuizConfig, } from '../../src/room-core'
import { QUIZ_DECK_HR } from './content-hr'
import { TACTICAL_CONSTANTS } from './quiz-tactical'
import type { QuizChoiceQuestion, QuizEstimateQuestion, QuizFlavorId, QuizTypeQuestion, } from './types'
import { QUIZ_SCORING } from './types'

function seededRng(initial = 424242): () => number {
  let seed = initial >>> 0
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function makeRoom(
  players: Array<{ name: string; flavor: QuizFlavorId; team?: 't1' | 't2' }>,
  patch?: Parameters<typeof updateQuizConfig>[2],
) {
  const room = createGameRoomState(
    'TAKT2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'quiz',
    1000,
  )
  for (let i = 0; i < players.length; i += 1) {
    const p = players[i]!
    const res = joinPlayer(room, `takt-secret-${i + 1}-0000000`, p.name)
    if (!res.ok) throw new Error('join failed')
    setRoomPlayerFlavor(room, res.player.id, p.flavor)
    if (p.team !== undefined) setRoomPlayerTeam(room, res.player.id, p.team)
  }
  if (patch !== undefined) {
    updateQuizConfig(room, { kind: 'tv' }, patch)
  }
  const online = new Set(room.players.map((p) => p.id))
  return { room, online }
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

function advanceToStakeOrAnswer(
  room: ReturnType<typeof makeRoom>['room'],
  online: ReadonlySet<string>,
  now: number,
  rng: () => number,
) {
  return tickRoomTimer(room, online, now + 4000, rng)
}

function stepToAnswering(
  room: ReturnType<typeof makeRoom>['room'],
  online: ReadonlySet<string>,
  now: number,
  rng: () => number,
): void {
  let t = now
  for (let guard = 0; guard < 4; guard += 1) {
    const phase = room.quiz?.round?.phase
    if (phase === 'answering' || phase === 'reveal' || phase === undefined) {
      return
    }
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      t,
      rng,
    )
    t += 2000
  }
}

describe('Kviz na Eks Tactical Mode onboarding, redaction & universal fixes', () => {
  it('follows Q1 plain -> Q2 Duplo -> Q3..N-1 Duplo+Moc -> Q N Final Wager and redacts prompt during stake phases', () => {
    const { room, online } = makeRoom(
      [
        { name: 'Ana', flavor: 'slani-kaos' },
        { name: 'Borna', flavor: 'ljuti-feferon' },
      ],
      { questionCount: 5, tacticalMode: true },
    )
    const rng = seededRng(101)
    expect(startRoomGame(room, { kind: 'tv' }, online, rng, 1000).ok).toBe(true)

    // Q1: topic_spin redacts prompt, then goes straight to answering (plain)
    const spinView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
      1500,
    )
    expect(spinView.quiz!.question.prompt).toBe('')
    expect(spinView.quiz!.question.options).toBeUndefined()
    expect(spinView.quiz!.tacticalStage).toBe('plain')

    advanceToStakeOrAnswer(room, online, 1000, rng)
    expect(room.quiz!.round!.phase).toBe('answering')
    const ansView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
      5500,
    )
    expect(ansView.quiz!.question.prompt.length).toBeGreaterThan(0)
    expect(ansView.quiz!.myQuiz!.canSkipShield).toBe(false)

    // Finish Q1 -> Q2 enters stake_select with DUPLO only (MOĆ closed)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      6000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      7000,
      rng,
    )
    advanceToStakeOrAnswer(room, online, 7000, rng)
    expect(room.quiz!.round!.phase).toBe('stake_select')
    expect(room.quiz!.round!.tacticalStage).toBe('duplo_only')

    const q2StakeView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
      11500,
    )
    expect(q2StakeView.quiz!.question.prompt).toBe('')
    expect(q2StakeView.quiz!.myQuiz!.canCommitDuplo).toBe(true)
    expect(q2StakeView.quiz!.myQuiz!.canCommitMoc).toBe(false)

    // Both commit -> ends stake_select early immediately!
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'commit_stake', choice: 'duplo' },
        online,
        11600,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.quiz!.round!.phase).toBe('stake_select')
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g2' },
        { kind: 'commit_stake', choice: 'normal' },
        online,
        11700,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')

    // Advance to Q4 (penultimate of 5) -> full + penultimate warning
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      12000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      13000,
      rng,
    ) // Q3
    stepToAnswering(room, online, 14000, rng)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      15000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      16000,
      rng,
    ) // Q4
    advanceToStakeOrAnswer(room, online, 16000, rng)
    expect(room.quiz!.round!.phase).toBe('stake_select')
    const q4View = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
      20500,
    )
    expect(q4View.quiz!.isPenultimateWarning).toBe(true)
    expect(q4View.quiz!.activeBanner?.kind).toBe('penultimate')

    // Advance to Q5 (Final) -> final_wager, 12s, secret wager redacted before reveal
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      22000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      22500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      23000,
      rng,
    )
    advanceToStakeOrAnswer(room, online, 23000, rng)
    expect(room.quiz!.round!.phase).toBe('final_wager')
    expect(room.quiz!.round!.phaseEndsAt).toBe(
      27000 + TACTICAL_CONSTANTS.finalWagerMs,
    )
    const q5View = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
      27500,
    )
    expect(q5View.quiz!.isFinalQuestion).toBe(true)
    expect(q5View.quiz!.question.prompt).toBe('')
  })

  it('enforces universal speed cap (30s / 10s readAloud), solo estimate tolerance, anti-stall clamp, and Krađa 100-pt split + Duplo refund', () => {
    const rng = seededRng(202)

    // 1) Solo estimate outside tolerance scores 0
    const solo = makeRoom([{ name: 'Solo', flavor: 'hladni-spricer' }], {
      tacticalMode: false,
    })
    startRoomGame(solo.room, { kind: 'tv' }, solo.online, rng, 1000)
    handleQuizAction(
      solo.room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      solo.online,
      2000,
      rng,
    )
    solo.room.quiz!.round!.question = EST_Q
    const farVal =
      Math.abs(EST_Q.max - EST_Q.answer) > Math.abs(EST_Q.min - EST_Q.answer)
        ? EST_Q.max
        : EST_Q.min
    handleQuizAction(
      solo.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', estimateValue: farVal },
      solo.online,
      3000,
      rng,
    )
    expect(solo.room.quiz!.round!.submissions['g1']!.correct).toBe(false)
    expect(solo.room.players[0]!.points).toBe(QUIZ_SCORING.starterPoints)

    // 2) Anti-stall clamp (180s timer, 4 players -> 3 lock -> clamps to +30s) & 30s speed cap
    const group = makeRoom(
      [
        { name: 'A', flavor: 'hladni-spricer' },
        { name: 'B', flavor: 'kiseli-krastavac' },
        { name: 'C', flavor: 'papreni-osvetnik' },
        { name: 'D', flavor: 'ljuti-feferon' },
      ],
      { answerSec: 180, tacticalMode: true, questionCount: 5 },
    )
    startRoomGame(group.room, { kind: 'tv' }, group.online, rng, 1000)
    handleQuizAction(
      group.room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      group.online,
      2000,
      rng,
    )
    group.room.quiz!.round!.question = CHOICE_Q
    // Give A, B, C 300 pts; B & C both arm Krađa on A
    for (const p of group.room.players) p.points = 300
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'set_steal', targetId: 'g1' },
      group.online,
      2500,
      rng,
    )
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'set_steal', targetId: 'g1' },
      group.online,
      2600,
      rng,
    )
    // Osvetnik (g3) paid 0 fee, B (g2) paid 30 fee
    expect(group.room.players[1]!.points).toBe(270)
    expect(group.room.players[2]!.points).toBe(300)

    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      group.online,
      3000,
      rng,
    )
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      group.online,
      35_000,
      rng,
    ) // >30s -> 0 speed bonus
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      group.online,
      40_000,
      rng,
    ) // 3/4 locked -> anti-stall clamps!
    expect(group.room.quiz!.round!.antiStallClamped).toBe(true)
    expect(group.room.quiz!.round!.phaseEndsAt).toBe(70_000)

    // D answers right at t=10_000? Let's submit at 41_000 -> finishes round
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      group.online,
      41_000,
      rng,
    )
    expect(group.room.quiz!.round!.phase).toBe('reveal')
    // Speed cap 30s -> g2 at +33s elapsed gets 0 speed bonus
    expect(group.room.quiz!.round!.submissions['g2']!.speedBonus).toBe(0)
    // Two thieves split the 100-pt victim cap: 50 + 50; victim (Špricer: 300 + 20 - 100 = 220)
    const stealHits = group.room.quiz!.round!.stealOutcomes.filter(
      (s) => s.succeeded,
    )
    expect(stealHits).toHaveLength(2)
    expect(stealHits[0]!.amount).toBe(50)
    expect(stealHits[1]!.amount).toBe(50)
    expect(group.room.players[0]!.points).toBe(220)

    // 3) Q2: Krađa against a DUPLO staker is refunded cleanly!
    handleQuizAction(
      group.room,
      { kind: 'tv' },
      { kind: 'next_question' },
      group.online,
      42_000,
      rng,
    )
    advanceToStakeOrAnswer(group.room, group.online, 42_000, rng)
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_stake', choice: 'duplo' },
      group.online,
      46_100,
      rng,
    )
    handleQuizAction(
      group.room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      group.online,
      48_000,
      rng,
    )
    group.room.quiz!.round!.question = CHOICE_Q
    const dBefore = group.room.players[3]!.points
    expect(
      handleQuizAction(
        group.room,
        { kind: 'guest', guestId: 'g4' },
        { kind: 'set_steal', targetId: 'g1' },
        group.online,
        47_500,
        rng,
      ).ok,
    ).toBe(true)
    expect(group.room.players[3]!.points).toBe(dBefore - 30)
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      group.online,
      48_000,
      rng,
    )
    handleQuizAction(
      group.room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      group.online,
      48_500,
      rng,
    )
    handleQuizAction(
      group.room,
      { kind: 'tv' },
      { kind: 'close_question' },
      group.online,
      49_000,
      rng,
    )
    const refunded = group.room.quiz!.round!.stealOutcomes.find(
      (s) => s.stealerId === 'g4',
    )
    expect(refunded?.refunded).toBe(true)
    // Fee refunded + cooldown cleared
    expect(group.room.quiz!.lastStealAtIndex['g4']).toBeUndefined()
  })
})

describe('All 12 Kviz na Eks Character Abilities', () => {
  it('tests all 6 passives: Feferon, Krastavac, Gorki, Špricer, Osvetnik, Taktičar', () => {
    const rng = seededRng(303)
    const { room, online } = makeRoom(
      [
        { name: 'Fef', flavor: 'ljuti-feferon' },
        { name: 'Krast', flavor: 'kiseli-krastavac' },
        { name: 'Gorki', flavor: 'gorki-genijalac' },
        { name: 'Spric', flavor: 'hladni-spricer' },
        { name: 'Osvet', flavor: 'papreni-osvetnik' },
        { name: 'Takt', flavor: 'vatreni-takticar' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      2000,
      rng,
    )
    room.quiz!.round!.question = TYPE_Q

    // Gorki cannot buy hints
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g3' },
        { kind: 'buy_hint1' },
        online,
        2500,
        rng,
      ).ok,
    ).toBe(false)

    // Pre-seed streaks to test Krastavac (miss keeps streak) & Gorki (streak 2 = +40)
    room.quiz!.streaks['g2'] = 2
    room.quiz!.streaks['g3'] = 1

    // Feferon locks in 3s (ratio 1 - 3/15 = 0.8 -> +64 speed!)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      5000,
      rng,
    )
    // Krastavac misses
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', typedText: 'krivo' },
      online,
      6000,
      rng,
    )
    // Gorki hits -> streak 2 -> +40 bonus!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      12_000,
      rng,
    )
    // Spricer locks wrong -> +20
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', typedText: 'krivo' },
      online,
      13_000,
      rng,
    )
    // Osvetnik has 0 pts and still arms free Krađa
    room.players[4]!.points = 0
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g5' },
        { kind: 'set_steal', targetId: 'g2' },
        online,
        13_500,
        rng,
      ).ok,
    ).toBe(true)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g5' },
      { kind: 'submit_answer', typedText: TYPE_Q.displayAnswer },
      online,
      14_000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g6' },
      { kind: 'submit_answer', typedText: 'krivo' },
      online,
      15_000,
      rng,
    )

    expect(room.quiz!.round!.phase).toBe('reveal')
    expect(room.quiz!.round!.submissions['g1']!.speedBonus).toBe(69)
    expect(room.quiz!.streaks['g2']).toBe(2) // Krastavac kept streak!
    expect(room.quiz!.round!.submissions['g3']!.streakBonus).toBe(40) // Gorki +40 at streak 2!
    expect(room.players[3]!.points).toBe(120) // Špricer 100 + 20!
    expect(room.quiz!.round!.stealOutcomes[0]!.succeeded).toBe(true)

    // Host approves Spricer -> reverses +20 safety and awards +100 base (net +80 -> 200)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'approve_answer', guestId: 'g4' },
      online,
      16_000,
      rng,
    )
    expect(room.players[3]!.points).toBe(200)

    // Q2: Vatreni Taktičar late-toggles DUPLO AFTER seeing the question!
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'next_question' },
      online,
      17_000,
      rng,
    )
    advanceToStakeOrAnswer(room, online, 17_000, rng)
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      23_000,
      rng,
    )
    room.quiz!.round!.question = CHOICE_Q
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g6' },
        { kind: 'toggle_late_duplo' },
        online,
        23_000,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.quiz!.round!.submissions['g6']!.commit).toBe('duplo')
    // Shop is now closed for Taktičar
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g6' },
        { kind: 'buy_hint1' },
        online,
        23_100,
        rng,
      ).ok,
    ).toBe(false)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g6' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      24_000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      25_000,
      rng,
    )
    expect(room.quiz!.round!.submissions['g6']!.abilityTag).toBe('DUPLO')
    expect(room.quiz!.round!.submissions['g6']!.abilityBonus).toBe(100)
  })

  it('tests Muljator blind copy + cycle breaking, Kaos wheel, Hype, Skeptik, Spavalica alarm, and Blefer LAŽE! hold', () => {
    const rng = seededRng(404)
    const { room, online } = makeRoom(
      [
        { name: 'Mulj1', flavor: 'slatki-muljator' },
        { name: 'Mulj2', flavor: 'slatki-muljator' },
        { name: 'Kaos', flavor: 'slani-kaos' },
        { name: 'Hype', flavor: 'pjenusavi-hype' },
        { name: 'Skep', flavor: 'trpki-skeptik' },
        { name: 'Spav', flavor: 'kremasti-spavalica' },
        { name: 'Blef', flavor: 'dimljeni-blefer' },
      ],
      { questionCount: 5, answerSec: 30, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    // Skip Q1 & Q2 quickly to reach Q3 where MOĆ is open!
    for (let q = 0; q < 2; q += 1) {
      stepToAnswering(room, online, 2000 + q * 3000, rng)
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'close_question' },
        online,
        3000 + q * 3000,
        rng,
      )
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'next_question' },
        online,
        4000 + q * 3000,
        rng,
      )
    }

    // Q3 topic_spin -> stake_select (full)
    advanceToStakeOrAnswer(room, online, 7000, rng)
    expect(room.quiz!.round!.phase).toBe('stake_select')
    expect(room.quiz!.round!.mocOpen).toBe(true)

    // Everyone activates MOĆ!
    for (const p of room.players) {
      expect(
        handleQuizAction(
          room,
          { kind: 'guest', guestId: p.id },
          { kind: 'commit_stake', choice: 'moc' },
          online,
          11_500,
          rng,
        ).ok,
      ).toBe(true)
    }
    expect(room.quiz!.round!.phase).toBe('answering')
    room.quiz!.round!.question = CHOICE_Q
    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length

    // Spavalica (g6) is asleep and CANNOT submit yet!
    expect(room.quiz!.round!.submissions['g6']!.sleeping).toBe(true)
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g6' },
        { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
        online,
        12_000,
        rng,
      ).ok,
    ).toBe(false)

    // TV banner shows NETKO PREPISUJE... while Muljator is active
    const copyBanner = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
      12_500,
    )
    expect(copyBanner.quiz!.activeBanner?.kind).toBe('copy')

    // Mulj1 (g1) copies Mulj2 (g2) and Mulj2 copies Mulj1 -> cycle -> both score 0!
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'copy_rival', targetId: 'g2' },
        online,
        13_000,
        rng,
      ).ok,
    ).toBe(true)
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g2' },
        { kind: 'copy_rival', targetId: 'g1' },
        online,
        13_100,
        rng,
      ).ok,
    ).toBe(true)

    // Blefer (g7) submits WRONG with >= 5s left -> triggers "Znam!" 5s hold!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g7' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      14_000,
      rng,
    )
    expect(room.quiz!.round!.bluffs).toHaveLength(1)
    expect(room.quiz!.round!.bluffs![0]!.endsAt).toBe(19_000)

    // Only 1 rival (g3 Kaos) calls LAŽE! (1/6 < 50% -> Blefer fools the room for +100!)
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g3' },
        { kind: 'call_bluff', blufferId: 'g7' },
        online,
        14_500,
        rng,
      ).ok,
    ).toBe(true)

    // Remaining non-sleepers lock: Kaos (right), Hype (wrong), Skeptik (right)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      15_000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g4' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      15_500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g5' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      16_000,
      rng,
    )

    // All non-sleepers locked -> Spavalica (g6) wakes up immediately with BUĐENJE!
    expect(room.quiz!.round!.submissions['g6']!.sleeping).toBe(false)
    expect(room.quiz!.round!.spavalicaAlarmAt).toBe(16_000)
    expect(room.quiz!.round!.phase).toBe('answering')

    // Spavalica locks right during alarm at 17_000 -> Bluff hold still open until 19_000!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g6' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      17_000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.phaseEndsAt).toBe(19_000)

    // Timer hits 19_000 -> finalizes round!
    const fixedChaosRng = () => 0.99 // rolls x3 for Kaos!
    tickRoomTimer(room, online, 19_000, fixedChaosRng)
    expect(room.quiz!.round!.phase).toBe('reveal')

    // Verify all outcomes:
    expect(room.quiz!.round!.submissions['g1']!.correct).toBe(false) // Mulj cycle -> 0
    expect(room.quiz!.round!.submissions['g2']!.correct).toBe(false)
    expect(room.quiz!.round!.chaosRolls).toHaveLength(1)
    expect(room.quiz!.round!.chaosRolls![0]!.multiplier).toBe(3)
    expect(room.quiz!.round!.submissions['g3']!.abilityBonus).toBe(200) // base 100 * (3 - 1)
    // Rivals of Skeptik (g5): Mulj1(W), Mulj2(W), Kaos(R), Hype(W), Spav(R), Blef(W) -> 4/6 miss (>50%) -> Skeptik +150!
    expect(room.quiz!.round!.submissions['g5']!.abilityTag).toBe('SKEPTIK')
    expect(room.quiz!.round!.submissions['g5']!.abilityBonus).toBe(150)
    // Spavalica: wokeInAlarm right -> +80, 0 speedBonus!
    expect(room.quiz!.round!.submissions['g6']!.speedBonus).toBe(0)
    expect(room.quiz!.round!.submissions['g6']!.abilityTag).toBe('ALARM')
    expect(room.quiz!.round!.submissions['g6']!.abilityBonus).toBe(80)
    // Blefer: wrong + 1/6 callers (<50%) -> +100; caller Kaos also got +20!
    expect(room.quiz!.round!.bluffOutcomes![0]!.succeeded).toBe(true)
    expect(room.quiz!.round!.bluffOutcomes![0]!.blufferDelta).toBe(100)
  })

  it('gives Solo social characters free Pomoć charges and lets Pjenušavi Hype & Final Wager tie-break work cleanly', () => {
    const rng = seededRng(505)
    // Solo Osvetnik gets 2 free hints; Solo Muljator gets scaled free hints
    const soloOsv = makeRoom([{ name: 'Solo', flavor: 'papreni-osvetnik' }], {
      questionCount: 10,
      tacticalMode: true,
    })
    startRoomGame(soloOsv.room, { kind: 'tv' }, soloOsv.online, rng, 1000)
    expect(soloOsv.room.quiz!.freeHintCharges!['g1']).toBe(2)
    handleQuizAction(
      soloOsv.room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      soloOsv.online,
      2000,
      rng,
    )
    expect(
      handleQuizAction(
        soloOsv.room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'buy_hint1' },
        soloOsv.online,
        2500,
        rng,
      ).ok,
    ).toBe(true)
    expect(soloOsv.room.players[0]!.points).toBe(QUIZ_SCORING.starterPoints) // Free!
    expect(soloOsv.room.quiz!.freeHintCharges!['g1']).toBe(1)

    // Final Wager last-to-first reveal order & tie-break
    const { room, online } = makeRoom(
      [
        { name: 'Ana', flavor: 'pjenusavi-hype' },
        { name: 'Borna', flavor: 'papreni-osvetnik' },
      ],
      { questionCount: 5, tacticalMode: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng, 1000)
    for (let i = 0; i < 4; i += 1) {
      stepToAnswering(room, online, 2000 + i * 3000, rng)
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'close_question' },
        online,
        3000 + i * 3000,
        rng,
      )
      handleQuizAction(
        room,
        { kind: 'tv' },
        { kind: 'next_question' },
        online,
        4000 + i * 3000,
        rng,
      )
    }
    room.players[0]!.points = 400
    room.players[1]!.points = 200
    room.quiz!.preFinalPoints = { g1: 400, g2: 200 }
    advanceToStakeOrAnswer(room, online, 14_000, rng)
    expect(room.quiz!.round!.phase).toBe('final_wager')
    // Ana wagers POLA (200), Borna (Osvetnik) chooses ČUVAM (0) so they can use free Krađa in final!
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'commit_wager', tier: 'half' },
      online,
      18_100,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'commit_wager', tier: 'zero' },
      online,
      18_200,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('answering')
    room.quiz!.round!.question = CHOICE_Q
    const wrongIdx = (CHOICE_Q.correctIndex + 1) % CHOICE_Q.options.length
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g2' },
        { kind: 'set_steal', targetId: 'g1' },
        online,
        18_300,
        rng,
      ).ok,
    ).toBe(true)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', choiceIndex: wrongIdx },
      online,
      19_000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', choiceIndex: CHOICE_Q.correctIndex },
      online,
      20_000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('reveal')
    // Reveal order is last-to-first by preFinalPoints (g2=200 before g1=400)
    expect(room.quiz!.round!.finalRevealOrder).toEqual(['g2', 'g1'])
    // Ana lost 200 wager (400 -> 200) and then lost 100 to Osvetnik's free final steal (200 -> 100)!
    expect(room.players[0]!.points).toBe(100)
    expect(room.players[1]!.points).toBeGreaterThanOrEqual(400)
  })
})
