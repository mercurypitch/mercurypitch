// ============================================================
// Lobby pack picker rules — taps, shortcuts, question filter and counts
// ============================================================

import { describe, expect, it } from 'vitest'
import { OWN_ITEMS_ID } from '../games/content-sources'
import { buildPromptPool } from '../games/debate/prompt-pool'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import { buildQuestionPool } from '../games/quiz/question-pool'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import { questionCountChoices } from './guest-quiz-setup'
import type { LobbyRoom, SelectionPatch } from './pack-selection'
import { chooseQuestionFilter, countPlayed, countSelected, isEverythingOn, isPacksOnly, itemsText, lobbyContentOf, quickSelect, selectionOf, toggleRow, topicsText, } from './pack-selection'

const PUBLISHED = [
  { id: 'p-film', slug: 'film', title: 'Filmski', itemCount: 20 },
  { id: 'p-znanje', slug: 'opce', title: 'Kviz općeg znanja', itemCount: 20 },
]

function roomOf(
  gameId: 'quiz' | 'debate' = 'quiz',
  patch: Partial<LobbyRoom['quizConfig']> &
    Partial<LobbyRoom['debateConfig']> = {},
): LobbyRoom {
  return {
    gameId,
    locale: 'hr',
    contentPack: 'hr',
    quizConfig: {
      ...DEFAULT_QUIZ_CONFIG,
      selectedTopicIds: [],
      customQuestions: [],
      ...(gameId === 'quiz' ? patch : {}),
    },
    debateConfig: {
      ...DEFAULT_DEBATE_CONFIG,
      selectedTopicIds: [],
      customPrompts: [],
      ...(gameId === 'debate' ? patch : {}),
    },
  }
}

function withPatch(room: LobbyRoom, patch: object): LobbyRoom {
  return room.gameId === 'quiz'
    ? { ...room, quizConfig: { ...room.quizConfig, ...patch } }
    : { ...room, debateConfig: { ...room.debateConfig, ...patch } }
}

/** Taps rows one after another, each on top of the selection the last one left. */
function tap(room: LobbyRoom, ...keys: string[]): LobbyRoom {
  return keys.reduce(
    (current, key) =>
      withPatch(
        current,
        toggleRow(
          lobbyContentOf(current, PUBLISHED),
          selectionOf(current),
          key,
        ),
      ),
    room,
  )
}

function quick(room: LobbyRoom, set: 'all' | 'packs' | 'none'): LobbyRoom {
  return withPatch(
    room,
    quickSelect(lobbyContentOf(room, PUBLISHED), selectionOf(room), set),
  )
}

function keysOn(room: LobbyRoom): string[] {
  const { packs, topics } = lobbyContentOf(room, PUBLISHED)
  return [...packs, ...topics].filter((r) => r.on).map((r) => r.key)
}

describe('what a fresh room plays', () => {
  it('has every published pack and every topic on', () => {
    const content = lobbyContentOf(roomOf(), PUBLISHED)
    expect(isEverythingOn(content)).toBe(true)
    expect(content.packs.map((p) => p.title)).toEqual([
      'Filmski',
      'Kviz općeg znanja',
    ])
    expect(content.topics).toHaveLength(11)
    expect(content.total).toBe(
      buildQuestionPool(roomOf().quizConfig).length + 40,
    )
  })

  it('counts debate prompts the same way', () => {
    const content = lobbyContentOf(roomOf('debate'), PUBLISHED)
    expect(content.topics).toHaveLength(30)
    expect(content.total).toBe(
      buildPromptPool(roomOf('debate').debateConfig).length + 40,
    )
  })
})

