// ============================================================
// Party TV after a song — when its singer gets a card
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem } from '../src/protocol'
import { scoreMs } from './score-show'
import type { AfterSong } from './tv-after'
import { CHEERS_MS, createAfterSong } from './tv-after'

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
