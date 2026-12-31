// ============================================================
// Mixed packs end to end — selection, start, draw order and names on the TV
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { PublicPartyGamePack } from '../../../src/lib/party-game-packs'
import { CONTENT_LIMITS } from '../games/content-sources'
import { quizDeckForPack } from '../games/quiz/content-packs'
import { livePacksToQuizPool } from './live-packs'
import { executeLoadOfficialPack, executeStartGame } from './live-packs-room'
import type { GameRoomState, RoomActor } from './room-core'
import { addRoomCustomPrompt, addRoomCustomQuizQuestion, clearRoomCustomQuizCollection, createGameRoomState, handleDebateAction, handleQuizAction, joinPlayer, putRoomCustomDebateCollection, putRoomCustomQuizCollection, removeRoomCustomQuizQuestion, setRoomLocale, toRecipientState, updateDebateConfig, updateQuizConfig, } from './room-core'

const TV: RoomActor = { kind: 'tv' }
const ONLINE = new Set(['g1', 'g2', 'g3'])

function seededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function makeRoom(gameId: 'quiz' | 'debate'): GameRoomState {
  const room = createGameRoomState(
    'MIXX2345',
    'HOSTSECRET1234567890',
    'TVSECRET123456789012',
    gameId,
    1000,
  )
  for (const name of ['Ana', 'Ivo', 'Maja']) {
    joinPlayer(room, `secret-${name}-00000000`, name)
  }
  return room
}

function quizPack(
  id: string,
  title: string,
  size: number,
  locale: 'hr' | 'en' = 'hr',
): PublicPartyGamePack {
  return {
    id,
    slug: `${id}-slug`,
    gameId: 'quiz',
    locale,
    title,
    description: '',
    schemaVersion: 1,
    revision: 1,
    items: Array.from({ length: size }, (_, i) => ({
      id: `${id}-${i + 1}`,
      kind: 'type' as const,
      prompt: `${title}: pitanje broj ${i + 1}?`,
      answerText: `Odgovor ${i + 1}`,
      hint: '',
    })),
    publishedAt: null,
    updatedAt: '',
  }
}

function debatePack(
  id: string,
  title: string,
  size: number,
): PublicPartyGamePack {
  return {
    ...quizPack(id, title, 1),
    gameId: 'debate',
    items: Array.from({ length: size }, (_, i) => ({
      id: `${id}-${i + 1}`,
      statement: `${title}: teza broj ${i + 1}`,
      stanceA: 'ZA',
      stanceB: 'PROTIV',
    })),
  }
}

const FILM = quizPack('film', 'Filmski', 20)
const GENERAL = quizPack('opce', 'Kviz općeg znanja', 20)
const SPORT = quizPack('sport', 'Sportski', 20)
const QUIZ_PACKS = [FILM, GENERAL, SPORT]

function start(
  room: GameRoomState,
  packs: readonly PublicPartyGamePack[],
  seed = 7,
) {
  return executeStartGame({
    getRoom: () => room,
    actor: TV,
    hasApi: true,
    fetchPacks: async () => [...packs],
    getOnline: () => ONLINE,
    now: () => 5000,
    rng: seededRng(seed),
  })
}

interface Asked {
  id: string
  topicName: string
  prompt: string
}

/** Plays from the current question to the scoreboard and lists what was asked. */
function playQuiz(room: GameRoomState, seed = 11): Asked[] {
  const rng = seededRng(seed)
  const asked: Asked[] = []
  while (room.phase === 'playing') {
    const round = room.quiz!.round!
    asked.push({
      id: round.question.id,
      topicName: round.topicName,
      prompt: round.question.prompt,
    })
    round.phase = 'reveal'
    handleQuizAction(
      room,
      TV,
      { kind: 'next_question' },
      ONLINE,
      6000 + asked.length,
      rng,
    )
  }
  return asked
}