describe('tapping rows', () => {
  it('takes one pack out and keeps the rest', () => {
    const room = tap(roomOf(), 'pack:p-film')
    expect(room.quizConfig).toMatchObject({
      customOnly: false,
      selectedTopicIds: [],
      selectedOfficialPackIds: ['p-znanje'],
    })
  })

  it('goes back to "every pack" when the last missing one is on again', () => {
    const room = tap(roomOf(), 'pack:p-film', 'pack:p-film')
    expect(room.quizConfig.selectedOfficialPackIds).toBeNull()
    expect(isEverythingOn(lobbyContentOf(room, PUBLISHED))).toBe(true)
  })

  it('builds two packs and one topic from an empty selection', () => {
    const room = tap(
      quick(roomOf(), 'none'),
      'pack:p-film',
      'pack:p-znanje',
      'topic:pop-muzika',
    )
    expect(keysOn(room)).toEqual([
      'pack:p-film',
      'pack:p-znanje',
      'topic:pop-muzika',
    ])
    expect(lobbyContentOf(room, PUBLISHED).total).toBe(52)
  })

  it('leaves the packs on when the last topic goes off', () => {
    const oneTopic = tap(quick(roomOf(), 'none'), 'topic:jadran')
    const room = tap(oneTopic, 'pack:p-film', 'pack:p-znanje', 'topic:jadran')
    expect(keysOn(room)).toEqual(['pack:p-film', 'pack:p-znanje'])
    expect(room.quizConfig.customOnly).toBe(true)
  })

  it('does not bring other packs in with the first topic', () => {
    const older = roomOf('quiz', {
      customOnly: true,
      selectedOfficialPackIds: null,
      customQuestions: [{ id: 'q1', kind: 'type', prompt: 'Tko?', hint: '' }],
    })
    expect(keysOn(older)).toEqual([`own:${OWN_ITEMS_ID}`])
    expect(keysOn(tap(older, 'topic:jadran'))).toEqual([
      `own:${OWN_ITEMS_ID}`,
      'topic:jadran',
    ])
  })

  it('switches a loaded collection off without touching anything else', () => {
    const room = roomOf('debate', {
      customCollections: [{ id: 'c1', title: 'Kućne teze', itemCount: 4 }],
    })
    const off = tap(room, 'own:c1')
    expect(off.debateConfig).toMatchObject({
      customOnly: false,
      selectedTopicIds: [],
      selectedOfficialPackIds: null,
      disabledCollectionIds: ['c1'],
    })
    expect(keysOn(tap(off, 'own:c1'))).toContain('own:c1')
  })
})

describe('shortcuts', () => {
  const room = roomOf('quiz', {
    customCollections: [{ id: 'c1', title: 'Obitelj', itemCount: 8 }],
  })

  it('"packs only" keeps collections and official packs', () => {
    const packs = quick(room, 'packs')
    expect(keysOn(packs)).toEqual(['own:c1', 'pack:p-film', 'pack:p-znanje'])
    expect(isPacksOnly(lobbyContentOf(packs, PUBLISHED))).toBe(true)
    expect(lobbyContentOf(packs, PUBLISHED).total).toBe(48)
  })

  it('"clear" switches everything off and "all" brings it back', () => {
    const none = quick(room, 'none')
    expect(countSelected(lobbyContentOf(none, PUBLISHED))).toBe(0)
    expect(none.quizConfig.selectedOfficialPackIds).toEqual([])
    expect(isEverythingOn(lobbyContentOf(quick(none, 'all'), PUBLISHED))).toBe(
      true,
    )
  })
})

describe('what the room has already played', () => {
  const room = roomOf('quiz', {
    customCollections: [{ id: 'c1', title: 'Obitelj', itemCount: 8 }],
    customQuestions: [{ id: 'q1', kind: 'type', prompt: 'Tko?', hint: '' }],
  })
  const PLAYED = {
    jadran: 5,
    'live:film': 4,
    'live:opce': 3,
    'custom:c1': 2,
    custom: 1,
  }
  const played = (of: LobbyRoom, seen: Record<string, number> = PLAYED) =>
    countPlayed(lobbyContentOf(of, PUBLISHED), seen)

  it('counts packs, collections, own questions and topics that are on', () => {
    expect(played(room)).toBe(15)
    expect(played(tap(room, 'pack:p-film'))).toBe(11)
    expect(played(tap(room, 'topic:jadran', 'own:c1'))).toBe(8)
    expect(played(quick(room, 'packs'))).toBe(10)
    expect(played(quick(room, 'none'))).toBe(0)
  })

  it('never counts more of a source than it holds now', () => {
    expect(played(room, { 'live:film': 25 })).toBe(20)
    expect(played(room, { 'live:unpublished': 9 })).toBe(0)
  })
})

