// ============================================================
// Kviz na Eks freshness tests — one room, several games in a row
// ============================================================

import { describe, expect, it } from 'vitest'
import { addRoomCustomQuizQuestion, playAgainRoom, selectGame, updateQuizConfig, } from '../../src/room-core'
import type { PartyRoom } from '../../src/testing/party-room'
import { freshInLobby, HOST, partyRoom, playDebate, playedIds, playQuiz, quizAct, seededRng, startGame, } from '../../src/testing/party-room'
import { quizDeckForPack } from './content-packs'
import type { QuizConfig } from './types'

const WRAPPED_HR = 'Sve iz ovog odabira je odigrano. Kreće novi krug'

function quizRoom(patch: Partial<QuizConfig>): PartyRoom {
  const party = partyRoom('quiz', 2)
  configure(party, patch)
  return party
}

function configure({ room }: PartyRoom, patch: Partial<QuizConfig>): void {
  expect(updateQuizConfig(room, HOST, patch).ok).toBe(true)
}

function topicQuestionIds(topicId: string): string[] {
  return quizDeckForPack('hr')
    .questions.filter((q) => q.topicId === topicId)
    .map((q) => q.id)
}

/** Plays one more game from the lobby. */
function nextQuiz(party: PartyRoom, rng: () => number) {
  if (party.room.phase === 'scoreboard') {
    expect(playAgainRoom(party.room, HOST).ok).toBe(true)
  }
  startGame(party, rng)
  return playQuiz(party, rng)
}

describe('Kviz na Eks across games in one room', () => {
  it('asks nothing twice: rematch, new game from the lobby, and a detour to Bez Filtera', () => {
    const party = quizRoom({ questionCount: 25 })
    const rng = seededRng(7)
    startGame(party, rng)
    const asked = playQuiz(party, rng).questions

    // Rematch straight from the scoreboard.
    startGame(party, rng)
    asked.push(...playQuiz(party, rng).questions)

    // Back to the lobby first.
    asked.push(...nextQuiz(party, rng).questions)

    // The other game in between.
    selectGame(party.room, HOST, 'debate')
    startGame(party, rng)
    playDebate(party, rng)
    selectGame(party.room, HOST, 'quiz')
    startGame(party, rng)
    asked.push(...playQuiz(party, rng).questions)

    expect(asked).toHaveLength(100)
    expect(new Set(asked).size).toBe(100)
    expect(playedIds(party.room.seenQuizQuestionIds)).toEqual(asked)
  })

  it('lets a topic rest for three questions, also from one game to the next', () => {
    const party = quizRoom({ questionCount: 5 })
    const rng = seededRng(3)
    startGame(party, rng)
    const topics = playQuiz(party, rng).topics
    for (let game = 0; game < 9; game += 1) {
      topics.push(...nextQuiz(party, rng).topics)
    }
    expect(topics).toHaveLength(50)
    for (let i = 3; i < topics.length; i += 1) {
      expect(new Set(topics.slice(i - 3, i + 1)).size).toBe(4)
    }
  })

  it('takes turns between the two topics a host picked', () => {
    const party = quizRoom({
      questionCount: 12,
      selectedTopicIds: ['jadran', 'papreno-party'],
    })
    startGame(party, seededRng(11))
    const { topics } = playQuiz(party, seededRng(12))
    for (let i = 1; i < topics.length; i += 1) {
      expect(topics[i]).not.toBe(topics[i - 1])
    }
  })

  it('starts one played-out topic over with its oldest questions and keeps the memory of the others', () => {
    const rng = seededRng(21)
    const party = quizRoom({ questionCount: 5, selectedTopicIds: ['jadran'] })
    startGame(party, rng)
    const jadran = playQuiz(party, rng).questions

    playAgainRoom(party.room, HOST)
    configure(party, { questionCount: 12, selectedTopicIds: ['hr-apsurdi'] })
    startGame(party, rng)
    const first = playQuiz(party, rng).questions
    expect([...first].sort()).toEqual(topicQuestionIds('hr-apsurdi').sort())

    const second = nextQuiz(party, rng).questions
    // The whole topic again, never one of the two that were just on screen.
    expect([...second].sort()).toEqual([...first].sort())
    const both = [...first, ...second]
    for (let i = 2; i < both.length; i += 1) {
      expect(both.slice(i - 2, i)).not.toContain(both[i])
    }
    // The first repeat comes from the oldest 35 percent: 5 of 12.
    expect(first.slice(0, 5)).toContain(second[0])

    // Jadran still knows what it has asked.
    playAgainRoom(party.room, HOST)
    configure(party, { questionCount: 7, selectedTopicIds: ['jadran'] })
    expect(freshInLobby(party)).toEqual([7, 12])
    startGame(party, rng)
    const rest = playQuiz(party, rng).questions
    expect([...jadran, ...rest].sort()).toEqual(
      topicQuestionIds('jadran').sort(),
    )
  })

  it('announces a fresh pass once, when it starts', () => {
    const party = quizRoom({
      questionCount: 12,
      selectedTopicIds: ['hr-apsurdi'],
    })
    const rng = seededRng(5)
    const notices: (string | null)[] = []
    for (let game = 0; game < 3; game += 1) {
      startGame(party, rng)
      notices.push(...playQuiz(party, rng).notices)
    }
    expect(notices).toHaveLength(36)
    expect(
      notices.flatMap((text, at) => (text === null ? [] : [[at, text]])),
    ).toEqual([
      [12, WRAPPED_HR],
      [24, WRAPPED_HR],
    ])
  })

  it('announces it in English in an English room', () => {
    const party = partyRoom('quiz', 2, 'en')
    configure(party, { questionCount: 8, selectedTopicIds: ['en-absurd'] })
    const rng = seededRng(5)
    startGame(party, rng)
    playQuiz(party, rng)
    startGame(party, rng)
    expect(party.room.notice?.text).toBe(
      'All items in this selection have been played. Starting over',
    )
  })

  it('goes on after the last question without repeating the show', () => {
    const party = quizRoom({
      questionCount: 9,
      selectedTopicIds: ['hr-apsurdi'],
    })
    const rng = seededRng(9)
    startGame(party, rng)
    const asked = playQuiz(party, rng).questions
    quizAct(party, { kind: 'continue_quiz', extraQuestions: 3 }, rng)
    asked.push(...playQuiz(party, rng).questions)
    expect([...asked].sort()).toEqual(topicQuestionIds('hr-apsurdi').sort())
  })

  it('opens with a question the host wrote, plays them all and asks none again', () => {
    const party = quizRoom({ questionCount: 5 })
    for (const name of ['Prvo', 'Drugo']) {
      const added = addRoomCustomQuizQuestion(party.room, HOST, {
        kind: 'type',
        prompt: `${name} pitanje domaćina`,
        answerText: name,
      })
      expect(added.ok).toBe(true)
    }
    const own = party.room.quizConfig.customQuestions.map((q) => q.id)
    const rng = seededRng(2)
    startGame(party, rng)
    const first = playQuiz(party, rng).questions
    expect(own).toContain(first[0])
    expect(first).toEqual(expect.arrayContaining(own))

    const second = nextQuiz(party, rng).questions
    expect(second.filter((id) => own.includes(id))).toEqual([])
  })
})
