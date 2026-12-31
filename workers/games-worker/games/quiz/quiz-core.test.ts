// ============================================================
// Kviz na Eks unit tests — 5 formats, Croatian fuzzy match, hints, Krađa, teams
// ============================================================

import { describe, expect, it } from 'vitest'
import { addRoomCustomQuizQuestion, createGameRoomState, handleQuizAction, joinPlayer, removeRoomCustomQuizQuestion, setRoomPlayerFlavor, setRoomPlayerTeam, startRoomGame, tickRoomTimer, toRecipientState, updateQuizConfig, } from '../../src/room-core'
import { QUIZ_DECK_HR } from './content-hr'
import { QUIZ_FLAVORS } from './flavors'
import { buildLetterMask, matchesTypedAnswer } from './fuzzy-match'
import { buildQuestionPool } from './quiz-core'
import { QUIZ_PRESETS } from './topics'
import type { QuizChoiceQuestion, QuizEstimateQuestion, QuizTypeQuestion, } from './types'
import { DEFAULT_QUIZ_CONFIG, QUIZ_SCORING, QUIZ_SHOP_COSTS } from './types'
import { QUIZ_VISUALS } from './visuals'
import { QUIZ_VOICE_DEMO_IDS, quizVoiceDurationMs } from './voice-demo'

function fixedRng(): () => number {
  let seed = 1337
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function makeQuizRoom(playerNames: string[]) {
  const room = createGameRoomState(
    'KVIZ2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'quiz',
    1000,
  )
  for (let i = 0; i < playerNames.length; i += 1) {
    joinPlayer(room, `quiz-secret-player-${i + 1}-0000`, playerNames[i]!)
  }
  const online = new Set(room.players.map((p) => p.id))
  return { room, online }
}

describe('Kviz na Eks deck, flavors & fuzzy matcher', () => {
  it('ships 12 flavors, 11 topics, 7 presets, and 154 clean Croatian questions across all 5 formats', () => {
    expect(QUIZ_FLAVORS).toHaveLength(12)
    expect(QUIZ_DECK_HR.topics).toHaveLength(11)
    expect(QUIZ_PRESETS).toHaveLength(7)
    expect(QUIZ_DECK_HR.questions).toHaveLength(154)
    const topicIds = new Set(QUIZ_DECK_HR.topics.map((t) => t.id))
    const seenIds = new Set<string>()
    const kindCounts: Record<string, number> = {}
    for (const q of QUIZ_DECK_HR.questions) {
      expect(seenIds.has(q.id)).toBe(false)
      seenIds.add(q.id)
      expect(topicIds.has(q.topicId)).toBe(true)
      expect(q.prompt).not.toContain('—')
      expect(q.prompt).not.toContain('!')
      expect(q.explanation).not.toContain('—')
      expect(q.explanation).not.toContain('!')
      expect(q.hints[0].trim().length).toBeGreaterThan(4)
      expect(q.hints[1].trim().length).toBeGreaterThan(4)
      expect(q.hints[0]).not.toContain('—')
      expect(q.hints[1]).not.toContain('—')
      expect(q.explanation.trim().length).toBeGreaterThan(4)
      kindCounts[q.kind] = (kindCounts[q.kind] ?? 0) + 1
      if (q.kind === 'choice' || q.kind === 'two_lies') {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(q.options.length)
        for (const opt of q.options) {
          expect(opt).not.toContain('—')
        }
      } else if (q.kind === 'image') {
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(q.options.length)
        if (q.visualId !== undefined) {
          expect(QUIZ_VISUALS[q.visualId]).toBeDefined()
        }
      } else if (q.kind === 'estimate') {
        expect(q.answer).toBeGreaterThanOrEqual(q.min)
        expect(q.answer).toBeLessThanOrEqual(q.max)
      } else if (q.kind === 'type') {
        expect(q.accepted.length).toBeGreaterThanOrEqual(1)
        expect(matchesTypedAnswer(q.displayAnswer, q.accepted)).toBe(true)
      }
    }
    expect(kindCounts['choice']).toBeGreaterThanOrEqual(45)
    expect(kindCounts['two_lies']).toBeGreaterThanOrEqual(12)
    expect(kindCounts['estimate']).toBeGreaterThanOrEqual(15)
    expect(kindCounts['type']).toBeGreaterThanOrEqual(10)
    expect(kindCounts['image']).toBeGreaterThanOrEqual(11)

    const oliver = QUIZ_DECK_HR.questions.find((q) => q.id === 'q-pop-3')
    expect(oliver).toBeDefined()
    expect(oliver!.prompt.toLowerCase()).not.toContain('dovršite stih')
  })

  it('filters question pools cleanly across all 6 party presets with safe fallback', () => {
    const allPool = buildQuestionPool({ ...DEFAULT_QUIZ_CONFIG, preset: 'all' })
    const partyPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'party_fun',
    })
    const croatiaPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'croatia',
    })
    const hardPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'hard',
    })
    const worldPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'world_history',
    })
    const estPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'estimates',
    })
    const voicePool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'voice_demo',
    })
    expect(allPool.length).toBe(154)
    expect(partyPool.length).toBeGreaterThanOrEqual(70)
    expect(croatiaPool.length).toBeGreaterThanOrEqual(80)
    expect(hardPool.length).toBe(40)
    expect(worldPool.length).toBeGreaterThanOrEqual(45)
    expect(estPool.length).toBeGreaterThanOrEqual(20)
    expect(estPool.every((q) => q.kind === 'estimate')).toBe(true)
    expect(voicePool.length).toBe(12)
    expect(QUIZ_VOICE_DEMO_IDS).toHaveLength(12)
    expect(new Set(voicePool.map((q) => q.kind)).size).toBe(5)

    // Preset + topic with zero intersection falls back cleanly instead of returning empty
    const fallbackPool = buildQuestionPool({
      ...DEFAULT_QUIZ_CONFIG,
      preset: 'estimates',
      selectedTopicIds: ['hrana-pice'],
    })
    expect(fallbackPool.length).toBeGreaterThan(0)
  })

  it('matches Croatian diacritics, đ/dj/d folding, and small typos fairly', () => {
    expect(matchesTypedAnswer('cevapi', ['ćevapi'])).toBe(true)
    expect(matchesTypedAnswer('Đakovo', ['Đakovo'])).toBe(true)
    expect(matchesTypedAnswer('Djakovo', ['Đakovo'])).toBe(true)
    expect(matchesTypedAnswer('Dakovo', ['Đakovo'])).toBe(true)
    expect(matchesTypedAnswer('Sibenik!', ['Šibenik'])).toBe(true)
    expect(matchesTypedAnswer('Dubrvnik', ['Dubrovnik'])).toBe(true)
    expect(matchesTypedAnswer('Zagreb', ['Split'])).toBe(false)
    expect(buildLetterMask('Kravata')).toBe('K _ _ _ _ _ a')
  })
})

