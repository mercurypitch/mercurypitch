// ============================================================
// Room freshness tests — lobby count, reset, language, packs, older rooms
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicPartyGamePack } from '../../../src/lib/party-game-packs'
import { lastMaskOf } from '../games/debate/debate-draw'
import { emptyFreshness } from '../games/freshness'
import { quizDeckForPack } from '../games/quiz/content-packs'
import type { CustomQuizQuestionInput } from '../games/quiz/quiz-core'
import type { PlayableGameId } from '../games/registry'
import { executeLoadOfficialPack } from './live-packs-room'
import { endRoom, loadRoomCustomQuizCollection, makePlayerHost, playAgainRoom, putRoomCustomDebateCollection, putRoomCustomQuizCollection, removeRoomCustomQuizQuestion, resetSeenHistory, selectGame, setRoomLocale, updateDebateConfig, updateQuizConfig, } from './room-core'
import type { StoredRoom } from './room-freshness'
import { reviveRoom } from './room-freshness'
import type { PartyRoom } from './testing/party-room'
import { debateAct, debateUntil, freshInLobby, GUEST, HOST, partyRoom, playDebate, playedIds, playQuiz, publishedPack, quizAct, seededRng, startGame, startWithPacks, viewFor, } from './testing/party-room'

const TV = { kind: 'tv' } as const

/** Plays one short quiz and goes back to the lobby. */
function playShortQuiz(party: PartyRoom, seed = 5): string[] {
  updateQuizConfig(party.room, HOST, { questionCount: 5 })
  startGame(party, seededRng(seed))
  const { questions } = playQuiz(party, seededRng(seed))
  playAgainRoom(party.room, HOST)
  return questions
}

function playShortDebate(party: PartyRoom, seed = 5): string[] {
  updateDebateConfig(party.room, HOST, { matchesCount: 1 })
  startGame(party, seededRng(seed))
  const { prompts } = playDebate(party, seededRng(seed))
  playAgainRoom(party.room, HOST)
  return prompts
}

describe('What the lobby says about the selection', () => {
  it('counts what the room has played, per selection and per game', () => {
    const party = partyRoom('quiz', 3)
    const { room } = party
    expect(freshInLobby(party)).toEqual([154, 154])
    updateQuizConfig(room, HOST, { selectedTopicIds: ['jadran'] })
    playShortQuiz(party)
    expect(freshInLobby(party)).toEqual([7, 12])
    updateQuizConfig(room, HOST, { selectedTopicIds: ['hr-apsurdi'] })
    expect(freshInLobby(party)).toEqual([12, 12])
    updateQuizConfig(room, HOST, { selectedTopicIds: [] })
    expect(freshInLobby(party)).toEqual([149, 154])

    selectGame(room, HOST, 'debate')
    expect(freshInLobby(party)).toEqual([91, 91])
    playShortDebate(party)
    expect(freshInLobby(party)).toEqual([88, 91])
    selectGame(room, HOST, 'quiz')
    expect(freshInLobby(party)).toEqual([149, 154])
  })

  it('counts under the question filter', () => {
    const party = partyRoom('quiz', 2)
    updateQuizConfig(party.room, HOST, { questionCount: 25 })
    startGame(party, seededRng(5))
    const played = new Set(playQuiz(party, seededRng(5)).questions)
    playAgainRoom(party.room, HOST)
    updateQuizConfig(party.room, HOST, { preset: 'estimates' })
    const estimates = quizDeckForPack('hr').questions.filter(
      (q) => q.kind === 'estimate',
    )
    const left = estimates.filter((q) => !played.has(q.id))
    expect(left.length).toBeLessThan(estimates.length)
    expect(freshInLobby(party)).toEqual([left.length, estimates.length])
  })

  it('goes to the phone of the host, and only in the lobby', () => {
    const party = partyRoom('quiz', 2)
    playShortQuiz(party)
    const seen = viewFor(party, 'g1').seenBySource
    expect(seen).not.toBeNull()
    const forEveryone = () =>
      ['g1', 'g2', null].map((id) => viewFor(party, id).seenBySource)
    expect(forEveryone()).toEqual([seen, null, null])
    makePlayerHost(party.room, HOST, 'g2')
    expect(forEveryone()).toEqual([null, seen, null])
    makePlayerHost(party.room, GUEST, 'g1')
    startGame(party, seededRng(1))
    expect(forEveryone()).toEqual([null, null, null])
    playQuiz(party, seededRng(1))
    expect(forEveryone()).toEqual([null, null, null])
  })

  it('never sends the lists themselves', () => {
    const party = partyRoom('quiz', 2)
    const [played] = playShortQuiz(party)
    for (const id of ['g1', 'g2', null]) {
      expect(JSON.stringify(viewFor(party, id))).not.toContain(played)
    }
  })
})

