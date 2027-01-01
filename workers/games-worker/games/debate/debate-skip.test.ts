// ============================================================
// Bez Filtera skip tests — a new topic for the same two debaters
// ============================================================

import { describe, expect, it } from 'vitest'
import { loadRoomCustomDebateCollection, setRoomLocale, toggleRoomScoreboard, } from '../../src/room-core'
import type { PartyRoom } from '../../src/testing/party-room'
import { debateAct, debateUntil, GUEST, HOST, partyRoom, playDebate, playedIds, seededRng, startGame, tryDebate, viewFor, } from '../../src/testing/party-room'
import type { DebateMatchState, DebatePhase } from './types'

const SKIP = { kind: 'skip_prompt' } as const

function openDebate(playerCount = 3, seed = 4): PartyRoom {
  const party = partyRoom('debate', playerCount)
  startGame(party, seededRng(seed))
  return party
}

const matchOf = (party: PartyRoom): DebateMatchState =>
  party.room.debate!.match!

/** Everything a skip has to leave alone. */
function keptBySkip(match: DebateMatchState) {
  const { matchNumber, round, totalRounds, phase, twist, leadSide } = match
  const { roundsWonA, roundsWonB, roundHistory } = match
  const castOf = (side: DebateMatchState['sideA']) => ({
    guestId: side.guestId,
    personaId: side.personaId,
    swappedPersona: side.swappedPersona,
    forcedWord: side.forcedWord,
    sentForcedWord: side.sentForcedWord,
  })
  return structuredClone({
    ...{ matchNumber, round, totalRounds, phase, twist, leadSide },
    ...{ roundsWonA, roundsWonB, roundHistory },
    sideA: castOf(match.sideA),
    sideB: castOf(match.sideB),
  })
}

/** Everything that belongs to the prompt on the table. */
function promptOf(match: DebateMatchState) {
  const { topicId, topicName, promptId, statement, hintsA, hintsB } = match
  const stances = [match.sideA.stance, match.sideB.stance]
  return { topicId, topicName, promptId, statement, hintsA, hintsB, stances }
}