describe('Kviz na Eks state machine', () => {
  it('redacts answers and other players submissions before reveal and auto-reveals when everyone locks', () => {
    const { room, online } = makeQuizRoom(['Ana', 'Borna'])
    const rng = fixedRng()
    const started = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
      rng,
      10_000,
    )
    expect(started.ok).toBe(true)
    expect(room.phase).toBe('playing')
    expect(room.players[0]!.points).toBe(QUIZ_SCORING.starterPoints)
    expect(room.quiz!.round!.phase).toBe('topic_spin')

    // Tick past topic_spin -> answering
    const tick1 = tickRoomTimer(room, online, 14_000, rng)
    expect(tick1.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')

    // TV & player views before reveal must strip answers and rows
    const tvBefore = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(tvBefore.quiz!.question.correctIndex).toBeUndefined()
    expect(tvBefore.quiz!.question.correctAnswerDisplay).toBeUndefined()
    expect(tvBefore.quiz!.question.explanation).toBeUndefined()
    expect(tvBefore.quiz!.answerRows).toEqual([])
    expect(tvBefore.quiz!.stealOutcomes).toEqual([])

    // Force a known choice question to test exact answer & 50/50 hint
    const choiceQ = QUIZ_DECK_HR.questions.find(
      (q): q is QuizChoiceQuestion => q.kind === 'choice',
    )!
    room.quiz!.round!.question = choiceQ

    // Ana buys Hint 1 (50/50) and Hint 2
    const h1 = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'buy_hint1' },
      online,
      15_000,
      rng,
    )
    expect(h1.ok).toBe(true)
    expect(room.players[0]!.points).toBe(
      QUIZ_SCORING.starterPoints - QUIZ_SHOP_COSTS.hint1,
    )
    const anaView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(anaView.quiz!.myQuiz!.hintsUnlocked).toHaveLength(1)
    expect(anaView.quiz!.myQuiz!.eliminatedIndices).toHaveLength(2)
    expect(
      anaView.quiz!.myQuiz!.eliminatedIndices.includes(choiceQ.correctIndex),
    ).toBe(false)

    // Cannot submit an eliminated option
    const badPick = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      {
        kind: 'submit_answer',
        choiceIndex: anaView.quiz!.myQuiz!.eliminatedIndices[0],
      },
      online,
      15_500,
      rng,
    )
    expect(badPick.ok).toBe(false)

    // Borna cannot see Ana's hints
    const bornaView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g2',
    )
    expect(bornaView.quiz!.myQuiz!.hintsUnlocked).toEqual([])

    // Ana picks correct, Borna picks wrong -> auto-reveals immediately!
    const wrongIdx = (choiceQ.correctIndex + 1) % choiceQ.options.length
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'submit_answer', choiceIndex: choiceQ.correctIndex },
        online,
        16_000,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')

    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g2' },
        { kind: 'submit_answer', choiceIndex: wrongIdx },
        online,
        17_000,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.quiz!.round!.phase).toBe('reveal')

    const tvReveal = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(tvReveal.quiz!.question.correctIndex).toBe(choiceQ.correctIndex)
    expect(tvReveal.quiz!.question.explanation).toBe(choiceQ.explanation)
    expect(tvReveal.quiz!.answerRows).toHaveLength(2)
    expect(room.players[0]!.points).toBeGreaterThan(QUIZ_SCORING.starterPoints)
    expect(room.players[0]!.roundsWon).toBe(1)
  })

  it('supports waitForRead pause, closest estimate scoring, and skip shield streak protection', () => {
    const { room, online } = makeQuizRoom(['Ana', 'Borna', 'Cora'])
    const rng = fixedRng()
    updateQuizConfig(
      room,
      { kind: 'guest', guestId: 'g1' },
      {
        waitForRead: true,
        answerSec: 45,
        questionCount: 5,
        tacticalMode: false,
      },
    )
    startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, rng, 1000)
    // Topic spin -> reading (not answering!)
    tickRoomTimer(room, online, 5000, rng)
    expect(room.quiz!.round!.phase).toBe('reading')
    expect(room.quiz!.round!.phaseEndsAt).toBeNull()

    // Host starts timer -> answering
    const startAns = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      6000,
      rng,
    )
    expect(startAns.ok).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')
    expect(room.quiz!.round!.phaseEndsAt).toBe(51_000)

    // Inject estimate question & give Cora an existing streak of 2
    const estQ = QUIZ_DECK_HR.questions.find(
      (q): q is QuizEstimateQuestion => q.kind === 'estimate',
    )!
    room.quiz!.round!.question = estQ
    room.quiz!.streaks['g3'] = 2

    // Ana submits exact answer, Borna submits far value, Cora uses skip shield
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', estimateValue: estQ.answer },
      online,
      10_000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', estimateValue: estQ.max },
      online,
      11_000,
      rng,
    )
    const shield = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g3' },
      { kind: 'skip_shield' },
      online,
      12_000,
      rng,
    )
    expect(shield.ok).toBe(true)
    expect(room.quiz!.round!.phase).toBe('reveal')
    expect(room.quiz!.round!.closestEstimateGuestIds).toEqual(['g1'])
    expect(room.players[0]!.points).toBe(
      QUIZ_SCORING.starterPoints + QUIZ_SCORING.estimateWinner,
    )
    // Cora kept her streak of 2 intact and paid only the shield cost
    expect(room.quiz!.streaks['g3']).toBe(2)
    expect(room.players[2]!.points).toBe(
      QUIZ_SCORING.starterPoints - QUIZ_SHOP_COSTS.skipShield,
    )
  })

  it('resolves Krađa wager steals, enforces cooldown, and refunds on host Priznaj override', () => {
    const { room, online } = makeQuizRoom(['Ana', 'Borna'])
    const rng = fixedRng()
    startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, rng, 1000)
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      2000,
      rng,
    )

    // Use a typed question
    const typeQ = QUIZ_DECK_HR.questions.find(
      (q): q is QuizTypeQuestion => q.kind === 'type',
    )!
    room.quiz!.round!.question = typeQ

    // Ana arms Krađa on Borna (-30) and buys Hint 1 + Hint 2 to inspect letterMask
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'set_steal', targetId: 'g2' },
        online,
        2500,
        rng,
      ).ok,
    ).toBe(true)
    // Ana has 70 pts left -> buys Hint 1 (-25 -> 45), cannot buy Hint 2 (-50)
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'buy_hint1' },
        online,
        2600,
        rng,
      ).ok,
    ).toBe(true)
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'buy_hint2' },
        online,
        2700,
        rng,
      ).ok,
    ).toBe(false)

    // Ana submits exact answer, Borna submits creative synonym that fuzzy matcher rejects
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', typedText: typeQ.displayAnswer },
      online,
      3000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g2' },
      { kind: 'submit_answer', typedText: 'neki potpuno drugi sinonim' },
      online,
      3500,
      rng,
    )

    expect(room.quiz!.round!.phase).toBe('reveal')
    expect(room.quiz!.round!.stealOutcomes).toHaveLength(1)
    expect(room.quiz!.round!.stealOutcomes[0]!.succeeded).toBe(true)
    expect(room.quiz!.round!.stealOutcomes[0]!.amount).toBe(100)
    expect(room.players[1]!.points).toBe(0)
    expect(room.players[0]!.guessesCorrect).toBe(1)

    const anaBeforeOverride = room.players[0]!.points

    // Host clicks "Priznaj" for Borna -> Borna gets +100 base + 100 stolen refunded back!
    const approved = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'approve_answer', guestId: 'g2' },
      online,
      4000,
      rng,
    )
    expect(approved.ok).toBe(true)
    expect(room.quiz!.round!.stealOutcomes[0]!.succeeded).toBe(false)
    expect(room.players[0]!.points).toBe(anaBeforeOverride - 100)
    expect(room.players[1]!.points).toBe(200)

    // Advance to next question -> Q2 topic_spin -> stake_select -> answering
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'next_question' },
      online,
      5000,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      5500,
      rng,
    )
    handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'start_answering' },
      online,
      7500,
      rng,
    )
    const anaNextView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(anaNextView.quiz!.myQuiz!.stealCooldownLeft).toBe(2)
    expect(anaNextView.quiz!.myQuiz!.canSteal).toBe(false)
  })

  it('supports flavor selection, custom questions first, team mode standings, and full finish to scoreboard', () => {
    const { room, online } = makeQuizRoom(['Ana', 'Borna', 'Cora', 'Dario'])
    const rng = fixedRng()
    expect(setRoomPlayerFlavor(room, 'g1', 'vatreni-takticar').ok).toBe(true)
    expect(room.players[0]!.flavorId).toBe('vatreni-takticar')
    expect(setRoomPlayerTeam(room, 'g1', 't1').ok).toBe(true)
    expect(setRoomPlayerTeam(room, 'g2', 't2').ok).toBe(true)

    updateQuizConfig(
      room,
      { kind: 'guest', guestId: 'g1' },
      { teamMode: true, questionCount: 5, preset: 'party_fun' },
    )
    expect(room.quizConfig.preset).toBe('party_fun')
    expect(
      addRoomCustomQuizQuestion(
        room,
        { kind: 'guest', guestId: 'g1' },
        {
          kind: 'type',
          prompt: 'Kako se zove naš pas iz kvarta?',
          answerText: 'Reks, Rex',
          hint: 'Zvuči kao policijski pas iz serije.',
        },
      ).ok,
    ).toBe(true)
    expect(room.quizConfig.customQuestions).toHaveLength(1)

    startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, rng, 1000)
    // Auto-balanced teams for Cora & Dario
    expect(room.players[2]!.teamId).not.toBeNull()
    expect(room.players[3]!.teamId).not.toBeNull()
    // Custom question drawn first
    expect(room.quiz!.round!.topicId).toBe('custom')
    expect(room.quiz!.round!.question.kind).toBe('type')

    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(view.quiz!.teamStandings.length).toBe(2)

    // Finish early -> scoreboard
    expect(
      handleQuizAction(
        room,
        { kind: 'guest', guestId: 'g1' },
        { kind: 'finish_game' },
        online,
        2000,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.phase).toBe('scoreboard')

    // Removing custom question back in lobby
    room.phase = 'lobby'
    const cqId = room.quizConfig.customQuestions[0]!.id
    expect(
      removeRoomCustomQuizQuestion(room, { kind: 'guest', guestId: 'g1' }, cqId)
        .ok,
    ).toBe(true)
    expect(room.quizConfig.customQuestions).toHaveLength(0)
  })

  it('auto-advances reveal after voiceover duration + buffer and lets the host hold_reveal', () => {
    const { room, online } = makeQuizRoom(['Ana'])
    const rng = fixedRng()
    const cfgRes = updateQuizConfig(
      room,
      { kind: 'guest', guestId: 'g1' },
      {
        preset: 'voice_demo',
        voiceHost: true,
        waitForRead: true,
        autoAdvanceSec: 8,
        questionCount: 5,
      },
    )
    expect(cfgRes.ok).toBe(true)
    expect(room.quizConfig.voiceHost).toBe(true)
    expect(room.quizConfig.autoAdvanceSec).toBe(8)

    startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, rng, 1000)
    // topic_spin -> reading (waitForRead = true)
    const tRead = tickRoomTimer(room, online, 5000, rng)
    expect(tRead.changed).toBe(true)
    expect(room.quiz!.round!.phase).toBe('reading')
    expect(room.quiz!.round!.phaseEndsAt).toBeNull()

    // Force q-est-1 (11.44s reveal voiceover > 8s base autoAdvanceSec)
    const estQ = QUIZ_DECK_HR.questions.find((q) => q.id === 'q-est-1')!
    room.quiz!.round!.question = estQ

    // Host/TV finishes read -> answering
    const startedAns = handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      12_000,
      rng,
    )
    expect(startedAns.ok).toBe(true)
    expect(room.quiz!.round!.phase).toBe('answering')

    // Ana answers -> reveal schedules auto-advance >= revealVoiceMs + 2500
    const revealTime = 15_000
    const ans = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'submit_answer', estimateValue: 1200 },
      online,
      revealTime,
      rng,
    )
    expect(ans.ok).toBe(true)
    if (!ans.ok) throw new Error('expected ok')
    expect(room.quiz!.round!.phase).toBe('reveal')
    const expectedMs = quizVoiceDurationMs('q-est-1', 'r') + 2500
    expect(room.quiz!.round!.phaseEndsAt).toBe(revealTime + expectedMs)
    expect(ans.nextAlarmAt).toBe(revealTime + expectedMs)

    const tvView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(tvView.quiz!.phaseDurationMs).toBe(expectedMs)

    // Tick at revealTime + expectedMs -> auto-advances to questionIndex 1 (topic_spin)
    const tNext = tickRoomTimer(room, online, revealTime + expectedMs, rng)
    expect(tNext.changed).toBe(true)
    expect(room.quiz!.round!.questionIndex).toBe(1)
    expect(room.quiz!.round!.phase).toBe('topic_spin')

    // Second question: hold_reveal clears phaseEndsAt so it stays on reveal
    tickRoomTimer(room, online, revealTime + expectedMs + 4000, rng) // topic_spin -> stake_select
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      revealTime + expectedMs + 6000,
      rng,
    ) // stake_select -> reading
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'start_answering' },
      online,
      revealTime + expectedMs + 7000,
      rng,
    ) // reading -> answering
    handleQuizAction(
      room,
      { kind: 'tv' },
      { kind: 'close_question' },
      online,
      revealTime + expectedMs + 6000,
      rng,
    )
    expect(room.quiz!.round!.phase).toBe('reveal')
    expect(room.quiz!.round!.phaseEndsAt).not.toBeNull()

    const held = handleQuizAction(
      room,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'hold_reveal' },
      online,
      revealTime + expectedMs + 7000,
      rng,
    )
    expect(held.ok).toBe(true)
    if (!held.ok) throw new Error('expected ok')
    expect(held.nextAlarmAt).toBeNull()
    expect(room.quiz!.round!.phaseEndsAt).toBeNull()
  })
})
