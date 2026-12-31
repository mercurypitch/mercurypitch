// ============================================================
// Mixed packs over several games — nothing repeats, and sources take turns
// ============================================================

import { describe, expect, it } from 'vitest'
import { playAgainRoom, updateDebateConfig, updateQuizConfig, } from './room-core'
import type { PlayedQuiz } from './testing/party-room'
import { debateAct, HOST, partyRoom, playDebate, playQuiz, publishedPack, quizAct, seededRng, startWithPacks, } from './testing/party-room'

const hasNeighbours = (topics: readonly string[]): boolean =>
  topics.some((topic, i) => i > 0 && topics[i - 1] === topic)

function sharesOf(topics: readonly string[]): number[] {
  return [...new Set(topics)].map(
    (topic) => topics.filter((t) => t === topic).length,
  )
}

describe('Several quizzes with the same packs', () => {
  const FILM = publishedPack('quiz', 'film', 14)
  const GENERAL = publishedPack('quiz', 'opce', 13)
  const PACKS = [FILM, GENERAL]

  /** Both packs and the 12 questions about the sea: 39 in all. */
  function mixedRoom() {
    const party = partyRoom('quiz', 3)
    updateQuizConfig(party.room, HOST, {
      selectedOfficialPackIds: PACKS.map((pack) => pack.id),
      selectedTopicIds: ['jadran'],
      questionCount: 13,
    })
    return party
  }

  it('ask everything once, still taking turns, before they start over', async () => {
    const party = mixedRoom()
    const games: PlayedQuiz[] = []
    for (let game = 1; game <= 3; game += 1) {
      await startWithPacks(party, PACKS, seededRng(game))
      games.push(playQuiz(party, seededRng(game)))
    }
    const questions = games.flatMap((g) => g.questions)
    const topics = games.flatMap((g) => g.topics)
    expect(questions).toHaveLength(39)
    expect(new Set(questions).size).toBe(39)
    expect(new Set(games.flatMap((g) => g.notices))).toEqual(new Set([null]))
    for (const game of games) {
      const shares = sharesOf(game.topics)
      expect(shares).toHaveLength(3)
      expect(Math.max(...shares) - Math.min(...shares)).toBeLessThanOrEqual(1)
    }
    topics.forEach((topic, i) => {
      if (topic !== topics[i - 1]) return
      // A source follows itself only when it is the last one left.
      expect(new Set(topics.slice(i)).size).toBe(1)
    })

    await startWithPacks(party, PACKS, seededRng(4))
    const { questions: again, notices } = playQuiz(party, seededRng(4))
    expect(notices[0]).toContain('Kreće novi krug')
    // The first repeat is among the oldest.
    expect(games[0]!.questions).toContain(again[0])
  })

  it('know a pack again after a game without it', async () => {
    const party = partyRoom('quiz', 2)
    const asked: string[] = []
    for (const pack of [FILM, GENERAL, FILM]) {
      updateQuizConfig(party.room, HOST, {
        customOnly: true,
        selectedOfficialPackIds: [pack.id],
        questionCount: 7,
      })
      await startWithPacks(party, PACKS, seededRng(7))
      asked.push(...playQuiz(party, seededRng(7)).questions)
      playAgainRoom(party.room, HOST)
    }
    expect(asked).toHaveLength(21)
    expect(new Set(asked).size).toBe(21)
  })

  it('answer a skip from another source and go on taking turns', async () => {
    const party = mixedRoom()
    await startWithPacks(party, PACKS, seededRng(7))
    const skipped = party.room.quiz!.round!
    quizAct(party, { kind: 'skip_question' }, seededRng(2))
    expect(party.room.quiz!.round!.topicId).not.toBe(skipped.topicId)
    const { questions, topics } = playQuiz(party, seededRng(11))
    expect(questions).toHaveLength(13)
    expect(questions).not.toContain(skipped.question.id)
    expect(hasNeighbours(topics)).toBe(false)
  })

  it('load what was not played yet when the packs do not fit into a game', async () => {
    const big = [
      publishedPack('quiz', 'a', 100),
      publishedPack('quiz', 'b', 100),
    ]
    const [ofA, ofB] = big.map((pack) =>
      pack.items.map((item) => `live:${pack.slug}:${item.id}`),
    ) as [string[], string[]]
    const party = partyRoom('quiz', 2)
    // Most of A was played, its last questions first.
    party.room.seenQuizQuestionIds = ofA.slice(10).reverse()
    await startWithPacks(party, big, seededRng(7))
    const loaded = party.room.quiz!.liveQuestions!.map((q) => q.id)
    expect(loaded).toHaveLength(120)
    expect(new Set(loaded)).toEqual(
      new Set([...ofB, ...ofA.slice(0, 10), ...ofA.slice(-10)]),
    )
  })
})

describe('Several debates with the same packs', () => {
  it('repeat no prompt, also when the host asks for a new topic', async () => {
    const packs = [
      publishedPack('debate', 'vruce', 20),
      publishedPack('debate', 'ured', 20),
    ]
    const party = partyRoom('debate', 3)
    updateDebateConfig(party.room, HOST, {
      selectedOfficialPackIds: packs.map((pack) => pack.id),
      matchesCount: 2,
      roundsPerMatch: 3,
    })
    const prompts: string[] = []
    for (let game = 1; game <= 4; game += 1) {
      await startWithPacks(party, packs, seededRng(game))
      const { topicId, promptId } = party.room.debate!.match!
      debateAct(party, { kind: 'skip_prompt' }, seededRng(game))
      expect(party.room.debate!.match!.topicId).not.toBe(topicId)
      const played = playDebate(party, seededRng(game))
      expect(hasNeighbours(played.topics)).toBe(false)
      prompts.push(promptId, ...played.prompts)
    }
    expect(prompts).toHaveLength(28)
    expect(new Set(prompts).size).toBe(28)
  })
})
