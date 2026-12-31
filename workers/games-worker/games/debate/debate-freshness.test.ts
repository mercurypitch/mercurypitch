// ============================================================
// Bez Filtera freshness tests — one room, several debates in a row
// ============================================================

import { describe, expect, it } from 'vitest'
import { addRoomCustomPrompt, playAgainRoom, selectGame, updateDebateConfig, } from '../../src/room-core'
import type { PartyRoom } from '../../src/testing/party-room'
import { debateAct, debateUntil, freshInLobby, HOST, partyRoom, playDebate, playQuiz, seededRng, startGame, viewFor, } from '../../src/testing/party-room'
import { ALL_PERSONA_IDS } from './personas'
import type { DebateConfig, DebateMatchState } from './types'

function debateRoom(
  playerCount: number,
  patch: Partial<DebateConfig> = {},
): PartyRoom {
  const party = partyRoom('debate', playerCount)
  configure(party, patch)
  return party
}

function configure({ room }: PartyRoom, patch: Partial<DebateConfig>): void {
  expect(updateDebateConfig(room, HOST, patch).ok).toBe(true)
}

const matchOf = (party: PartyRoom): DebateMatchState =>
  party.room.debate!.match!

function guestActor(guestId: string) {
  return { kind: 'guest', guestId } as const
}

describe('Bez Filtera across games in one room', () => {
  it('repeats no prompt and no twist: rematch, lobby, and a detour to the quiz', () => {
    const party = debateRoom(4)
    const rng = seededRng(7)
    startGame(party, rng)
    const games = [playDebate(party, rng)]

    startGame(party, rng)
    games.push(playDebate(party, rng))

    playAgainRoom(party.room, HOST)
    startGame(party, rng)
    games.push(playDebate(party, rng))

    selectGame(party.room, HOST, 'quiz')
    startGame(party, rng)
    playQuiz(party, rng)
    selectGame(party.room, HOST, 'debate')
    startGame(party, rng)
    games.push(playDebate(party, rng))

    const prompts = games.flatMap((g) => g.prompts)
    expect(prompts).toHaveLength(36)
    expect(new Set(prompts).size).toBe(36)
    const twists = games.flatMap((g) => g.twists)
    expect(twists).toHaveLength(12)
    expect(new Set(twists).size).toBe(12)
  })

  it.each(['secret', 'public'] as const)(
    'gives nobody the persona of their previous debate (%s personas)',
    (personaMode) => {
      const party = debateRoom(2, { personaMode, matchesCount: 1 })
      // The same dice every time: only the memory can change the outcome.
      const casts: Record<string, string>[] = []
      for (let game = 0; game < 4; game += 1) {
        startGame(party)
        casts.push(...playDebate(party, () => 0).casts)
        playAgainRoom(party.room, HOST)
      }
      for (let i = 1; i < casts.length; i += 1) {
        expect(casts[i]!.g1).not.toBe(casts[i - 1]!.g1)
        expect(casts[i]!.g2).not.toBe(casts[i - 1]!.g2)
      }
    },
  )

  it('checks the second debater on their own', () => {
    const party = debateRoom(2)
    startGame(party)
    const { sideA, sideB } = matchOf(party)
    const [first, second] = [sideA.personaId, sideB.personaId]
    playAgainRoom(party.room, HOST)
    party.room.players[1]!.lastPersonaId = second
    startGame(party)
    expect(matchOf(party).sideA.personaId).toBe(first)
    expect(matchOf(party).sideB.personaId).not.toBe(second)
  })

  it('does not hand the previous persona back in exchange for a new one', () => {
    const party = debateRoom(2)
    startGame(party)
    const { sideA, sideB } = matchOf(party)
    const previous = ALL_PERSONA_IDS.find(
      (id) => id !== sideA.personaId && id !== sideB.personaId,
    )!
    party.room.players[0]!.lastPersonaId = previous
    const offered = new Set<string>()
    for (let i = 0; i < ALL_PERSONA_IDS.length; i += 1) {
      const copy = { ...party, room: structuredClone(party.room) }
      debateAct(copy, { kind: 'swap_persona' }, () => {
        return i / ALL_PERSONA_IDS.length
      })
      offered.add(matchOf(copy).sideA.personaId)
    }
    const ruledOut = [previous, sideA.personaId, sideB.personaId]
    expect([...offered].sort()).toEqual(
      ALL_PERSONA_IDS.filter((id) => !ruledOut.includes(id)).sort(),
    )
  })

  it('keeps a mask everybody saw last time out of the guesses', () => {
    const party = debateRoom(3, { matchesCount: 1, roundsPerMatch: 1 })
    const lastMasks: Record<string, string> = {}
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seededRng(seed)
      startGame(party, rng)
      debateUntil(party, 'persona_guess', rng)
      const { sideA, sideB, guessChoicesA, guessChoicesB } = matchOf(party)
      expect(guessChoicesA).toHaveLength(4)
      expect(guessChoicesA).not.toContain(lastMasks[sideA.guestId])
      expect(guessChoicesB).not.toContain(lastMasks[sideB.guestId])
      Object.assign(lastMasks, ...playDebate(party, rng).casts)
    }
  })

  it('never puts the mask of an earlier game on the TV', () => {
    const party = debateRoom(2, { matchesCount: 1, roundsPerMatch: 1 })
    const shown = () => viewFor(party, null).players.map((p) => p.lastPersonaId)
    startGame(party)
    playDebate(party, seededRng(1))
    expect(shown()).not.toContain(null)
    startGame(party)
    expect(shown()).toEqual([null, null])
    expect(JSON.stringify(viewFor(party, null))).not.toContain(
      'previousPersonaId',
    )
  })

  it('forces every word of the list once before one comes back', () => {
    const party = debateRoom(2, { matchesCount: 1 })
    const rng = seededRng(13)
    const words: string[] = []
    for (let game = 0; game < 12; game += 1) {
      startGame(party, rng)
      debateUntil(party, 'prep', rng)
      for (const id of ['g1', 'g2']) {
        debateAct(party, { kind: 'force_word' }, rng, guestActor(id))
      }
      const { sideA, sideB } = matchOf(party)
      words.push(sideA.forcedWord!, sideB.forcedWord!)
      playDebate(party, rng)
    }
    expect(words).toHaveLength(24)
    expect(new Set(words).size).toBe(24)
  })

  it('starts one played-out topic over in the order it was seen and keeps the memory of the others', () => {
    const party = debateRoom(3, {
      matchesCount: 1,
      roundsPerMatch: 1,
      selectedTopicIds: ['posao'],
    })
    const rng = seededRng(5)
    startGame(party, rng)
    playDebate(party, rng)

    playAgainRoom(party.room, HOST)
    configure(party, { roundsPerMatch: 3, selectedTopicIds: ['hrana'] })
    startGame(party, rng)
    const first = playDebate(party, rng)
    startGame(party, rng)
    const second = playDebate(party, rng)
    expect(new Set(first.prompts).size).toBe(3)
    expect(second.prompts).toEqual(first.prompts)
    expect(first.notices).toEqual([null, null, null])
    // Said once, as the new pass starts.
    expect(second.notices).toEqual([
      'Sve iz ovog odabira je odigrano. Kreće novi krug',
      null,
      null,
    ])

    playAgainRoom(party.room, HOST)
    configure(party, { selectedTopicIds: ['posao'] })
    expect(freshInLobby(party)).toEqual([3, 4])
  })

  it('opens the next debate with another topic than the last one', () => {
    const party = debateRoom(2, {
      matchesCount: 1,
      roundsPerMatch: 1,
      selectedTopicIds: ['posao', 'hrana'],
    })
    const rng = seededRng(17)
    const topics: string[] = []
    for (let game = 0; game < 6; game += 1) {
      startGame(party, rng)
      topics.push(...playDebate(party, rng).topics)
    }
    for (let i = 1; i < topics.length; i += 1) {
      expect(topics[i]).not.toBe(topics[i - 1])
    }
  })

  it('plays the prompts a host wrote first, and not again in the next debate', () => {
    const party = debateRoom(2, { matchesCount: 1, roundsPerMatch: 1 })
    addRoomCustomPrompt(
      party.room,
      HOST,
      'Naša prva tema večeri',
      'Za',
      'Protiv',
    )
    const [own] = party.room.debateConfig.customPrompts
    const rng = seededRng(3)
    startGame(party, rng)
    expect(playDebate(party, rng).prompts).toEqual([own!.id])
    startGame(party, rng)
    expect(playDebate(party, rng).prompts).not.toContain(own!.id)
  })
})

