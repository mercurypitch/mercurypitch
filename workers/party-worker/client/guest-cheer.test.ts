// ============================================================
// Party phone cheering — for whom, and what goes to the room
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_AT_ONCE } from '../src/cheers'
import type { PublicItem, PublicPlayed, PublicState } from '../src/protocol'
import { AFTER_MS, createAudience, createTaps } from './guest-cheer'
import { phone } from './guest-state'

const item = (id: string, guestId: string): PublicItem => ({
  id,
  media: { kind: 'youtube', id },
  title: 'A song',
  by: '',
  guestId,
  guestName: guestId.toUpperCase(),
  arrival: 'here',
})
const sung = (
  id: string,
  guestId: string,
  ended: PublicPlayed['ended'] = 'sung',
): PublicPlayed => ({ ...item(id, guestId), ended, score: null })

const party = (
  current: PublicItem | null,
  history: PublicPlayed[] = [],
  tv: Partial<PublicState> = {},
): PublicState => ({
  code: 'ABCD2345',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  guests: [],
  current,
  paused: false,
  queue: [],
  played: history.length,
  history,
  notice: null,
  ...tv,
})

beforeEach(() => {
  phone.guestId = 'mia'
})

describe('whom this phone cheers for', () => {
  it('is whoever is on stage, and never itself', () => {
    const audience = createAudience()
    expect(audience.follow(party(item('i1', 'ana')), 0)).toEqual({
      itemId: 'i1',
      guestName: 'ANA',
      mine: 0,
      until: null,
    })
    expect(audience.follow(party(item('i2', 'mia')), 0)).toBe(null)
    expect(audience.follow(party(null), 0)).toBe(null)
  })

  it('stays the last singer for a while when the song is over', () => {
    const audience = createAudience()
    audience.follow(party(item('i1', 'ana')), 0)
    const next = party(item('i2', 'ben'), [sung('i1', 'ana')], { sinceSong: 0 })
    const until = 1000 + AFTER_MS
    const over = { itemId: 'i1', guestName: 'ANA', mine: 0, until }
    expect(audience.follow(next, 1000)).toEqual(over)
    expect(audience.follow(next, 1000 + AFTER_MS - 1)).toEqual(over)
    expect(audience.follow(next, 1000 + AFTER_MS)?.guestName).toBe('BEN')
  })

  it('goes on to the next one at once when a song was skipped', () => {
    const audience = createAudience()
    audience.follow(party(item('i1', 'ana')), 0)
    const next = party(item('i2', 'ben'), [sung('i1', 'ana', 'skipped')])
    expect(audience.follow(next, 1000)?.guestName).toBe('BEN')
  })

  it('is the next one when the song that ended was mine', () => {
    const audience = createAudience()
    audience.follow(party(item('i1', 'mia')), 0)
    const next = party(item('i2', 'ben'), [sung('i1', 'mia')])
    expect(audience.follow(next, 1000)?.guestName).toBe('BEN')
  })

  it('is no song that ended before this page was opened', () => {
    const audience = createAudience()
    const now = party(item('i2', 'ben'), [sung('i1', 'ana')], {
      sinceSong: AFTER_MS,
    })
    expect(audience.follow(now, 1000)?.guestName).toBe('BEN')
  })

  it('is whoever sings now when this phone was away for some songs', () => {
    const audience = createAudience()
    audience.follow(party(item('i1', 'ana')), 0)
    const songs = [sung('i2', 'ben'), sung('i1', 'ana')]
    const later = party(item('i3', 'cy'), songs, { sinceSong: 60_000 })
    expect(audience.follow(later, 200_000)?.guestName).toBe('CY')
    // Back in the middle of the clapping, it has the rest of it.
    const soon = party(item('i3', 'cy'), songs, { sinceSong: 5000 })
    const until = 200_000 + AFTER_MS - 5000
    expect(audience.follow(soon, 200_000)).toMatchObject({
      guestName: 'BEN',
      until,
    })
  })

  it('knows how often it did before the page was opened', () => {
    const cheers = { mia: 4, ben: 9 }
    const song = { ...item('i1', 'ana'), cheers }
    expect(createAudience().follow(party(song), 0)?.mine).toBe(4)
  })

  it('is nobody while nothing plays on the TV', () => {
    const song = item('i1', 'ana')
    for (const tv of [
      { tvOnline: false },
      { tvReady: false },
      { tvBehind: true },
    ])
      expect(createAudience().follow(party(song, [], tv), 0)).toBe(null)
    // In a pause the singer can do with some.
    const paused = party(song, [], { paused: true })
    expect(createAudience().follow(paused, 0)?.guestName).toBe('ANA')
  })

  it('keeps cheering for the finished singer for as long as the end card stands', () => {
    const audience = createAudience()
    const held = party(null, [sung('i1', 'ana')], {
      sinceSong: 60_000,
      after: { itemId: 'i1', kind: 'held', revealMs: 0 },
    })
    expect(audience.follow(held, 100_000)).toEqual({
      itemId: 'i1',
      guestName: 'ANA',
      mine: 0,
      until: null,
    })
    // Still never for my own song.
    const mine = party(null, [sung('i1', 'mia')], {
      sinceSong: 60_000,
      after: { itemId: 'i1', kind: 'held', revealMs: 0 },
    })
    expect(audience.follow(mine, 100_000)).toBe(null)

    // Once the room closes the end card and starts the next song, cheers switch immediately.
    const next = party(item('i2', 'ben'), [sung('i1', 'ana')], {
      autoAdvance: true,
      sinceSong: 500,
    })
    expect(audience.follow(next, 100_500)).toEqual({
      itemId: 'i2',
      guestName: 'BEN',
      mine: 0,
      until: null,
    })
  })

  it('keeps cheering available after a TV reload while an end card stands', () => {
    const audience = createAudience()
    const reloaded = party(null, [sung('i1', 'ana')], {
      tvOnline: true,
      tvReady: false,
      tvBehind: false,
      after: { itemId: 'i1', kind: 'counting', revealMs: 0, inMs: 12_000 },
    })
    expect(audience.follow(reloaded, 100_000)).toEqual({
      itemId: 'i1',
      guestName: 'ANA',
      mine: 0,
      until: null,
    })
    // Still hidden if the TV is offline or in the background.
    expect(
      audience.follow({ ...reloaded, tvOnline: false }, 100_000),
    ).toBeNull()
    expect(audience.follow({ ...reloaded, tvBehind: true }, 100_000)).toBeNull()
  })
})

