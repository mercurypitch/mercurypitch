// ============================================================
// GameRoom Durable Object & worker router tests
// ============================================================

import { describe, expect, it } from 'vitest'
import { createGameRoomState, joinPlayer, selectGame, startRoomGame, toRecipientState, } from './room-core'

describe('Games room-core shared platform', () => {
  it('promotes the first player to host and preserves host identity on reconnect', () => {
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

    // Joining with the TV host token grants host role to another player.
    const promoted = joinPlayer(room, 'secret-two-00000000', '', true)
    expect(promoted.ok).toBe(true)
    if (!promoted.ok) return
    expect(promoted.player.isHost).toBe(true)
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
})