function countBy(names: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const name of names) counts[name] = (counts[name] ?? 0) + 1
  return counts
}

function hasNeighbours(names: readonly string[]): boolean {
  return names.some((name, i) => i > 0 && names[i - 1] === name)
}

const COLLECTION = [1, 2, 3, 4, 5].map((n) => ({
  kind: 'type' as const,
  prompt: `Obiteljski kviz ${n}?`,
  answerText: `Baka ${n}`,
}))

describe('Quiz with several packs', () => {
  it('plays only the two selected packs, shuffled and taking turns under their own titles', async () => {
    const room = makeRoom('quiz')
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['film', 'opce'],
      questionCount: 40,
    })
    expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
    expect(room.quiz!.round!.totalQuestions).toBe(40)

    const asked = playQuiz(room)
    const names = asked.map((q) => q.topicName)
    expect(countBy(names)).toEqual({ Filmski: 20, 'Kviz općeg znanja': 20 })
    expect(hasNeighbours(names)).toBe(false)
    expect(new Set(asked.map((q) => q.id)).size).toBe(40)

    const film = asked.filter((q) => q.topicName === 'Filmski')
    expect(film.map((q) => q.prompt)).not.toEqual(
      FILM.items.map((item) => ('prompt' in item ? item.prompt : '')),
    )
  })

  it('mixes both packs with chosen topics, and a question filter leaves the packs alone', async () => {
    const topic = quizDeckForPack('hr').topics.find(
      (t) => t.id === 'pop-muzika',
    )!
    for (const preset of ['all', 'hard'] as const) {
      const room = makeRoom('quiz')
      updateQuizConfig(room, TV, {
        selectedTopicIds: [topic.id],
        selectedOfficialPackIds: ['film', 'opce'],
        questionCount: 9,
        preset,
      })
      expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
      const names = playQuiz(room).map((q) => q.topicName)
      expect(countBy(names)).toEqual({
        Filmski: 3,
        'Kviz općeg znanja': 3,
        [topic.name]: 3,
      })
      expect(hasNeighbours(names)).toBe(false)
    }
  })

  it('takes every published pack of the room language by default', async () => {
    const room = makeRoom('quiz')
    const english = quizPack('movies', 'Movie Night', 20, 'en')
    expect((await start(room, [...QUIZ_PACKS, english])).ok).toBe(true)
    const names = playQuiz(room).map((q) => q.topicName)
    expect(names).toHaveLength(10)
    const packed = names.filter((n) => QUIZ_PACKS.some((p) => p.title === n))
    expect(packed).toHaveLength(5)
    expect(new Set(packed).size).toBe(3)
    expect(names).not.toContain('Movie Night')
  })

  it('plays a loaded collection next to an official pack and a topic, and keeps its questions off the wire', async () => {
    const room = makeRoom('quiz')
    const loaded = putRoomCustomQuizCollection(
      room,
      TV,
      { id: 'col-1', title: 'Obitelj' },
      COLLECTION,
    )
    expect(loaded.ok).toBe(true)
    addRoomCustomQuizQuestion(room, TV, {
      kind: 'type',
      prompt: 'Kako se zove naš pas?',
      answerText: 'Reks',
    })
    updateQuizConfig(room, TV, {
      selectedTopicIds: ['jadran'],
      selectedOfficialPackIds: ['film'],
      questionCount: 12,
    })

    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online: ONLINE },
      'g1',
    )
    expect(view.quizConfig.customCollections).toEqual([
      { id: 'col-1', title: 'Obitelj', itemCount: 5 },
    ])
    expect(view.quizConfig.customQuestions.map((q) => q.prompt)).toEqual([
      'Kako se zove naš pas?',
    ])
    expect(JSON.stringify(view)).not.toContain('Baka')
    expect(JSON.stringify(view)).not.toContain('Obiteljski kviz')

    expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
    const counts = countBy(playQuiz(room).map((q) => q.topicName))
    expect(counts['Pitanje domaćina']).toBe(1)
    expect(counts.Obitelj).toBeGreaterThanOrEqual(3)
    expect(counts.Filmski).toBeGreaterThanOrEqual(3)
    expect(counts['Jadran, otoci i gradovi']).toBeGreaterThanOrEqual(3)
  })

  it('switches a collection off without unloading it, and unloads only the one asked for', async () => {
    const room = makeRoom('quiz')
    for (const id of ['col-1', 'col-2']) {
      putRoomCustomQuizCollection(room, TV, { id, title: id }, COLLECTION)
    }
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: [],
      disabledCollectionIds: ['col-1', 'unknown'],
    })
    expect(room.quizConfig.disabledCollectionIds).toEqual(['col-1'])
    expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
    expect(countBy(playQuiz(room).map((q) => q.topicName))).toEqual({
      'col-2': 5,
    })

    room.phase = 'lobby'
    clearRoomCustomQuizCollection(room, TV, 'col-2')
    expect(room.quizConfig.customCollections?.map((c) => c.id)).toEqual([
      'col-1',
    ])
    expect(room.quizConfig.customOnly).toBe(true)
    expect(await start(room, QUIZ_PACKS)).toEqual({
      ok: false,
      error: 'no_content',
    })
    expect(room.phase).toBe('lobby')
  })

  it('updates a collection loaded a second time and refuses one that does not fit', () => {
    const room = makeRoom('quiz')
    const col = { id: 'col-1', title: 'Obitelj' }
    putRoomCustomQuizCollection(room, TV, col, COLLECTION)
    putRoomCustomQuizCollection(
      room,
      TV,
      { ...col, title: 'Obitelj 2' },
      COLLECTION.slice(0, 2),
    )
    expect(room.quizConfig.customCollections).toEqual([
      { id: 'col-1', title: 'Obitelj 2', itemCount: 2 },
    ])
    expect(room.quizConfig.customQuestions).toHaveLength(2)

    const huge = Array.from({ length: 100 }, (_, i) => ({
      kind: 'type' as const,
      prompt: `${i} ${'p'.repeat(490)}`,
      answerText: 'a'.repeat(240),
      hint: 'h'.repeat(400),
      explanation: 'e'.repeat(720),
    }))
    putRoomCustomQuizCollection(room, TV, { id: 'big', title: 'Big' }, huge)
    const before = room.quizConfig.customQuestions
    expect(
      putRoomCustomQuizCollection(room, TV, { id: 'more', title: 'M' }, huge),
    ).toEqual({ ok: false, error: 'content_full' })
    expect(room.quizConfig.customQuestions).toBe(before)
    expect(JSON.stringify(before).length).toBeLessThanOrEqual(
      CONTENT_LIMITS.maxCustomChars,
    )
    expect(
      putRoomCustomQuizCollection(
        room,
        TV,
        { id: 'custom', title: 'Clash' },
        COLLECTION,
      ),
    ).toEqual({ ok: false, error: 'bad_message' })
  })

  it('asks a question once when two sources share it, but keeps equal prompts with other answers', async () => {
    const room = makeRoom('quiz')
    const ask = (answerText: string) => ({
      kind: 'type' as const,
      prompt: 'Tko je najbrži u ekipi?',
      answerText,
    })
    putRoomCustomQuizCollection(room, TV, { id: 'a', title: 'A' }, [
      ask('Ana'),
      ask('Ivo'),
    ])
    putRoomCustomQuizCollection(room, TV, { id: 'b', title: 'B' }, [
      ask(' ana '),
      ask('Maja'),
    ])
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: [],
      questionCount: 10,
    })
    expect((await start(room, [])).ok).toBe(true)
    expect(playQuiz(room)).toHaveLength(3)
  })

  it('does not ask the last question again when overtime reopens a used-up pool', async () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const room = makeRoom('quiz')
      putRoomCustomQuizCollection(
        room,
        TV,
        { id: 'a', title: 'A' },
        COLLECTION.slice(0, 3),
      )
      updateQuizConfig(room, TV, {
        customOnly: true,
        selectedOfficialPackIds: [],
      })
      await start(room, [], seed)
      const last = playQuiz(room, seed).pop()!
      handleQuizAction(
        room,
        TV,
        { kind: 'continue_quiz' },
        ONLINE,
        9000,
        seededRng(seed),
      )
      expect(room.phase).toBe('playing')
      expect(room.quiz!.round!.question.id).not.toBe(last.id)
    }
  })
})