describe('Skipping a debate prompt', () => {
  it.each(['match_intro', 'prep', 'twist_reveal'] as const)(
    'swaps the whole prompt during %s and nothing else',
    (phase) => {
      const party = openDebate()
      debateUntil(party, 'prep')
      debateAct(party, { kind: 'force_word' }, undefined, {
        kind: 'guest',
        guestId: matchOf(party).sideA.guestId,
      })
      if (phase === 'match_intro') startNextMatch(party)
      debateUntil(party, phase)
      const match = matchOf(party)
      const before = promptOf(match)
      const kept = keptBySkip(match)
      const points = party.room.players.map((p) => p.points)

      expect(tryDebate(party, SKIP).ok).toBe(true)

      const after = promptOf(match)
      expect(after.promptId).not.toBe(before.promptId)
      expect(after.topicId).not.toBe(before.topicId)
      expect(after.topicName).not.toBe(before.topicName)
      expect(after.statement).not.toBe(before.statement)
      expect(after.stances).not.toEqual(before.stances)
      expect(after.hintsA).not.toEqual(before.hintsA)
      expect(after.hintsB).not.toEqual(before.hintsB)
      expect(keptBySkip(match)).toEqual(kept)
      expect(party.room.players.map((p) => p.points)).toEqual(points)
      expect(party.room.notice?.text).toBe('Nova tema')
      expect(playedIds(party.room.seenDebatePromptIds).slice(-2)).toEqual([
        before.promptId,
        after.promptId,
      ])
      expect(viewFor(party, 'g2').debate).toMatchObject({
        promptId: after.promptId,
        statement: after.statement,
      })
    },
  )

  it('keeps the forced words of the round', () => {
    const party = openDebate()
    debateUntil(party, 'prep')
    const { sideA, sideB } = matchOf(party)
    debateAct(party, { kind: 'force_word' }, undefined, {
      kind: 'guest',
      guestId: sideA.guestId,
    })
    const word = sideB.forcedWord
    expect(word).toBeTruthy()
    debateAct(party, SKIP)
    expect(matchOf(party).sideB.forcedWord).toBe(word)
  })

  it('gives the debaters their full time to prepare again', () => {
    const party = openDebate()
    debateUntil(party, 'prep')
    party.now += 9_000
    const outcome = tryDebate(party, SKIP)
    expect(outcome).toEqual({ ok: true, nextAlarmAt: party.now + 15_000 })
    expect(matchOf(party).phaseEndsAt).toBe(party.now + 15_000)
  })

  it('lets the twist card run on, with the same twist', () => {
    const party = openDebate()
    debateUntil(party, 'twist_reveal')
    const { phaseEndsAt, twist } = matchOf(party)
    expect(tryDebate(party, SKIP)).toEqual({
      ok: true,
      nextAlarmAt: phaseEndsAt,
    })
    expect(matchOf(party)).toMatchObject({ phaseEndsAt, twist })
  })

  it('waits for the host before the first round, without a timer', () => {
    const party = openDebate()
    expect(tryDebate(party, SKIP)).toEqual({ ok: true, nextAlarmAt: null })
    expect(matchOf(party).phaseEndsAt).toBeNull()
  })

  it.each([
    'arguing',
    'rebuttal',
    'voting',
    'round_result',
    'persona_guess',
    'match_result',
  ] satisfies DebatePhase[])(
    'is refused during %s and changes nothing',
    (phase) => {
      const party = openDebate()
      debateUntil(party, phase)
      const before = structuredClone(party.room)
      expect(tryDebate(party, SKIP)).toEqual({
        ok: false,
        error: 'invalid_action',
      })
      expect(party.room).toEqual(before)
    },
  )

  it('belongs to the host phone and the TV remote', () => {
    const party = openDebate()
    const { promptId } = matchOf(party)
    expect(tryDebate(party, SKIP, GUEST)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(matchOf(party).promptId).toBe(promptId)
    expect(tryDebate(party, SKIP, { kind: 'tv' }).ok).toBe(true)
    expect(matchOf(party).promptId).not.toBe(promptId)
  })

  it('skips once when the host taps twice, without an error on the phone', () => {
    const party = openDebate()
    const { promptId } = viewFor(party, 'g1').debate!
    debateAct(party, { ...SKIP, promptId })
    const skippedOnce = structuredClone(party.room)
    expect(tryDebate(party, { ...SKIP, promptId })).toEqual({ ok: true })
    expect(party.room).toEqual(skippedOnce)
  })

  it('is refused when the selection has a single prompt', () => {
    const party = partyRoom('debate', 2)
    loadRoomCustomDebateCollection(
      party.room,
      HOST,
      'Jedna tema',
      [{ statement: 'Jedina tema večeri', stanceA: 'Za', stanceB: 'Protiv' }],
      true,
    )
    startGame(party)
    const before = structuredClone(party.room)
    expect(tryDebate(party, SKIP)).toEqual({
      ok: false,
      error: 'invalid_action',
    })
    expect(party.room).toEqual(before)
  })

  it('pays back the hints bought for the skipped prompt', () => {
    const party = openDebate()
    debateUntil(party, 'prep')
    const { sideA } = matchOf(party)
    const speaker = { kind: 'guest', guestId: sideA.guestId } as const
    const player = party.room.players.find((p) => p.id === sideA.guestId)!
    const points = player.points
    debateAct(party, { kind: 'buy_hint' }, undefined, speaker)
    expect(player.points).toBe(points - 1)
    expect(matchOf(party).sideA.hintsUnlocked).toBe(2)

    debateAct(party, SKIP)

    expect(player.points).toBe(points)
    expect(matchOf(party).sideA.hintsUnlocked).toBe(1)
    expect(viewFor(party, sideA.guestId).debate?.myDebater?.hints).toEqual([
      matchOf(party).hintsA[0],
    ])
  })

  it('stays on the new topic for the rest of the match', () => {
    const party = openDebate()
    const rng = seededRng(6)
    const skipped = matchOf(party)
    const { topicId: oldTopic, promptId: oldPrompt } = skipped
    debateAct(party, SKIP, rng)
    const { topicId } = matchOf(party)
    const { topics, prompts } = playDebate(party, rng)
    expect(topics.slice(0, 3)).toEqual([topicId, topicId, topicId])
    expect(topicId).not.toBe(oldTopic)
    expect(prompts).not.toContain(oldPrompt)
  })

  it('announces the new topic in the language of the room', () => {
    const party = openDebate()
    setRoomLocale(party.room, HOST, 'en')
    debateAct(party, SKIP)
    expect(party.room.notice?.text).toBe('New topic')
  })

  it('closes the scoreboard overlay, so the new topic is on screen', () => {
    const party = openDebate()
    toggleRoomScoreboard(party.room, HOST, true)
    debateAct(party, SKIP)
    expect(party.room.scoreboardOpen).toBe(false)
  })
})

/** Plays the open match out, so the next one is at its intro. */
function startNextMatch(party: PartyRoom): void {
  debateUntil(party, 'match_result')
  debateAct(party, { kind: 'next_step' })
}
