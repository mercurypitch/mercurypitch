// ============================================================
// Kviz na Eks skip tests — the question goes, the show stays as it was
// ============================================================

import { describe, expect, it } from 'vitest'
import { joinPlayer, loadRoomCustomQuizCollection, toggleRoomScoreboard, updateQuizConfig, } from '../../src/room-core'
import type { PartyRoom } from '../../src/testing/party-room'
import { GUEST, HOST, partyRoom, playedIds, playQuiz, quizAct, quizUntil, seededRng, startGame, tryQuiz, viewFor, } from '../../src/testing/party-room'
import type { QuizConfig, QuizRoundState } from './types'

const SKIP = { kind: 'skip_question' } as const

function openQuiz(patch: Partial<QuizConfig> = {}, seed = 4): PartyRoom {
  const party = partyRoom('quiz', 2)
  const config = { questionCount: 6, waitForRead: true, ...patch }
  expect(updateQuizConfig(party.room, HOST, config).ok).toBe(true)
  startGame(party, seededRng(seed))
  return party
}

const roundOf = (party: PartyRoom): QuizRoundState => party.room.quiz!.round!

/** Finishes questions until the one at `index` opens. */
function goToQuestion(party: PartyRoom, index: number): void {
  while (roundOf(party).questionIndex < index) {
    quizUntil(party, 'reveal')
    quizAct(party, { kind: 'next_question' })
  }
}