describe('Starting over for a new group', () => {
  it('forgets both games, the pairs and the personas', () => {
    const party = partyRoom('quiz', 3)
    const { room } = party
    playShortQuiz(party)
    selectGame(room, HOST, 'debate')
    startGame(party, seededRng(2))
    debateUntil(party, 'prep')
    debateAct(party, { kind: 'force_word' }, undefined, {
      kind: 'guest',
      guestId: room.debate!.match!.sideA.guestId,
    })
    playDebate(party, seededRng(2))
    startGame(party, seededRng(3))
    playDebate(party, seededRng(3))
    playAgainRoom(room, HOST)
    expect(room.players.map((p) => lastMaskOf(p))).not.toContain(null)

    expect(resetSeenHistory(room, HOST)).toEqual({ ok: true })

    expect(room).toMatchObject({
      seenQuizQuestionIds: [],
      seenDebatePromptIds: [],
      seenDebateTwistIds: [],
      seenDebateWordIndices: [],
      recentQuizTopicIds: [],
      recentDebatePairKeys: [],
      quizPass: null,
      debatePass: null,
    })
    expect(room.players.map((p) => lastMaskOf(p))).toEqual([null, null, null])
    expect(viewFor(party, 'g1').seenBySource).toEqual({})
    selectGame(room, HOST, 'quiz')
    expect(viewFor(party, 'g1').seenBySource).toEqual({})
  })

  it('starts the played-out topic over without calling it a repeat', () => {
    const party = partyRoom('quiz', 2)
    const { room } = party
    updateQuizConfig(room, HOST, {
      questionCount: 12,
      selectedTopicIds: ['jadran'],
    })
    startGame(party, seededRng(4))
    playQuiz(party, seededRng(4))
    // Offered on the scoreboard as well, before "Play again".
    expect(resetSeenHistory(room, TV).ok).toBe(true)
    startGame(party, seededRng(4))
    expect(room.notice).toBeNull()
    expect(playQuiz(party, seededRng(4)).questions).toHaveLength(12)
  })

  it('is up to the host, and never in the middle of a game', () => {
    const party = partyRoom('quiz', 2)
    const { room } = party
    const played = playShortQuiz(party)
    expect(resetSeenHistory(room, GUEST)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    startGame(party, seededRng(1))
    expect(resetSeenHistory(room, HOST)).toEqual({
      ok: false,
      error: 'invalid_action',
    })
    expect(room.seenQuizQuestionIds).toEqual(expect.arrayContaining(played))
    endRoom(room, HOST)
    expect(resetSeenHistory(room, HOST)).toEqual({
      ok: false,
      error: 'invalid_action',
    })
  })
})

describe('Changing the content language', () => {
  it('drops the word positions of the old list and keeps what was asked', () => {
    const party = partyRoom('debate', 2)
    const { room } = party
    startGame(party)
    debateUntil(party, 'prep')
    debateAct(party, { kind: 'force_word' })
    playAgainRoom(room, HOST)
    expect(room.seenDebateWordIndices).toHaveLength(1)
    const [prompt] = playedIds(room.seenDebatePromptIds)

    // Another language for the screens alone changes no list.
    setRoomLocale(room, HOST, 'en')
    expect(room.seenDebateWordIndices).toHaveLength(1)

    setRoomLocale(room, HOST, 'en', 'en')
    expect(room.seenDebateWordIndices).toEqual([])
    expect(freshInLobby(party)).toEqual([60, 60])
    setRoomLocale(room, HOST, 'hr', 'hr')
    expect(playedIds(room.seenDebatePromptIds)).toEqual([prompt])
    expect(freshInLobby(party)).toEqual([90, 91])
  })
})

describe('Published packs', () => {
  const PACKS: Record<PlayableGameId, PublicPartyGamePack> = {
    quiz: publishedPack('quiz', 'more-i-otoci', 6),
    debate: publishedPack('debate', 'ljetne-rasprave', 6),
  }
  const PUBLISHED = [PACKS.quiz, PACKS.debate]
  const fetchPacks = () => Promise.resolve(PUBLISHED)
  const isFromPack = (id: string): boolean => id.startsWith('live:')

  async function loadPack(party: PartyRoom): Promise<void> {
    const outcome = await executeLoadOfficialPack({
      getRoom: () => party.room,
      actor: HOST,
      packId: PACKS[party.room.gameId].id,
      customOnly: true,
      hasApi: true,
      fetchPacks,
      // The room reads the fields of a question one by one, without its id.
      parseQuizItem: ({ kind, prompt, answerText }) =>
        ({ kind, prompt, answerText }) as CustomQuizQuestionInput,
    })
    expect(outcome.ok).toBe(true)
  }

  /** Plays the open game out and goes back to the lobby. */
  function finishGame(party: PartyRoom, seed: number): string[] {
    const rng = seededRng(seed)
    const played =
      party.room.gameId === 'quiz'
        ? playQuiz(party, rng).questions
        : playDebate(party, rng).prompts
    playAgainRoom(party.room, HOST)
    return played
  }

  it.each([
    ['quiz', 154, 94],
    ['debate', 91, 60],
  ] as const)(
    'count in the %s lobby next to the built-in topics',
    async (gameId, builtIn, inEnglish) => {
      const party = partyRoom(gameId, 2)
      const { room } = party
      const total = builtIn + 6
      expect(freshInLobby(party, PUBLISHED)).toEqual([total, total])
      await startWithPacks(party, PUBLISHED, seededRng(3))
      const played = finishGame(party, 3)
      expect(played.some(isFromPack)).toBe(true)
      expect(freshInLobby(party, PUBLISHED)).toEqual([
        total - played.length,
        total,
      ])

      resetSeenHistory(room, HOST)
      expect(freshInLobby(party, PUBLISHED)).toEqual([total, total])

      // They are Croatian, so an English selection leaves them out.
      setRoomLocale(room, HOST, 'hr', 'en')
      expect(freshInLobby(party, PUBLISHED)).toEqual([inEnglish, inEnglish])
    },
  )

  it('count for as long as they are ticked, and so do the topics', async () => {
    const party = partyRoom('quiz', 2)
    await startWithPacks(party, PUBLISHED, seededRng(3))
    const played = finishGame(party, 3)
    const fromPack = played.filter(isFromPack).length
    updateQuizConfig(party.room, HOST, {
      customOnly: true,
      selectedOfficialPackIds: [PACKS.quiz.id],
    })
    expect(freshInLobby(party, PUBLISHED)).toEqual([6 - fromPack, 6])
    updateQuizConfig(party.room, HOST, {
      customOnly: false,
      selectedOfficialPackIds: [],
    })
    const fromTopics = played.length - fromPack
    expect(freshInLobby(party, PUBLISHED)).toEqual([154 - fromTopics, 154])
  })

  it.each(['quiz', 'debate'] as const)(
    'are known again from the mix when loaded on their own (%s)',
    async (gameId) => {
      const party = partyRoom(gameId, 2)
      updateQuizConfig(party.room, HOST, { questionCount: 25 })
      updateDebateConfig(party.room, HOST, {
        matchesCount: 5,
        roundsPerMatch: 5,
      })
      const played: string[] = []
      for (let game = 1; game <= 3; game += 1) {
        await startWithPacks(party, PUBLISHED, seededRng(game))
        played.push(...finishGame(party, game))
      }
      const fromPack = played.filter(isFromPack).length
      expect(fromPack).toBeGreaterThan(0)

      await loadPack(party)
      expect(freshInLobby(party, PUBLISHED)).toEqual([6 - fromPack, 6])
    },
  )

  it('keep their memory when they are loaded again', async () => {
    const party = partyRoom('quiz', 2)
    await loadPack(party)
    updateQuizConfig(party.room, HOST, { questionCount: 5 })
    await startWithPacks(party, PUBLISHED, seededRng(6))
    const played = finishGame(party, 6)
    expect(played).toHaveLength(5)
    await loadPack(party)
    expect(freshInLobby(party, PUBLISHED)).toEqual([1, 6])
    await startWithPacks(party, PUBLISHED, seededRng(6))
    expect(played).not.toContain(party.room.quiz!.round!.question.id)
  })
})

describe('A collection in the picker', () => {
  const FAMILY = { id: 'col-1', title: 'Obitelj' }
  const put = (party: PartyRoom, prompts: string[]) =>
    party.room.gameId === 'quiz'
      ? putRoomCustomQuizCollection(
          party.room,
          HOST,
          FAMILY,
          prompts.map((prompt) => ({ kind: 'type', prompt, answerText: 'Da' })),
        )
      : putRoomCustomDebateCollection(
          party.room,
          HOST,
          FAMILY,
          prompts.map((statement) => ({ statement, stanceA: '', stanceB: '' })),
        )

  it.each([
    ['quiz', playShortQuiz],
    ['debate', playShortDebate],
  ] as const)(
    'keeps the memory of what did not change after an edit (%s)',
    (gameId, play) => {
      const party = partyRoom(gameId, 2)
      const { room } = party
      // By their words: an id that moved to another question would look right.
      const playWords = () => {
        const words = new Map([
          ...room.quizConfig.customQuestions.map(
            (q) => [q.id, q.prompt] as const,
          ),
          ...room.debateConfig.customPrompts.map(
            (d) => [d.id, d.statement] as const,
          ),
        ])
        return play(party).map((id) => words.get(id)!)
      }
      const ownOnly = { customOnly: true, selectedOfficialPackIds: [] }
      const prompts = [
        'Prva',
        'Druga',
        'Treća',
        'Četvrta',
        'Peta',
        'Šesta',
      ].map((name) => `${name} obiteljska priča`)
      expect(put(party, prompts).ok).toBe(true)
      updateQuizConfig(room, HOST, ownOnly)
      updateDebateConfig(room, HOST, ownOnly)
      const first = playWords()
      expect(prompts).toEqual(expect.arrayContaining(first))
      expect(freshInLobby(party)).toEqual([6 - first.length, 6])

      // One in front of the others: their places change, their ids do not.
      put(party, ['Sasvim nova priča', ...prompts])
      const unseen = 7 - first.length
      expect(freshInLobby(party)).toEqual([unseen, 7])
      const next = playWords().slice(0, unseen)
      expect(next.filter((words) => first.includes(words))).toEqual([])
    },
  )
})

describe('A collection from an older phone page', () => {
  const load = (party: PartyRoom, prompts: string[]) =>
    loadRoomCustomQuizCollection(
      party.room,
      HOST,
      'Naša pitanja',
      prompts.map((prompt) => ({ kind: 'type', prompt, answerText: 'Da' })),
      true,
    )

  it('keeps its memory when it is loaded again', () => {
    const party = partyRoom('quiz', 2)
    const prompts = ['Prvo', 'Drugo', 'Treće', 'Četvrto', 'Peto', 'Šesto'].map(
      (name) => `${name} pitanje ekipe`,
    )
    load(party, prompts)
    const played = playShortQuiz(party)
    load(party, prompts)
    expect(freshInLobby(party)).toEqual([1, 6])
    startGame(party)
    expect(played).not.toContain(party.room.quiz!.round!.question.id)
  })

  it('may contain the same question twice', () => {
    const party = partyRoom('quiz', 2)
    load(party, ['Isto pitanje', 'Isto pitanje', 'Isto pitanje'])
    const ids = party.room.quizConfig.customQuestions.map((q) => q.id)
    expect(new Set(ids).size).toBe(3)
    removeRoomCustomQuizQuestion(party.room, HOST, ids[1]!)
    expect(party.room.quizConfig.customQuestions.map((q) => q.id)).toEqual([
      ids[0],
      ids[2],
    ])
  })
})

describe('Rooms stored by the previous version', () => {
  function withoutHistory(party: PartyRoom): StoredRoom {
    const stored: StoredRoom = structuredClone(party.room)
    for (const key of [...Object.keys(emptyFreshness()), 'noticeSeq']) {
      Reflect.deleteProperty(stored, key)
    }
    return stored
  }

  it('take their history from the game that is open', () => {
    const party = partyRoom('quiz', 2)
    startGame(party, seededRng(8))
    quizAct(party, { kind: 'start_answering' })
    quizAct(party, { kind: 'close_question' })
    quizAct(party, { kind: 'next_question' }, seededRng(8))
    const asked = [...party.room.quiz!.usedQuestionIds]
    expect(asked).toHaveLength(2)

    party.room = reviveRoom(withoutHistory(party))
    expect(party.room.seenQuizQuestionIds).toEqual(asked)
    const { questions } = playQuiz(party, seededRng(8))
    startGame(party, seededRng(8))
    questions.push(...playQuiz(party, seededRng(8)).questions)
    expect(new Set([...asked, ...questions]).size).toBe(20)
  })

  it('do so for a debate as well, with its twists and words', () => {
    const party = partyRoom('debate', 2)
    startGame(party, seededRng(8))
    debateUntil(party, 'prep')
    debateAct(party, { kind: 'force_word' })
    debateUntil(party, 'twist_reveal')
    const { usedPromptIds, usedTwistIds, usedWordIndices } = party.room.debate!
    const before = [usedPromptIds, usedTwistIds, usedWordIndices]
    expect(before.map((list) => list.length)).toEqual([3, 1, 1])

    const revived = reviveRoom(withoutHistory(party))
    expect([
      revived.seenDebatePromptIds,
      revived.seenDebateTwistIds,
      revived.seenDebateWordIndices,
    ]).toEqual(before)
  })

  it('open in the lobby with an empty history', () => {
    const party = partyRoom('debate', 2)
    party.room = reviveRoom(withoutHistory(party))
    expect(freshInLobby(party)).toEqual([91, 91])
    startGame(party)
    expect(playDebate(party, seededRng(1)).prompts).toHaveLength(9)
  })

  it('leave a history alone that is already there', () => {
    const party = partyRoom('debate', 3)
    playShortDebate(party)
    startGame(party, seededRng(3))
    const stored = structuredClone(party.room)
    expect(reviveRoom(stored)).toEqual(party.room)
  })
})

describe('Room notices', () => {
  it('get a new id each, also after the previous one was cleared', () => {
    const party = partyRoom('quiz', 2)
    const { room } = party
    const ids: number[] = []
    for (let i = 0; i < 3; i += 1) {
      startGame(party)
      quizAct(party, { kind: 'skip_question' })
      ids.push(room.notice!.id)
      playAgainRoom(room, HOST)
      expect(room.notice).toBeNull()
      makePlayerHost(room, HOST, 'g1')
      ids.push(room.notice!.id)
    }
    expect(ids).toEqual([1, 2, 3, 4, 5, 6])
  })
})
