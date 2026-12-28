// ============================================================
// Party TV after a song — when its singer gets a card
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem, PublicPlayed, PublicState } from '../src/protocol'
import { scoreMs } from './score-show'
import type { AfterSong } from './tv-after'
import { CHEERS_MS, createAfterSong, createOkGuard, needsBackEntry, scoreCardAction, shouldStageSong, } from './tv-after'

const ana: PublicItem = {
  id: 'i1',
  media: { kind: 'youtube', id: 'v1' },
  title: 'A song',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}
const onChange = vi.fn()
const onOver = vi.fn()
const light = vi.fn()
let after: AfterSong
let totals: Record<string, number> = {}

const cheer = (n = 1, guestId = 'g2', itemId = 'i1'): void => {
  totals[guestId] = (totals[guestId] ?? 0) + n
  const total = totals[guestId]
  after.onCheer({ t: 'cheer', itemId, guestId, n, total })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.clearAllMocks()
  totals = {}
  after = createAfterSong({ onChange, onOver, light })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('after a song', () => {
  it('its score gets a card, for as long as it takes', () => {
    after.sung(ana, 80)
    expect(after.card()).toEqual({ item: ana, score: 80, cheers: {} })
    vi.advanceTimersByTime(scoreMs(80) - 1)
    expect(onOver).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(after.card()).toBe(null)
    expect(onOver).toHaveBeenCalledTimes(1)
  })

  it('nobody’s cheers and no score: the next one is called up at once', () => {
    after.sung(ana, null)
    expect(after.card()).toBe(null)
  })

  it('cheers get one too, with the lights of whoever sent them', () => {
    cheer(2, 'g2')
    cheer(1, 'g3')
    light.mockClear()
    after.sung(ana, null)
    const cheers = { g2: 2, g3: 1 }
    expect(after.card()).toEqual({ item: ana, score: null, cheers })
    vi.advanceTimersByTime(3000)
    expect(light.mock.calls).toEqual([
      ['g2', 1],
      ['g3', 1],
      ['g2', 1],
    ])
    vi.advanceTimersByTime(CHEERS_MS - 3000)
    expect(after.card()).toBe(null)
  })

  it('the lights that come with the card are eight at most, shared out', () => {
    cheer(1, 'g3')
    cheer(60, 'g2')
    cheer(20, 'g4')
    light.mockClear()
    after.sung(ana, null)
    vi.advanceTimersByTime(CHEERS_MS)
    const names = light.mock.calls.map(([guestId]) => guestId as string)
    expect(names).toHaveLength(8)
    // Whoever cheered the most first, and everybody early on.
    expect(names.slice(0, 3)).toEqual(['g2', 'g4', 'g3'])
    expect(names.filter((name) => name === 'g3')).toHaveLength(1)
  })

  it('a score has fireworks of its own, and none of theirs again', () => {
    cheer(3)
    light.mockClear()
    after.sung(ana, 80)
    vi.advanceTimersByTime(CHEERS_MS)
    expect(light).not.toHaveBeenCalled()
  })

  it('the clapping that starts when the singing stops brings the card up', () => {
    after.sung(ana, null)
    vi.advanceTimersByTime(2000)
    cheer(4)
    expect(after.card()?.cheers).toEqual({ g2: 4 })
    expect(light).toHaveBeenCalledWith('g2', 4)
    cheer(1)
    cheer(2, 'g3')
    expect(after.card()?.cheers).toEqual({ g2: 5, g3: 2 })
  })

  it('late cheers for the song before it don’t', () => {
    after.sung(ana, null)
    cheer(1, 'g2', 'i0')
    expect(after.card()).toBe(null)
  })

  it('but not once the next song plays', () => {
    after.sung(ana, null)
    after.next()
    cheer(4)
    expect(after.card()).toBe(null)
    // The light goes up all the same.
    expect(light).toHaveBeenCalledWith('g2', 4)
  })

  it('nor after somebody pressed on', () => {
    after.sung(ana, 40)
    after.close()
    expect(onOver).toHaveBeenCalledTimes(1)
    cheer()
    expect(after.card()).toBe(null)
    vi.advanceTimersByTime(60_000)
    expect(onOver).toHaveBeenCalledTimes(1)
  })

  it('it never goes in the middle of the clapping, but it does go', () => {
    cheer()
    after.sung(ana, null)
    vi.advanceTimersByTime(CHEERS_MS - 100)
    cheer()
    vi.advanceTimersByTime(2000)
    expect(after.card()?.cheers).toEqual({ g2: 2 })
    vi.advanceTimersByTime(500)
    expect(after.card()).toBe(null)

    after.sung({ ...ana, id: 'i2' }, null)
    let stood = 0
    while (stood < 60_000 && (stood === 0 || after.card() !== null)) {
      cheer(1, 'g2', 'i2')
      vi.advanceTimersByTime(500)
      stood += 500
    }
    expect(stood).toBeLessThan(20_000)
  })

  it('a score keeps its card for no shorter than it would without cheers', () => {
    after.sung(ana, 100)
    cheer()
    vi.advanceTimersByTime(scoreMs(100) - 1)
    expect(after.card()).toMatchObject({ score: 100, cheers: { g2: 1 } })
  })

  it('knows from the room what was cheered before this page was loaded', () => {
    after.sung({ ...ana, cheers: { g2: 7, g3: 1 } }, null)
    expect(after.card()?.cheers).toEqual({ g2: 7, g3: 1 })
    totals = { g2: 7 }
    cheer()
    expect(after.card()?.cheers).toEqual({ g2: 8, g3: 1 })
  })

  it('the page is drawn anew for the card, not for a light', () => {
    cheer(3)
    expect(light).toHaveBeenCalledTimes(1)
    expect(onChange).not.toHaveBeenCalled()
    after.sung(ana, null)
    expect(onChange).toHaveBeenCalledTimes(1)
    cheer()
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('brings up the end screen whenever the singer was heard without a score', () => {
    after.sung(ana, null, 'original')
    expect(after.card()).toEqual({
      item: ana,
      score: null,
      voice: 'original',
      cheers: {},
    })
    vi.advanceTimersByTime(CHEERS_MS - 1)
    expect(after.card()?.voice).toBe('original')
    vi.advanceTimersByTime(1)
    expect(after.card()).toBe(null)
    expect(onOver).toHaveBeenCalledTimes(1)

    cheer(2, 'g2', 'i2')
    light.mockClear()
    after.sung({ ...ana, id: 'i2' }, null, 'few')
    expect(after.card()).toEqual({
      item: { ...ana, id: 'i2' },
      score: null,
      voice: 'few',
      cheers: { g2: 2 },
    })
    // A voice card has fireworks of its own, not the cheers-only volley.
    vi.advanceTimersByTime(CHEERS_MS)
    expect(light).not.toHaveBeenCalled()
  })
})

describe('room-owned end card (party.after)', () => {
  const ben: PublicItem = {
    id: 'i2',
    media: { kind: 'youtube', id: 'v2' },
    title: 'Next song',
    by: '',
    guestId: 'g2',
    guestName: 'Ben',
    arrival: 'here',
  }

  function roomState(over: Partial<PublicState> = {}): PublicState {
    const played: PublicPlayed = {
      ...ana,
      ended: 'sung',
      score: 84,
      cheers: { g2: 2 },
    }
    return {
      code: 'ABCD2345',
      status: 'open',
      tvOnline: true,
      tvReady: true,
      tvBehind: false,
      tvReceives: true,
      guests: [
        { id: 'g1', name: 'Ana', isHost: true, online: true },
        { id: 'g2', name: 'Ben', isHost: false, online: true },
      ],
      current: null,
      paused: false,
      queue: [ben],
      played: 1,
      history: [played],
      autoAdvance: true,
      after: {
        itemId: 'i1',
        kind: 'counting',
        revealMs: 7_000,
        inMs: 22_000,
      },
      notice: null,
      ...over,
    }
  }

  it('draws from party.after and never closes by itself when local time runs out', () => {
    const onTick = vi.fn()
    const roomAfter = createAfterSong({ onChange, onTick, onOver, light })
    vi.setSystemTime(100_000)
    roomAfter.sync(roomState(), 100_000)
    expect(roomAfter.isRoomOwned()).toBe(true)
    expect(roomAfter.card()).toMatchObject({
      item: { id: 'i1' },
      score: 84,
      revealLeftMs: 7_000,
      countLeftMs: 22_000,
      next: ben,
      code: 'ABCD2345',
    })

    // Reveal finishes at +7s -> triggers onChange so the 15s countdown bar opens.
    onChange.mockClear()
    vi.advanceTimersByTime(7_200)
    expect(onChange).toHaveBeenCalled()
    expect(roomAfter.card()?.revealLeftMs).toBe(0)
    expect(roomAfter.card()?.countLeftMs).toBeLessThanOrEqual(15_000)

    // Even well past inMs, the TV waits for the room to clear party.after.
    vi.advanceTimersByTime(60_000)
    expect(roomAfter.card()).not.toBeNull()
    expect(onOver).not.toHaveBeenCalled()

    // Once the room clears party.after and stages the next song, the card leaves.
    roomAfter.sync(roomState({ after: undefined, current: ben, queue: [] }))
    expect(roomAfter.card()).toBeNull()
    expect(onOver).toHaveBeenCalledTimes(1)
  })

  it('shows an uncheered unscored video without cheers volley or 0%, and updates cheers without moving deadlines', () => {
    const roomAfter = createAfterSong({ onChange, onOver, light })
    const quiet: PublicPlayed = {
      ...ana,
      ended: 'sung',
      score: null,
    }
    vi.setSystemTime(50_000)
    roomAfter.sync(
      roomState({
        history: [quiet],
        after: { itemId: 'i1', kind: 'counting', revealMs: 0, inMs: 15_000 },
      }),
      50_000,
    )
    expect(roomAfter.card()).toMatchObject({
      score: null,
      cheers: {},
      countLeftMs: 15_000,
    })
    expect(light).not.toHaveBeenCalled()

    // Cheering fires lights and updates the count without changing countLeftMs.
    vi.advanceTimersByTime(3_000)
    roomAfter.onCheer({
      t: 'cheer',
      itemId: 'i1',
      guestId: 'g2',
      n: 2,
      total: 2,
    })
    expect(light).toHaveBeenCalledWith('g2', 2)
    expect(roomAfter.card()?.cheers).toEqual({ g2: 2 })
    expect(roomAfter.card()?.countLeftMs).toBe(12_000)
  })

  it('restores unscored voice reasons, held, and waiting states after a TV reload', () => {
    const roomAfter = createAfterSong({ onChange, onOver, light })
    const unvoiced: PublicPlayed = {
      ...ana,
      ended: 'sung',
      score: null,
      voice: 'few',
    }
    roomAfter.sync(
      roomState({
        history: [unvoiced],
        queue: [],
        after: { itemId: 'i1', kind: 'waiting', revealMs: 0 },
      }),
    )
    expect(roomAfter.card()).toMatchObject({
      score: null,
      voice: 'few',
      room: { kind: 'waiting' },
      next: null,
      code: 'ABCD2345',
    })
  })

  it('handles a replayed card from Played always held and clears when closed', () => {
    const roomAfter = createAfterSong({ onChange, onOver, light })
    roomAfter.sync(
      roomState({
        queue: [],
        after: {
          itemId: 'i1',
          kind: 'held',
          revealMs: 850,
          replay: true,
        },
      }),
    )
    expect(roomAfter.card()).toMatchObject({
      item: { id: 'i1' },
      score: 84,
      cheers: { g2: 2 },
      room: { kind: 'held', replay: true },
    })
    vi.advanceTimersByTime(60_000)
    expect(roomAfter.card()).not.toBeNull()

    roomAfter.sync(roomState({ queue: [], after: undefined }))
    expect(roomAfter.card()).toBeNull()
  })

  it('Pause only holds a counting card and never continues or closes', () => {
    const counting = {
      item: ana,
      score: 84,
      cheers: {},
      room: {
        itemId: 'i1',
        kind: 'counting' as const,
        revealMs: 0,
        inMs: 12_000,
      },
    }
    const held = {
      item: ana,
      score: 84,
      cheers: {},
      room: { itemId: 'i1', kind: 'held' as const, revealMs: 0 },
    }
    const waiting = {
      item: ana,
      score: null,
      cheers: {},
      room: { itemId: 'i1', kind: 'waiting' as const, revealMs: 0 },
    }
    const replay = {
      item: ana,
      score: 84,
      cheers: {},
      room: {
        itemId: 'i1',
        kind: 'held' as const,
        revealMs: 0,
        replay: true as const,
      },
    }
    const legacy = { item: ana, score: 84, cheers: {} }

    expect(scoreCardAction(counting, true, 'hold')).toBe('hold')
    expect(scoreCardAction(held, true, 'hold')).toBe('noop')
    expect(scoreCardAction(waiting, true, 'hold')).toBe('noop')
    expect(scoreCardAction(replay, true, 'hold')).toBe('noop')
    expect(scoreCardAction(legacy, false, 'hold')).toBe('noop')

    // Contrast: toggle holds counting and continues held/waiting/replay; play only continues; continue always continues.
    expect(scoreCardAction(counting, true, 'toggle')).toBe('hold')
    expect(scoreCardAction(held, true, 'toggle')).toBe('continue')
    expect(scoreCardAction(waiting, true, 'toggle')).toBe('continue')
    expect(scoreCardAction(replay, true, 'toggle')).toBe('continue')
    expect(scoreCardAction(counting, true, 'play')).toBe('noop')
    expect(scoreCardAction(held, true, 'play')).toBe('continue')
    expect(scoreCardAction(counting, true, 'continue')).toBe('continue')
    expect(scoreCardAction(legacy, false, 'continue')).toBe('close')

    // Optimistic card while ended is still in flight on the WebSocket: OK/Pause hold, Skip continues, Play waits.
    expect(scoreCardAction(legacy, true, 'toggle')).toBe('hold')
    expect(scoreCardAction(legacy, true, 'hold')).toBe('hold')
    expect(scoreCardAction(legacy, true, 'continue')).toBe('continue')
    expect(scoreCardAction(legacy, true, 'play')).toBe('noop')
  })

  it('blocks a second OK within 700ms after the first press changed the card or screen', () => {
    const guard = createOkGuard(700)
    expect(guard.isBlocked(1000)).toBe(false)
    guard.arm(1000)
    expect(guard.isBlocked(1150)).toBe(true)
    expect(guard.isBlocked(1699)).toBe(true)
    expect(guard.isBlocked(1700)).toBe(false)
    guard.arm(2000)
    expect(guard.isBlocked(2100)).toBe(true)
    guard.clear()
    expect(guard.isBlocked(2100)).toBe(false)
  })

  it('blocks staging or preparing a YouTube player while an end card or pending ended outcome stands', () => {
    expect(shouldStageSong(null, false, null)).toBe(false)
    expect(shouldStageSong(ana, false, null)).toBe(true)
    // End card visible (New TV + Old Room staging song 2, or reload / Show on TV).
    expect(shouldStageSong(ana, true, null)).toBe(false)
    // WS drop at onEnded() + reconnect before room processes ended for the same item.
    expect(shouldStageSong(ana, false, 'i1')).toBe(false)
    // A different song is fine once the end card is gone.
    expect(shouldStageSong(ben, false, 'i1')).toBe(true)
  })

  it('keeps a history Back entry for any end card, full screen, or open slider, and none on plain screens', () => {
    expect(needsBackEntry('score', true, false, false, false)).toBe(true)
    expect(needsBackEntry('score', false, false, false, false)).toBe(true)
    expect(needsBackEntry('playing', true, true, true, false)).toBe(true)
    expect(needsBackEntry('playing', true, true, false, true)).toBe(true)
    expect(needsBackEntry('idle', true, false, false, false)).toBe(false)
    expect(needsBackEntry('welcome', false, false, false, false)).toBe(false)
    expect(needsBackEntry('playing', true, true, false, false)).toBe(false)
  })
})
