// ============================================================
// Bez Filtera unit tests — pairing, secret redaction, shop, twists, voting, guesses
// ============================================================

import { describe, expect, it } from 'vitest'
import { createGameRoomState, handleDebateAction, joinPlayer, startRoomGame, tickRoomTimer, toggleRoomScoreboard, toRecipientState, updateDebateConfig, } from '../../src/room-core'
import { DEBATE_CONTENT_HR } from './content-hr'
import { DEBATE_PERSONAS } from './personas'
import { DEBATE_SCORING, DEBATE_SHOP_COSTS } from './types'

function fixedRng(): () => number {
  let seed = 42
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function makeRoom(playerNames: string[]) {
  const room = createGameRoomState(
    'ABCD2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    'debate',
    1000,
  )
  for (let i = 0; i < playerNames.length; i += 1) {
    joinPlayer(room, `secret-player-key-${i + 1}-0000`, playerNames[i]!)
  }
  const online = new Set(room.players.map((p) => p.id))
  return { room, online }
}

describe('Bez Filtera content pack & personas', () => {
  it('ships 34 unique personas and 30 topics with 90+ prompts, 20 twists, and 25 words', () => {
    expect(DEBATE_PERSONAS).toHaveLength(34)
    expect(DEBATE_CONTENT_HR.topics).toHaveLength(30)
    expect(DEBATE_CONTENT_HR.prompts.length).toBeGreaterThanOrEqual(90)
    expect(DEBATE_CONTENT_HR.twists).toHaveLength(20)
    expect(DEBATE_CONTENT_HR.forcedWords).toHaveLength(25)
    const topicIds = new Set(DEBATE_CONTENT_HR.topics.map((t) => t.id))
    for (const prompt of DEBATE_CONTENT_HR.prompts) {
      expect(topicIds.has(prompt.topicId)).toBe(true)
      expect(prompt.hintsA.length).toBeGreaterThanOrEqual(2)
      expect(prompt.hintsB.length).toBeGreaterThanOrEqual(2)
      expect(prompt.statement).not.toContain('—')
    }
  })
})

describe('Bez Filtera state machine', () => {
  it('strictly hides secret personas from TV, audience, and the opposing debater', () => {
    const { room, online } = makeRoom(['Ana', 'Borna', 'Cora', 'Dario'])
    const rng = fixedRng()
    const started = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
      rng,
    )
    expect(started.ok).toBe(true)
    const match = room.debate!.match!
    const aId = match.sideA.guestId
    const bId = match.sideB.guestId
    const spectatorId = room.players.find(
      (p) => p.id !== aId && p.id !== bId,
    )!.id

    const tvState = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(tvState.debate!.personasRevealed).toBe(false)
    expect(tvState.debate!.sideA.personaId).toBeNull()
    expect(tvState.debate!.sideB.personaId).toBeNull()
    expect(tvState.debate!.myDebater).toBeNull()

    const specState = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      spectatorId,
    )
    expect(specState.debate!.sideA.personaId).toBeNull()
    expect(specState.debate!.sideB.personaId).toBeNull()
    expect(specState.debate!.myDebater).toBeNull()

    const aState = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      aId,
    )
    expect(aState.debate!.sideA.personaId).toBeNull()
    expect(aState.debate!.sideB.personaId).toBeNull()
    expect(aState.debate!.myDebater!.personaId).toBe(match.sideA.personaId)
    expect(aState.debate!.myDebater!.hints).toHaveLength(1)

    const bState = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      bId,
    )
    expect(bState.debate!.myDebater!.personaId).toBe(match.sideB.personaId)
    expect(bState.debate!.myDebater!.personaId).not.toBe(
      aState.debate!.myDebater!.personaId,
    )
  })

  it('supports points-out shop actions: buy hint, force word, and swap persona', () => {
    const { room, online } = makeRoom(['Ana', 'Borna', 'Cora'])
    const rng = fixedRng()
    startRoomGame(room, { kind: 'tv' }, online, rng)
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'start_round' },
      online,
      2000,
      rng,
    )

    const match = room.debate!.match!
    const aId = match.sideA.guestId
    const bId = match.sideB.guestId
    const playerA = room.players.find((p) => p.id === aId)!
    const playerB = room.players.find((p) => p.id === bId)!
    expect(playerA.points).toBe(DEBATE_SCORING.starterPoints)

    // Debater A buys an extra hint (costs 1 pt).
    const hintRes = handleDebateAction(
      room,
      { kind: 'guest', guestId: aId },
      { kind: 'buy_hint' },
      online,
      2500,
      rng,
    )
    expect(hintRes.ok).toBe(true)
    expect(playerA.points).toBe(
      DEBATE_SCORING.starterPoints - DEBATE_SHOP_COSTS.extraHint,
    )
    expect(match.sideA.hintsUnlocked).toBe(2)

    // Debater B forces a word onto Debater A (costs 2 pts).
    const wordRes = handleDebateAction(
      room,
      { kind: 'guest', guestId: bId },
      { kind: 'force_word' },
      online,
      2600,
      rng,
    )
    expect(wordRes.ok).toBe(true)
    expect(playerB.points).toBe(0)
    expect(match.sideA.forcedWord).not.toBeNull()

    // Give A 2 points and swap persona once.
    playerA.points = 3
    const beforePersona = match.sideA.personaId
    const swapRes = handleDebateAction(
      room,
      { kind: 'guest', guestId: aId },
      { kind: 'swap_persona' },
      online,
      2700,
      rng,
    )
    expect(swapRes.ok).toBe(true)
    expect(match.sideA.personaId).not.toBe(beforePersona)
    expect(match.sideA.personaId).not.toBe(match.sideB.personaId)
    expect(playerA.points).toBe(1)

    // Second swap in same match is blocked.
    playerA.points = 5
    const secondSwap = handleDebateAction(
      room,
      { kind: 'guest', guestId: aId },
      { kind: 'swap_persona' },
      online,
      2800,
      rng,
    )
    expect(secondSwap.ok).toBe(false)
  })

  it('runs a full 3-round match with Round 3 Preokret twist, voting, secret guess bonus, and reveal', () => {
    const { room, online } = makeRoom(['Ana', 'Borna', 'Cora', 'Dario'])
    const rng = fixedRng()
    updateDebateConfig(
      room,
      { kind: 'tv' },
      {
        roundsPerMatch: 3,
        matchesCount: 2,
        personaMode: 'secret',
        twistRound: true,
        guessBonus: true,
      },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng)
    const match = room.debate!.match!
    const aId = match.sideA.guestId
    const bId = match.sideB.guestId
    const voters = room.players
      .filter((p) => p.id !== aId && p.id !== bId)
      .map((p) => p.id)

    let now = 10_000
    // Round 1: match_intro -> prep -> arguing -> rebuttal -> voting -> round_result
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'start_round' },
      online,
      now,
      rng,
    )
    expect(match.phase).toBe('prep')
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'skip_prep' },
      online,
      now + 1000,
      rng,
    )
    expect(match.phase).toBe('arguing')
    // Active speaker finishes early -> rebuttal -> voting
    handleDebateAction(
      room,
      { kind: 'guest', guestId: aId },
      { kind: 'finish_turn' },
      online,
      now + 2000,
      rng,
    )
    expect(match.phase).toBe('rebuttal')
    handleDebateAction(
      room,
      { kind: 'guest', guestId: bId },
      { kind: 'finish_turn' },
      online,
      now + 3000,
      rng,
    )
    expect(match.phase).toBe('voting')
    // Both spectators vote for A -> auto-closes voting
    for (const v of voters) {
      handleDebateAction(
        room,
        { kind: 'guest', guestId: v },
        { kind: 'vote', side: 'a' },
        online,
        now + 4000,
        rng,
      )
    }
    expect(match.phase).toBe('round_result')
    expect(match.roundsWonA).toBe(1)

    // Round 2: B leads, voters pick B
    now += 10_000
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      now,
      rng,
    )
    expect(match.round).toBe(2)
    expect(match.leadSide).toBe('b')
    expect(match.phase).toBe('prep')
    // Timer ticks prep -> arguing -> rebuttal -> voting
    tickRoomTimer(room, online, match.phaseEndsAt!, rng)
    expect(match.phase).toBe('arguing')
    tickRoomTimer(room, online, match.phaseEndsAt!, rng)
    expect(match.phase).toBe('rebuttal')
    tickRoomTimer(room, online, match.phaseEndsAt!, rng)
    expect(match.phase).toBe('voting')
    for (const v of voters) {
      handleDebateAction(
        room,
        { kind: 'guest', guestId: v },
        { kind: 'vote', side: 'b' },
        online,
        now + 5000,
        rng,
      )
    }
    expect(match.phase).toBe('round_result')
    expect(match.roundsWonB).toBe(1)

    // Round 3: triggers Preokret twist_reveal before prep!
    now += 20_000
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      now,
      rng,
    )
    expect(match.round).toBe(3)
    expect(match.phase).toBe('twist_reveal')
    expect(match.twist).not.toBeNull()
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'skip_prep' },
      online,
      now + 1000,
      rng,
    )
    expect(match.phase).toBe('prep')
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'skip_prep' },
      online,
      now + 2000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      now + 3000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      now + 4000,
      rng,
    )
    for (const v of voters) {
      handleDebateAction(
        room,
        { kind: 'guest', guestId: v },
        { kind: 'vote', side: 'a' },
        online,
        now + 5000,
        rng,
      )
    }
    expect(match.phase).toBe('round_result')
    expect(match.roundsWonA).toBe(2)

    // After final round -> enters persona_guess in secret mode
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      now + 6000,
      rng,
    )
    expect(match.phase).toBe('persona_guess')
    expect(match.guessChoicesA).toContain(match.sideA.personaId)
    expect(match.guessChoicesB).toContain(match.sideB.personaId)
    // Before masks drop, lastPersonaId stays null so mid-game scoreboard peek never leaks secrets
    const preRevealTv = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(preRevealTv.players.every((p) => p.lastPersonaId === null)).toBe(
      true,
    )

    // Voter 0 guesses both right; Voter 1 guesses wrong
    const wrongA = match.guessChoicesA.find(
      (id) => id !== match.sideA.personaId,
    )!
    const wrongB = match.guessChoicesB.find(
      (id) => id !== match.sideB.personaId,
    )!
    handleDebateAction(
      room,
      { kind: 'guest', guestId: voters[0]! },
      {
        kind: 'guess',
        guessA: match.sideA.personaId,
        guessB: match.sideB.personaId,
      },
      online,
      now + 7000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'guest', guestId: voters[1]! },
      { kind: 'guess', guessA: wrongA, guessB: wrongB },
      online,
      now + 8000,
      rng,
    )
    expect(match.phase).toBe('match_result')
    expect(match.matchWinner).toBe('a')

    // TV now sees revealed personas!
    const revealTv = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(revealTv.debate!.personasRevealed).toBe(true)
    expect(revealTv.debate!.sideA.personaId).toBe(match.sideA.personaId)
    expect(revealTv.debate!.sideB.personaId).toBe(match.sideB.personaId)
    expect(
      revealTv.players.find((p) => p.id === match.sideA.guestId)!.lastPersonaId,
    ).toBe(match.sideA.personaId)
    expect(
      revealTv.players.find((p) => p.id === match.sideB.guestId)!.lastPersonaId,
    ).toBe(match.sideB.personaId)

    // Voter 0 got +2 guess points on top of starter 2
    expect(room.players.find((p) => p.id === voters[0])!.points).toBe(4)

    // Next step launches Match 2 with fresh least-played pair (the 2 voters!)
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      now + 9000,
      rng,
    )
    const match2 = room.debate!.match!
    expect(match2.matchNumber).toBe(2)
    expect(new Set([match2.sideA.guestId, match2.sideB.guestId])).toEqual(
      new Set(voters),
    )
  })

  it('keeps the match winner on stage in winner_stays rotation mode', () => {
    const { room, online } = makeRoom(['Ana', 'Borna', 'Cora'])
    const rng = fixedRng()
    updateDebateConfig(
      room,
      { kind: 'tv' },
      {
        roundsPerMatch: 1,
        matchesCount: 2,
        personaMode: 'public',
        rotationMode: 'winner_stays',
        twistRound: false,
        guessBonus: false,
      },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng)
    const m1 = room.debate!.match!
    const winnerId = m1.sideB.guestId
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'start_round' },
      online,
      1000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'skip_prep' },
      online,
      2000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      3000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      4000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'close_vote', overrideWinner: 'b' },
      online,
      5000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      6000,
      rng,
    )
    expect(m1.phase).toBe('match_result')

    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      7000,
      rng,
    )
    expect(room.debate!.match!.sideA.guestId).toBe(winnerId)
    expect(room.debate!.match!.sideB.guestId).not.toBe(winnerId)
  })

  it('reveals personas ONLY to audience guests in audience mode while hiding from TV and opposing debater', () => {
    const { room, online } = makeRoom(['Ana', 'Borna', 'Cora'])
    const rng = fixedRng()
    updateDebateConfig(
      room,
      { kind: 'guest', guestId: 'g1' },
      { personaMode: 'audience', roundsPerMatch: 1, matchesCount: 1 },
    )
    expect(
      startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online, rng).ok,
    ).toBe(true)
    const match = room.debate!.match!
    const aId = match.sideA.guestId
    const bId = match.sideB.guestId
    const voterId = room.players.find((p) => p.id !== aId && p.id !== bId)!.id

    // TV stays hidden so debaters cannot peek at their opponent on screen
    const tvView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(tvView.debate!.sideA.personaId).toBeNull()
    expect(tvView.debate!.sideB.personaId).toBeNull()

    // Debater A sees ONLY their own persona, not B's
    const aView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      aId,
    )
    expect(aView.debate!.sideA.personaId).toBeNull()
    expect(aView.debate!.sideB.personaId).toBeNull()
    expect(aView.debate!.myDebater!.personaId).toBe(match.sideA.personaId)

    // Audience voter sees BOTH personas so they can judge the acting
    const voterView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      voterId,
    )
    expect(voterView.debate!.sideA.personaId).toBe(match.sideA.personaId)
    expect(voterView.debate!.sideB.personaId).toBe(match.sideB.personaId)

    // Completing round skips persona_guess and goes straight to match_result
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'start_round' },
      online,
      1000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'skip_prep' },
      online,
      2000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      3000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'finish_turn' },
      online,
      4000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'guest', guestId: voterId },
      { kind: 'vote', side: 'a' },
      online,
      5000,
      rng,
    )
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      6000,
      rng,
    )
    expect(match.phase).toBe('match_result')
  })

  it('supports reversible scoreboard peek, 2-player 3-round play, and continuing +1 match from scoreboard', () => {
    const { room, online } = makeRoom(['Ana', 'Borna'])
    const rng = fixedRng()
    updateDebateConfig(
      room,
      { kind: 'tv' },
      { roundsPerMatch: 3, matchesCount: 1, twistRound: true },
    )
    startRoomGame(room, { kind: 'tv' }, online, rng)
    expect(room.debate!.match!.totalRounds).toBe(3)

    // Peek at scoreboard mid-game and return without losing match state
    expect(toggleRoomScoreboard(room, { kind: 'tv' }, true).ok).toBe(true)
    expect(room.scoreboardOpen).toBe(true)
    expect(room.phase).toBe('playing')
    expect(toggleRoomScoreboard(room, { kind: 'tv' }, false).ok).toBe(true)
    expect(room.scoreboardOpen).toBe(false)

    // Play all 3 rounds with 2 players (no extra voters)
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'start_round' },
      online,
      1000,
      rng,
    )
    for (let r = 1; r <= 3; r += 1) {
      if (r === 3) {
        expect(room.debate!.match!.phase).toBe('twist_reveal')
        handleDebateAction(
          room,
          { kind: 'tv' },
          { kind: 'skip_prep' },
          online,
          r * 10_000,
          rng,
        )
      }
      expect(room.debate!.match!.round).toBe(r)
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'skip_prep' },
        online,
        r * 10_000 + 1000,
        rng,
      )
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'finish_turn' },
        online,
        r * 10_000 + 2000,
        rng,
      )
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'finish_turn' },
        online,
        r * 10_000 + 3000,
        rng,
      )
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'close_vote', overrideWinner: r === 2 ? 'b' : 'a' },
        online,
        r * 10_000 + 4000,
        rng,
      )
      expect(room.debate!.match!.phase).toBe('round_result')
      const last =
        room.debate!.match!.roundHistory[
          room.debate!.match!.roundHistory.length - 1
        ]
      expect(last?.hostDecided).toBe(true)
      expect(last?.winner).toBe(r === 2 ? 'b' : 'a')
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'next_step' },
        online,
        r * 10_000 + 5000,
        rng,
      )
    }

    expect(room.debate!.match!.phase).toBe('match_result')
    // Move to final scoreboard, then continue +1 match keeping accumulated points
    handleDebateAction(
      room,
      { kind: 'tv' },
      { kind: 'next_step' },
      online,
      50_000,
      rng,
    )
    expect(room.phase).toBe('scoreboard')
    const ptsBefore = room.players.map((p) => p.points)
    expect(
      handleDebateAction(
        room,
        { kind: 'tv' },
        { kind: 'continue_match' },
        online,
        51_000,
        rng,
      ).ok,
    ).toBe(true)
    expect(room.phase).toBe('playing')
    expect(room.debate!.match!.matchNumber).toBe(2)
    expect(room.players.map((p) => p.points)).toEqual(ptsBefore)
  })
})