describe('Who debates next', () => {
  it('opens every rematch with another pair when three play', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const party = debateRoom(3, { matchesCount: 1, roundsPerMatch: 1 })
      const rng = seededRng(seed)
      const pairs: string[] = []
      for (let game = 0; game < 6; game += 1) {
        startGame(party, rng)
        pairs.push(...playDebate(party, rng).pairs)
      }
      expect([...pairs.slice(0, 3)].sort()).toEqual(['g1|g2', 'g1|g3', 'g2|g3'])
      expect(pairs.slice(3)).toEqual(pairs.slice(0, 3))
    }
  })

  it('lets nobody debate twice in a game while others still wait', () => {
    // Five players, so the pair that met longest ago is often not the fair one.
    const party = debateRoom(5, { matchesCount: 2, roundsPerMatch: 1 })
    for (let seed = 1; seed <= 20; seed += 1) {
      const rng = seededRng(seed)
      startGame(party, rng)
      const { pairs } = playDebate(party, rng)
      expect(new Set(pairs.flatMap((p) => p.split('|'))).size).toBe(4)
    }
  })

  it('sends a champion every challenger in turn', () => {
    const party = debateRoom(4, {
      matchesCount: 3,
      roundsPerMatch: 1,
      rotationMode: 'winner_stays',
    })
    const rng = seededRng(23)
    startGame(party, rng)
    const champion = matchOf(party).sideA.guestId
    // The helper lets side A win, and the winner stays on side A.
    const { pairs } = playDebate(party, rng)
    const challengers = pairs.map((p) =>
      p.split('|').filter((id) => id !== champion),
    )
    expect(challengers.map((c) => c.length)).toEqual([1, 1, 1])
    expect(new Set(challengers.flat()).size).toBe(3)
  })

  it('keeps the only two players together', () => {
    const party = debateRoom(2, { matchesCount: 2, roundsPerMatch: 1 })
    startGame(party, seededRng(1))
    expect(playDebate(party, seededRng(1)).pairs).toEqual(['g1|g2', 'g1|g2'])
  })
})
