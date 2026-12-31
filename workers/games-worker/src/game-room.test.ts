// ============================================================
// GameRoom Durable Object & worker router tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { createGameRoomState, joinPlayer, makePlayerHost, selectGame, setRoomTheme, startRoomGame, toRecipientState, } from './room-core'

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
  })
})