describe('taps', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('go out at once, and then twice a second', () => {
    const send = vi.fn()
    const taps = createTaps(send)
    taps.tap('i1')
    expect(send.mock.calls).toEqual([['i1', 1]])
    taps.tap('i1')
    taps.tap('i1')
    expect(send).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(500)
    expect(send.mock.lastCall).toEqual(['i1', 2])
    vi.advanceTimersByTime(5000)
    expect(send).toHaveBeenCalledTimes(2)
    taps.tap('i1')
    expect(send.mock.lastCall).toEqual(['i1', 1])
  })

  it('are no more than the room counts, so that both say the same', () => {
    const send = vi.fn()
    const taps = createTaps(send)
    taps.tap('i1')
    const counted = Array.from({ length: 9 }, () => taps.tap('i1'))
    expect(counted.filter(Boolean)).toHaveLength(MAX_AT_ONCE)
    vi.advanceTimersByTime(500)
    expect(send.mock.lastCall).toEqual(['i1', MAX_AT_ONCE])
    expect(taps.tap('i1')).toBe(true)
  })

  it('belong to the singer they were for', () => {
    const send = vi.fn()
    const taps = createTaps(send)
    taps.tap('i1')
    taps.tap('i1')
    taps.tap('i2')
    vi.advanceTimersByTime(500)
    expect(send.mock.calls).toEqual([
      ['i1', 1],
      ['i1', 1],
      ['i2', 1],
    ])
  })
})
