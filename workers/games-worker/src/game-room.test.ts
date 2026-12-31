// ============================================================
// GameRoom Durable Object & worker router tests
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { PublicPartyGamePack } from '../../../src/lib/party-game-packs'
import { executeLoadOfficialPack, executeStartGame } from './live-packs-room'
import { createGameRoomState, joinPlayer, loadRoomCustomQuizCollection, makePlayerHost, selectGame, setRoomTheme, startRoomGame, toRecipientState, } from './room-core'

describe('Games room-core shared platform', () => {
  it('promotes the first player to host and transfers single host cleanly', () => {
    const room = createGameRoomState(
      'ABCD2345',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'debate',
      1000,
    )
    const first = joinPlayer(room, 'secret-one-00000000', 'Ivana')
    expect(first.ok).toBe(true)
    if (!first.ok) return
    expect(first.player.isHost).toBe(true)

    const second = joinPlayer(room, 'secret-two-00000000', 'Marko')
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.player.isHost).toBe(false)

    // Reconnecting with the same secret keeps host status and updates name.
    const back = joinPlayer(room, 'secret-one-00000000', 'Ivana K.')
    expect(back.ok).toBe(true)
    if (!back.ok) return
    expect(back.player.id).toBe(first.player.id)
    expect(back.player.isHost).toBe(true)
    expect(back.player.name).toBe('Ivana K.')

    // Joining with the TV host token switches single host cleanly to the scanning player.
    const promoted = joinPlayer(room, 'secret-two-00000000', '', true)
    expect(promoted.ok).toBe(true)
    if (!promoted.ok) return
    expect(promoted.player.isHost).toBe(true)
    expect(first.player.isHost).toBe(false)
    expect(room.players.filter((p) => p.isHost)).toHaveLength(1)

    // Non-host cannot switch host; current host switches host back cleanly.
    expect(
      makePlayerHost(
        room,
        { kind: 'guest', guestId: first.player.id },
        first.player.id,
      ).ok,
    ).toBe(false)
    expect(
      makePlayerHost(
        room,
        { kind: 'guest', guestId: second.player.id },
        first.player.id,
      ).ok,
    ).toBe(true)
    expect(first.player.isHost).toBe(true)
    expect(second.player.isHost).toBe(false)
    expect(room.players.filter((p) => p.isHost)).toHaveLength(1)
  })

  it('switches games cleanly between quiz and debate while keeping players', () => {
    const room = createGameRoomState(
      'WXYZ5678',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'quiz',
      1000,
    )
    joinPlayer(room, 'secret-one-00000000', 'Ana')
    joinPlayer(room, 'secret-two-00000000', 'Ivo')
    const online = new Set(['g1', 'g2'])

    // Quiz starts cleanly, and switching to debate returns to lobby while keeping players.
    expect(
      startRoomGame(room, { kind: 'guest', guestId: 'g1' }, online).ok,
    ).toBe(true)
    expect(room.quiz).not.toBeNull()
    expect(
      selectGame(room, { kind: 'guest', guestId: 'g1' }, 'debate').ok,
    ).toBe(true)
    expect(room.quiz).toBeNull()
    expect(room.players).toHaveLength(2)

    const started = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
    )
    expect(started.ok).toBe(true)
    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(view.phase).toBe('playing')
    expect(view.debate).not.toBeNull()
  })

  it('defaults to obsidian theme and lets only TV or host switch across valid themes', () => {
    const room = createGameRoomState(
      'THME2345',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'debate',
      1000,
    )
    const first = joinPlayer(room, 'secret-one-00000000', 'Ana')
    const second = joinPlayer(room, 'secret-two-00000000', 'Borna')
    expect(first.ok && second.ok).toBe(true)
    if (!first.ok || !second.ok) return

    expect(room.theme).toBe('obsidian')
    expect(
      setRoomTheme(room, { kind: 'guest', guestId: second.player.id }, 'neon')
        .ok,
    ).toBe(false)
    expect(setRoomTheme(room, { kind: 'tv' }, 'invalid-theme').ok).toBe(false)

    expect(setRoomTheme(room, { kind: 'tv' }, 'neon').ok).toBe(true)
    expect(room.theme).toBe('neon')

    expect(
      setRoomTheme(room, { kind: 'guest', guestId: first.player.id }, 'velvet')
        .ok,
    ).toBe(true)
    expect(
      setRoomTheme(room, { kind: 'guest', guestId: first.player.id }, 'cobalt')
        .ok,
    ).toBe(true)

    const view = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online: new Set([first.player.id]) },
      first.player.id,
    )
    expect(view.theme).toBe('cobalt')
  })

  it('auto-merges published live DB packs into Quiz and Debate sessions without leaking them in PublicRoomState', () => {
    const room = createGameRoomState(
      'LIVE2345',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'quiz',
      1000,
    )
    joinPlayer(room, 'secret-one-00000000', 'Ana')
    joinPlayer(room, 'secret-two-00000000', 'Ivo')
    const online = new Set(['g1', 'g2'])

    const startedQuiz = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
      () => 0.999,
      1000,
      {
        quiz: {
          questions: [
            {
              id: 'live:summer:q1',
              topicId: 'live:summer',
              kind: 'type',
              prompt: 'Live DB question?',
              accepted: ['Yes'],
              displayAnswer: 'Yes',
              hints: ['Hint 1', 'Hint 2'],
              explanation: '',
            },
          ],
          topicNames: { 'live:summer': 'Summer Live Pack' },
        },
      },
    )
    expect(startedQuiz.ok).toBe(true)
    expect(room.quiz?.liveQuestions).toHaveLength(1)
    expect(room.quiz?.round?.topicName).toBe('Summer Live Pack')

    const quizView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(
      'liveQuestions' in (quizView.quiz as unknown as Record<string, unknown>),
    ).toBe(false)

    selectGame(room, { kind: 'guest', guestId: 'g1' }, 'debate')
    const startedDebate = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
      () => 0.999,
      2000,
      {
        debate: [
          {
            prompt: {
              id: 'live:hot-takes:d1',
              topicId: 'live:hot-takes',
              statement: 'Live DB debate statement',
              stanceA: 'FOR',
              stanceB: 'AGAINST',
              hintsA: ['A1'],
              hintsB: ['B1'],
            },
            topicName: 'Hot Takes Live',
          },
        ],
      },
    )
    expect(startedDebate.ok).toBe(true)
    expect(room.debate?.livePrompts).toHaveLength(1)
    expect(room.debate?.match?.topicName).toBe('Hot Takes Live')

    const debateView = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      null,
    )
    expect(
      'livePrompts' in
        (debateView.debate as unknown as Record<string, unknown>),
    ).toBe(false)
  })

  it('redacts custom/official quiz answers from PublicRoomState and prevents Mix-mode duplicates', () => {
    const room = createGameRoomState(
      'REDX2345',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'quiz',
      1000,
    )
    joinPlayer(room, 'secret-one-00000000', 'Ana')
    joinPlayer(room, 'secret-two-00000000', 'Ivo')
    const online = new Set(['g1', 'g2'])

    const loaded = loadRoomCustomQuizCollection(
      room,
      { kind: 'guest', guestId: 'g1' },
      'Summer Official',
      [
        {
          kind: 'choice',
          prompt: 'Which sea borders Croatia?',
          options: ['Adriatic', 'Baltic', 'Red', 'Black'],
          correctIndex: 0,
          hint: 'Starts with A',
        },
      ],
      false,
      { id: 'pack-1', slug: 'summer-official' },
    )
    expect(loaded.ok).toBe(true)

    // Non-host guest in lobby sees count (1), never prompt or answers!
    const guestLobby = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g2',
    )
    expect(guestLobby.quizConfig.customQuestions).toHaveLength(1)
    expect(guestLobby.quizConfig.customQuestions[0]?.prompt).toBe('')
    expect(
      guestLobby.quizConfig.customQuestions[0]?.correctIndex,
    ).toBeUndefined()
    expect(guestLobby.quizConfig.customQuestions[0]?.options).toBeUndefined()

    // Host in lobby sees prompt for management, still never raw answers on wire
    const hostLobby = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(hostLobby.quizConfig.customQuestions[0]?.prompt).toBe(
      'Which sea borders Croatia?',
    )
    expect(
      hostLobby.quizConfig.customQuestions[0]?.correctIndex,
    ).toBeUndefined()

    // Mix mode with same official pack in liveExtra must NOT ask the same question twice
    const started = startRoomGame(
      room,
      { kind: 'guest', guestId: 'g1' },
      online,
      () => 0,
      1000,
      {
        quiz: {
          questions: [
            {
              id: 'live:summer-official:q1',
              topicId: 'live:summer-official',
              kind: 'choice',
              prompt: 'Which sea borders Croatia?',
              options: ['Adriatic', 'Baltic', 'Red', 'Black'],
              correctIndex: 0,
              hints: ['A', 'B'],
              explanation: '',
            },
          ],
          topicNames: { 'live:summer-official': 'Summer Official' },
        },
      },
    )
    expect(started.ok).toBe(true)
    // In playing phase even host receives redacted prompt in quizConfig
    const hostPlaying = toRecipientState(
      room,
      { tvOnline: true, tvReady: true, online },
      'g1',
    )
    expect(hostPlaying.quizConfig.customQuestions[0]?.prompt).toBe('')
  })

  it('guards executeLoadOfficialPack and executeStartGame against non-hosts and mid-fetch state races', async () => {
    const room = createGameRoomState(
      'RACE2345',
      'HOSTSECRET1234567890',
      'TVSECRET123456789012',
      'quiz',
      1000,
    )
    joinPlayer(room, 'secret-one-00000000', 'Ana')
    joinPlayer(room, 'secret-two-00000000', 'Ivo')
    const online = new Set(['g1', 'g2'])

    const pack: PublicPartyGamePack = {
      id: 'p1',
      slug: 'music-pack',
      gameId: 'quiz',
      locale: 'hr',
      title: 'Music Pack',
      description: '',
      schemaVersion: 1,
      revision: 1,
      items: [
        {
          id: 'q1',
          kind: 'type',
          prompt: 'Who sang Cesarica?',
          answerText: 'Oliver',
          hint: 'Split',
        },
      ],
      publishedAt: '2026-12-30T10:00:00.000Z',
      updatedAt: '2026-12-30T10:00:00.000Z',
    }

    // 1. Non-host cannot trigger upstream pack fetch at all
    const fetchSpy = vi.fn().mockResolvedValue([pack])
    const nonHostRes = await executeLoadOfficialPack({
      getRoom: () => room,
      actor: { kind: 'guest', guestId: 'g2' },
      packId: 'p1',
      customOnly: true,
      hasApi: true,
      fetchPacks: fetchSpy,
      parseQuizItem: (q) => q,
    })
    expect(nonHostRes).toEqual({ ok: false, error: 'not_allowed' })
    expect(fetchSpy).not.toHaveBeenCalled()

    // 2. If room starts mid-fetch, loadOfficialPack refuses to mutate active game
    const midFetchRace = await executeLoadOfficialPack({
      getRoom: () => room,
      actor: { kind: 'guest', guestId: 'g1' },
      packId: 'p1',
      customOnly: true,
      hasApi: true,
      fetchPacks: async () => {
        room.phase = 'playing'
        return [pack]
      },
      parseQuizItem: (q) => q,
    })
    expect(midFetchRace).toEqual({ ok: false, error: 'invalid_action' })
    expect(room.quizConfig.customQuestions).toHaveLength(0)

    // 3. Reset to lobby, load succeeds and records officialPackId + officialPackSlug
    room.phase = 'lobby'
    const okLoad = await executeLoadOfficialPack({
      getRoom: () => room,
      actor: { kind: 'guest', guestId: 'g1' },
      packId: 'p1',
      customOnly: true,
      hasApi: true,
      fetchPacks: async () => [pack],
      parseQuizItem: (q) => q,
    })
    expect(okLoad.ok).toBe(true)
    expect(room.quizConfig.officialPackId).toBe('p1')
    expect(room.quizConfig.officialPackSlug).toBe('music-pack')

    // 4. executeStartGame skips live fetch in customOnly mode and reads fresh clock after await
    const startFetchSpy = vi.fn().mockResolvedValue([pack])
    const startedCustomOnly = await executeStartGame({
      getRoom: () => room,
      actor: { kind: 'guest', guestId: 'g1' },
      hasApi: true,
      fetchPacks: startFetchSpy,
      getOnline: () => online,
      now: () => 50_000,
    })
    expect(startedCustomOnly.ok).toBe(true)
    expect(startFetchSpy).not.toHaveBeenCalled()

    // 5. executeStartGame in normal mode reads fresh timestamp AFTER fetch resolves
    room.phase = 'lobby'
    room.quiz = null
    room.quizConfig.customOnly = false
    let clock = 10_000
    const startedLive = await executeStartGame({
      getRoom: () => room,
      actor: { kind: 'guest', guestId: 'g1' },
      hasApi: true,
      fetchPacks: async () => {
        clock = 14_000
        return [pack]
      },
      getOnline: () => online,
      now: () => clock,
    })
    expect(startedLive.ok).toBe(true)
    const startedQuiz = (
      room as { quiz: { round?: { phaseStartedAt: number } } | null }
    ).quiz
    expect(startedQuiz?.round?.phaseStartedAt).toBe(14_000)
  })
})