describe('Starting with official packs', () => {
  function startWith(
    room: GameRoomState,
    fetchPacks: (force: boolean) => Promise<PublicPartyGamePack[]>,
  ) {
    return executeStartGame({
      getRoom: () => room,
      actor: TV,
      hasApi: true,
      fetchPacks,
      getOnline: () => ONLINE,
      now: () => 5000,
      rng: seededRng(3),
    })
  }

  it('reports packs it cannot read when the host picked them, and starts the default mix without them', async () => {
    const down = async () => Promise.reject(new Error('offline'))
    const room = makeRoom('quiz')
    updateQuizConfig(room, TV, { selectedOfficialPackIds: ['film'] })
    expect(await startWith(room, down)).toEqual({
      ok: false,
      error: 'packs_unavailable',
    })
    expect(room.phase).toBe('lobby')

    updateQuizConfig(room, TV, { selectedOfficialPackIds: null })
    expect((await startWith(room, down)).ok).toBe(true)
    expect(room.quiz!.round!.topicId).not.toContain('live:')
  })

  it('looks past the cache for a pack published a moment ago', async () => {
    const room = makeRoom('quiz')
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['film', 'opce'],
    })
    const fetchPacks = vi.fn(async (force: boolean) =>
      force ? QUIZ_PACKS : [FILM],
    )
    expect((await startWith(room, fetchPacks)).ok).toBe(true)
    expect(fetchPacks.mock.calls).toEqual([[false], [true]])
    expect(countBy(playQuiz(room).map((q) => q.topicName))).toEqual({
      Filmski: 5,
      'Kviz općeg znanja': 5,
    })
  })

  it('plays the rest when one of the picked packs was unpublished', async () => {
    const room = makeRoom('quiz')
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['gone', 'opce'],
    })
    expect((await startWith(room, async () => [GENERAL])).ok).toBe(true)
    expect(countBy(playQuiz(room).map((q) => q.topicName))).toEqual({
      'Kviz općeg znanja': 10,
    })

    room.phase = 'lobby'
    updateQuizConfig(room, TV, { selectedOfficialPackIds: ['gone'] })
    expect(await startWith(room, async () => [GENERAL])).toEqual({
      ok: false,
      error: 'no_content',
    })
  })

  it('samples random questions of a large pack, not the first ones as written', () => {
    const big = [quizPack('a', 'A', 100), quizPack('b', 'B', 100)]
    const pool = livePacksToQuizPool(big, 'hr', 'hr', { rng: seededRng(5) })
    expect(pool.questions).toHaveLength(120)
    const beyond = pool.questions.filter((q) => {
      const n = Number(q.id.split('-').pop())
      return n > 60
    })
    expect(beyond.length).toBeGreaterThan(20)
    const onlyB = livePacksToQuizPool(big, 'hr', 'hr', { packIds: ['b'] })
    expect(onlyB.topicNames).toEqual({ 'live:b-slug': 'B' })
    expect(onlyB.questions).toHaveLength(100)
  })
})