describe('Skipping a quiz question', () => {
  it.each(['topic_spin', 'reading', 'answering'] as const)(
    'swaps the question during %s and opens the new one at the same place',
    (phase) => {
      const party = openQuiz()
      goToQuestion(party, 2)
      quizUntil(party, phase)
      const skipped = roundOf(party).question.id
      const keyBefore = viewFor(party, 'g2').quiz?.roundKey

      const outcome = tryQuiz(party, SKIP)

      const round = roundOf(party)
      expect(outcome).toEqual({ ok: true, nextAlarmAt: party.now + 3500 })
      expect(round.question.id).not.toBe(skipped)
      expect(round).toMatchObject({
        questionIndex: 2,
        totalQuestions: 6,
        phase: 'topic_spin',
        phaseStartedAt: party.now,
        phaseEndsAt: party.now + 3500,
        submissions: {},
      })
      expect(viewFor(party, 'g2').quiz?.roundKey).not.toBe(keyBefore)
      expect(party.room.notice?.text).toBe('Pitanje preskočeno')
      expect(playedIds(party.room.seenQuizQuestionIds).slice(-2)).toEqual([
        skipped,
        round.question.id,
      ])
    },
  )

  it('plays the show to its full length and never brings the skipped question back', () => {
    const party = openQuiz()
    const skipped = roundOf(party).question.id
    quizAct(party, SKIP)
    const { questions } = playQuiz(party, seededRng(8))
    expect(questions).toHaveLength(6)
    expect(questions).not.toContain(skipped)
    startGame(party, seededRng(9))
    expect(playQuiz(party, seededRng(9)).questions).not.toContain(skipped)
  })

  it.each(['stake_select', 'final_wager', 'reveal'] as const)(
    'is refused during %s and changes nothing',
    (phase) => {
      const party = openQuiz()
      goToQuestion(party, phase === 'final_wager' ? 5 : 1)
      quizUntil(party, phase)
      const before = structuredClone(party.room)
      expect(tryQuiz(party, SKIP)).toEqual({
        ok: false,
        error: 'invalid_action',
      })
      expect(party.room).toEqual(before)
    },
  )

  it('is refused on the scoreboard', () => {
    const party = openQuiz()
    playQuiz(party, seededRng(1))
    expect(tryQuiz(party, SKIP).ok).toBe(false)
  })

  it('belongs to the host phone and the TV remote', () => {
    const party = openQuiz()
    const opened = roundOf(party).question.id
    expect(tryQuiz(party, SKIP, GUEST)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(roundOf(party).question.id).toBe(opened)
    expect(tryQuiz(party, SKIP, { kind: 'tv' }).ok).toBe(true)
    expect(roundOf(party).question.id).not.toBe(opened)
  })

  it('skips once when the host taps twice, without an error on the phone', () => {
    const party = openQuiz()
    const { roundKey } = viewFor(party, 'g1').quiz!
    quizAct(party, { ...SKIP, roundKey })
    const skippedOnce = structuredClone(party.room)
    expect(tryQuiz(party, { ...SKIP, roundKey })).toEqual({ ok: true })
    expect(party.room).toEqual(skippedOnce)
  })

  it('is refused when the selection has a single question', () => {
    const party = partyRoom('quiz', 2)
    loadRoomCustomQuizCollection(
      party.room,
      HOST,
      'Jedno pitanje',
      [{ kind: 'type', prompt: 'Koje je jedino pitanje?', answerText: 'Ovo' }],
      true,
    )
    startGame(party)
    const before = structuredClone(party.room)
    expect(tryQuiz(party, SKIP)).toEqual({ ok: false, error: 'invalid_action' })
    expect(party.room).toEqual(before)
  })

  it('alternates between the questions of a two-question pack', () => {
    const party = partyRoom('quiz', 2)
    loadRoomCustomQuizCollection(
      party.room,
      HOST,
      'Dva pitanja',
      ['Prvo', 'Drugo'].map((name) => ({
        kind: 'type' as const,
        prompt: `${name} pitanje paketa`,
        answerText: name,
      })),
      true,
    )
    startGame(party)
    const [one, two] = party.room.quizConfig.customQuestions.map((q) => q.id)
    const opened = [roundOf(party).question.id]
    for (let i = 0; i < 3; i += 1) {
      quizAct(party, SKIP)
      opened.push(roundOf(party).question.id)
    }
    expect(opened).toEqual([one, two, one, two])
  })

  it('tells the TV when the skip also used up the selection', () => {
    const party = openQuiz({
      questionCount: 12,
      selectedTopicIds: ['hr-apsurdi'],
    })
    goToQuestion(party, 11)
    quizAct(party, SKIP)
    expect(party.room.notice?.text).toBe(
      'Pitanje preskočeno. Sve iz ovog odabira je odigrano. Kreće novi krug',
    )
  })

  it('closes the scoreboard overlay, so the new question is on screen', () => {
    const party = openQuiz()
    toggleRoomScoreboard(party.room, HOST, true)
    quizAct(party, SKIP)
    expect(party.room.scoreboardOpen).toBe(false)
  })
})

describe('What a skipped question cost', () => {
  it('gives back hints and the steal, with its cooldown, and keeps streaks', () => {
    const party = openQuiz({ tacticalMode: false })
    quizUntil(party, 'reveal')
    party.room.quiz!.streaks = { g1: 2 }
    quizAct(party, { kind: 'next_question' })
    quizUntil(party, 'answering')
    const points = party.room.players.map((p) => p.points)
    const steal = { kind: 'set_steal', targetId: 'g2' } as const
    quizAct(party, { kind: 'buy_hint1' })
    quizAct(party, steal)
    expect(party.room.players[0]!.points).toBeLessThan(points[0]!)

    quizAct(party, SKIP)

    expect(party.room.players.map((p) => p.points)).toEqual(points)
    expect(party.room.quiz!.streaks).toEqual({ g1: 2 })
    // The steal was not used up: it is available on the new question.
    quizUntil(party, 'answering')
    expect(tryQuiz(party, steal).ok).toBe(true)
  })

  it('gives back the double stake of the skipped question', () => {
    const party = openQuiz()
    goToQuestion(party, 1)
    const charges = { ...party.room.quiz!.duploCharges }
    quizUntil(party, 'stake_select')
    for (const actor of [HOST, GUEST]) {
      quizAct(
        party,
        { kind: 'commit_stake', choice: 'duplo' },
        undefined,
        actor,
      )
    }
    expect(party.room.quiz!.duploCharges).not.toEqual(charges)
    quizAct(party, SKIP)
    expect(party.room.quiz!.duploCharges).toEqual(charges)
  })

  it('gives back the special move of a character', () => {
    const party = partyRoom('quiz', 2)
    party.room.players[0]!.flavorId = 'slani-kaos'
    startGame(party, seededRng(4))
    goToQuestion(party, 2)
    const charges = { ...party.room.quiz!.mocCharges }
    expect(charges.g1).toBeGreaterThan(0)
    quizUntil(party, 'stake_select')
    quizAct(party, { kind: 'commit_stake', choice: 'moc' })
    expect(party.room.quiz!.mocCharges).not.toEqual(charges)
    quizUntil(party, 'answering')
    quizAct(party, SKIP)
    expect(party.room.quiz!.mocCharges).toEqual(charges)
  })

  it('gives back a free hint of a player on their own', () => {
    const party = partyRoom('quiz', 1)
    party.room.players[0]!.flavorId = 'papreni-osvetnik'
    startGame(party, seededRng(4))
    const charges = { ...party.room.quiz!.freeHintCharges }
    expect(charges.g1).toBeGreaterThan(0)
    quizUntil(party, 'answering')
    quizAct(party, { kind: 'buy_hint1' })
    expect(party.room.quiz!.freeHintCharges).not.toEqual(charges)
    quizAct(party, SKIP)
    expect(party.room.quiz!.freeHintCharges).toEqual(charges)
  })

  it('asks for the final wager again', () => {
    const party = openQuiz()
    goToQuestion(party, 5)
    quizUntil(party, 'final_wager')
    for (const actor of [HOST, GUEST]) {
      quizAct(party, { kind: 'commit_wager', tier: 'all' }, undefined, actor)
    }
    expect(roundOf(party).phase).toBe('reading')
    quizAct(party, SKIP)
    quizAct(party, { kind: 'start_answering' })
    expect(roundOf(party).phase).toBe('final_wager')
    expect(tryQuiz(party, { kind: 'commit_wager', tier: 'half' }).ok).toBe(true)
  })

  it('keeps a guest who joined during the skipped question in the game', () => {
    const party = openQuiz()
    goToQuestion(party, 1)
    joinPlayer(party.room, 'secret-player-key-3-0000', 'Kasni gost')
    const charges = { ...party.room.quiz!.duploCharges }
    expect(charges.g3).toBeGreaterThan(0)
    quizAct(party, SKIP)
    expect(party.room.quiz!.duploCharges).toEqual(charges)
  })
})