describe('packs that have not loaded yet', () => {
  function tapUnseen(room: LobbyRoom, key: string): SelectionPatch {
    return toggleRow(lobbyContentOf(room, null), selectionOf(room), key)
  }

  it('still count as selected and stay selected', () => {
    const room = roomOf('quiz', {
      customOnly: true,
      selectedOfficialPackIds: ['p-film', 'p-znanje'],
    })
    expect(countSelected(lobbyContentOf(room, null))).toBe(2)
    expect(tapUnseen(room, 'topic:jadran')).toMatchObject({
      customOnly: false,
      selectedOfficialPackIds: ['p-film', 'p-znanje'],
    })
  })

  it('stay on "every pack" while a topic is on', () => {
    expect(
      tapUnseen(roomOf(), 'topic:jadran').selectedOfficialPackIds,
    ).toBeNull()
  })
})

describe('question filter', () => {
  it('lists only topics with a match and keeps the packs', () => {
    const room = tap(roomOf(), 'pack:p-film')
    const next = withPatch(
      room,
      chooseQuestionFilter(room, PUBLISHED, 'estimates'),
    )
    const content = lobbyContentOf(next, PUBLISHED)
    expect(content.topics.length).toBeLessThan(11)
    expect(content.topics.every((t) => t.on && t.count > 0)).toBe(true)
    expect(next.quizConfig.selectedOfficialPackIds).toEqual(['p-znanje'])
  })

  it('returns to every topic when the filter goes away', () => {
    const filtered = withPatch(
      roomOf(),
      chooseQuestionFilter(roomOf(), PUBLISHED, 'estimates'),
    )
    const back = withPatch(
      filtered,
      chooseQuestionFilter(filtered, PUBLISHED, 'all'),
    )
    expect(isEverythingOn(lobbyContentOf(back, PUBLISHED))).toBe(true)
  })

  it('keeps chosen topics that still have a match', () => {
    const room = tap(
      quick(roomOf(), 'none'),
      'topic:cijene-brojke',
      'topic:jadran',
    )
    const next = chooseQuestionFilter(room, PUBLISHED, 'estimates')
    const on = keysOn(withPatch(room, next))
    expect(on).toContain('topic:cijene-brojke')
    expect(on.every((k) => /cijene-brojke|jadran/.test(k))).toBe(true)
  })

  it('switches the matching topics on when only packs were playing', () => {
    const packs = quick(roomOf(), 'packs')
    const next = withPatch(
      packs,
      chooseQuestionFilter(packs, PUBLISHED, 'hard'),
    )
    const content = lobbyContentOf(next, PUBLISHED)
    expect(content.topics.length).toBeGreaterThan(0)
    expect(content.topics.every((t) => t.on)).toBe(true)
    expect(next.quizConfig.customOnly).toBe(false)
  })

  it('sets up the voiced round with its rules', () => {
    expect(
      chooseQuestionFilter(roomOf(), PUBLISHED, 'voice_demo'),
    ).toMatchObject({ voiceHost: true, waitForRead: true, questionCount: 12 })
  })
})

describe('question counts and nouns', () => {
  const values = (total: number, current: number) =>
    questionCountChoices(total, current).map((c) => c.value)

  it('offers more than one pack holds, up to all of a small pool', () => {
    expect(values(40, 10)).toEqual([6, 10, 15, 20, 30, 40])
    expect(questionCountChoices(40, 10).pop()).toEqual({
      value: 40,
      isAll: true,
    })
  })

  it('leaves "all" out of a pool larger than a game can be', () => {
    expect(values(194, 12)).toEqual([6, 10, 12, 15, 20, 30])
  })

  it('offers only "all" when the pool is tiny', () => {
    expect(values(3, 10)).toEqual([3])
  })

  it('declines Croatian nouns', () => {
    expect([1, 2, 5, 11, 21].map((n) => itemsText(n, 'quiz', 'hr'))).toEqual([
      '1 pitanje',
      '2 pitanja',
      '5 pitanja',
      '11 pitanja',
      '21 pitanje',
    ])
    expect([1, 3, 12, 22].map((n) => itemsText(n, 'debate', 'hr'))).toEqual([
      '1 tvrdnja',
      '3 tvrdnje',
      '12 tvrdnji',
      '22 tvrdnje',
    ])
    expect([1, 4, 14].map((n) => topicsText(n, 'hr'))).toEqual([
      '1 tema',
      '4 teme',
      '14 tema',
    ])
    expect(itemsText(1, 'debate', 'en')).toBe('1 prompt')
  })
})