describe('Rooms and phones from before the picker', () => {
  it('still loads one official pack to play alone, now shuffled and under its title', async () => {
    const room = makeRoom('quiz')
    putRoomCustomQuizCollection(
      room,
      TV,
      { id: 'col-1', title: 'Obitelj' },
      COLLECTION,
    )
    const loaded = await executeLoadOfficialPack({
      getRoom: () => room,
      actor: TV,
      packId: 'film',
      customOnly: true,
      hasApi: true,
      fetchPacks: async () => QUIZ_PACKS,
      parseQuizItem: (q) => q,
    })
    expect(loaded.ok).toBe(true)
    expect(room.quizConfig.customCollections).toEqual([])
    expect(room.quizConfig.questionCount).toBe(20)

    expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
    const asked = playQuiz(room)
    expect(countBy(asked.map((q) => q.topicName))).toEqual({ Filmski: 20 })
    expect(asked.map((q) => q.prompt)).not.toEqual(
      FILM.items.map((item) => ('prompt' in item ? item.prompt : '')),
    )

    room.phase = 'lobby'
    clearRoomCustomQuizCollection(room, TV)
    expect(room.quizConfig.customOnly).toBe(false)
    expect(room.quizConfig.customQuestions).toHaveLength(0)
  })

  it('starts a stored room that has none of the new fields', async () => {
    const room = makeRoom('quiz')
    delete room.quizConfig.selectedOfficialPackIds
    delete room.quizConfig.customCollections
    delete room.quizConfig.disabledCollectionIds
    room.quizConfig.customOnly = true
    room.quizConfig.collectionTitle = 'Stari paket'
    room.quizConfig.customQuestions = COLLECTION.map((q, i) => ({
      ...q,
      id: `cq-${i}`,
      hint: '',
    }))
    expect((await start(room, QUIZ_PACKS)).ok).toBe(true)
    expect(countBy(playQuiz(room).map((q) => q.topicName))).toEqual({
      'Stari paket': 5,
    })
  })

  it('keeps a removed question from switching the built-in topics on', () => {
    const room = makeRoom('quiz')
    addRoomCustomQuizQuestion(room, TV, {
      kind: 'type',
      prompt: 'Kako se zove naš pas?',
      answerText: 'Reks',
    })
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['film'],
      questionCount: 30,
    })
    const [own] = room.quizConfig.customQuestions
    removeRoomCustomQuizQuestion(room, TV, own!.id)
    expect(room.quizConfig.customQuestions).toHaveLength(0)
    expect(room.quizConfig.customOnly).toBe(true)
    expect(room.quizConfig.selectedOfficialPackIds).toEqual(['film'])
    expect(room.quizConfig.questionCount).toBe(30)
  })

  it('goes back to all topics and packs when the question language changes', () => {
    const room = makeRoom('quiz')
    updateQuizConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['film'],
      selectedTopicIds: ['jadran'],
    })
    putRoomCustomDebateCollection(room, TV, { id: 'd', title: 'D' }, [
      { statement: 'Kava je bolja hladna', stanceA: '', stanceB: '' },
    ])
    updateDebateConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['x'],
    })
    setRoomLocale(room, TV, 'en', 'en')
    expect(room.quizConfig).toMatchObject({
      customOnly: false,
      selectedOfficialPackIds: null,
      selectedTopicIds: [],
    })
    expect(room.debateConfig).toMatchObject({
      customOnly: true,
      selectedOfficialPackIds: null,
    })
  })
})

describe('Debate with several packs', () => {
  const HOT = debatePack('hot', 'Vruće teze', 10)
  const OFFICE = debatePack('office', 'Uredske svađe', 10)

  /** Plays every round of the session and lists the shown topic and statement. */
  function playDebate(room: GameRoomState, seed = 5) {
    const rng = seededRng(seed)
    const rounds: { match: number; topicName: string; statement: string }[] = []
    while (room.phase === 'playing') {
      const match = room.debate!.match!
      rounds.push({
        match: match.matchNumber,
        topicName: match.topicName,
        statement: match.statement,
      })
      match.phase =
        match.round < match.totalRounds ? 'round_result' : 'match_result'
      if (match.phase === 'match_result') room.debate!.matchesPlayed += 1
      handleDebateAction(room, TV, { kind: 'next_step' }, ONLINE, 9000, rng)
    }
    return rounds
  }

  it('takes turns between two packs and the built-in topics in every round', async () => {
    const room = makeRoom('debate')
    updateDebateConfig(room, TV, {
      selectedOfficialPackIds: ['hot', 'office'],
      matchesCount: 4,
      roundsPerMatch: 3,
    })
    expect((await start(room, [HOT, OFFICE, FILM])).ok).toBe(true)
    const rounds = playDebate(room)
    const names = rounds.map((r) => r.topicName)
    expect(rounds).toHaveLength(12)
    expect(hasNeighbours(names)).toBe(false)
    expect(countBy(names)).toMatchObject({
      'Vruće teze': 3,
      'Uredske svađe': 3,
    })
    expect(new Set(rounds.map((r) => r.statement)).size).toBe(12)
  })

  it('shuffles one pack and never draws from topics that are off', async () => {
    const room = makeRoom('debate')
    updateDebateConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: ['hot'],
      matchesCount: 3,
      roundsPerMatch: 3,
    })
    expect((await start(room, [HOT, OFFICE])).ok).toBe(true)
    const rounds = playDebate(room)
    expect(countBy(rounds.map((r) => r.topicName))).toEqual({ 'Vruće teze': 9 })
    expect(new Set(rounds.map((r) => r.statement)).size).toBe(9)
    expect(rounds.map((r) => r.statement)).not.toEqual(
      HOT.items
        .slice(0, 9)
        .map((item) => ('statement' in item ? item.statement : '')),
    )
  })

  it('plays a collection and own prompts together, each under its own name', async () => {
    const room = makeRoom('debate')
    putRoomCustomDebateCollection(room, TV, { id: 'c', title: 'Kućne teme' }, [
      { statement: 'Suđe se pere odmah', stanceA: '', stanceB: '' },
      { statement: 'Prozor mora biti otvoren', stanceA: '', stanceB: '' },
    ])
    addRoomCustomPrompt(room, TV, 'Mačka smije na krevet', '', '')
    updateDebateConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: [],
      matchesCount: 1,
      roundsPerMatch: 3,
    })
    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online: ONLINE },
      null,
    )
    expect(view.debateConfig.customCollections).toEqual([
      { id: 'c', title: 'Kućne teme', itemCount: 2 },
    ])
    expect(JSON.stringify(view)).not.toContain('Suđe')
    expect((await start(room, [])).ok).toBe(true)
    expect(countBy(playDebate(room).map((r) => r.topicName))).toEqual({
      'Kućne teme': 2,
      'Vlastita tema': 1,
    })
  })

  it('keeps one theme per match while only built-in topics play', async () => {
    const room = makeRoom('debate')
    updateDebateConfig(room, TV, {
      selectedOfficialPackIds: [],
      matchesCount: 3,
      roundsPerMatch: 3,
    })
    expect((await start(room, [HOT])).ok).toBe(true)
    const rounds = playDebate(room)
    for (const match of [1, 2, 3]) {
      const names = rounds
        .filter((r) => r.match === match)
        .map((r) => r.topicName)
      expect(names).toHaveLength(3)
      expect(new Set(names).size).toBe(1)
    }
    expect(new Set(rounds.map((r) => r.topicName)).size).toBe(3)
  })

  it('refuses to start with nothing selected and leaves the scores alone', async () => {
    const room = makeRoom('debate')
    room.players[0]!.points = 420
    updateDebateConfig(room, TV, {
      customOnly: true,
      selectedOfficialPackIds: [],
    })
    expect(await start(room, [HOT])).toEqual({ ok: false, error: 'no_content' })
    expect(room.phase).toBe('lobby')
    expect(room.players[0]!.points).toBe(420)
  })
})
