// @vitest-environment jsdom
// ============================================================
// Party phone page — the song's time in the real page, as the room sends it
// ============================================================

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import page from '../public/party/index.html?raw'
import type { PublicItem, PublicState } from '../src/protocol'
import { phone } from './guest-state'
import { onPartyClick, renderParty } from './guest-view'

const song = (id: string, guestId: string, guestName: string): PublicItem => ({
  id,
  media: { kind: 'youtube', id: `v${id}` },
  title: 'A song',
  by: '',
  guestId,
  guestName,
  arrival: 'here',
  cheers: {},
})

const guest = (id: string, name: string) => ({
  id,
  name,
  isHost: id === 'ana',
  online: true,
})

const party = (over: Partial<PublicState> = {}): PublicState => ({
  code: 'ABCD2345',
  status: 'open',
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  tvAfter: true,
  autoAdvance: true,
  guests: [guest('ana', 'Ana'), guest('ben', 'Ben'), guest('cleo', 'Cleo')],
  current: song('a', 'cleo', 'Cleo'),
  paused: false,
  songTime: { atMs: 60_000, ofMs: 200_000, runs: true },
  queue: [song('b', 'ben', 'Ben'), song('c', 'ana', 'Ana')],
  played: 0,
  history: [],
  notice: null,
  ...over,
})

const read = (id: string): string | undefined =>
  document.getElementById(id)?.textContent?.trim()

const timesRead = (words: string): number =>
  (document.body.textContent ?? '').split(words).length - 1

function hear(state: PublicState): void {
  phone.party = state
  renderParty()
}

// One page for all of them: it keeps hold of what it has drawn.
beforeAll(() => {
  document.body.innerHTML = page
    .replace(/^[\s\S]*<body[^>]*>/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
  Element.prototype.scrollIntoView = () => undefined
})
beforeEach(() => {
  vi.useFakeTimers()
  phone.guestId = 'ana'
})
afterEach(() => {
  hear(party({ current: null, songTime: undefined }))
  vi.useRealTimers()
})

describe('the song’s time on a phone', () => {
  it('runs on by itself, and a tap on this phone leaves it alone', () => {
    hear(party())
    expect(read('song-at')).toBe('1:00 of 3:20')
    expect(read('way-in')).toBe('in about 3 min')
    vi.advanceTimersByTime(90_500)
    expect(read('song-at')).toBe('2:30 of 3:20')
    const row = document.querySelector('#queue [data-act="open"]')
    expect(row).not.toBeNull()
    onPartyClick({ target: row } as unknown as MouseEvent)
    expect(read('song-at')).toBe('2:30 of 3:20')
    vi.advanceTimersByTime(20_000)
    expect(read('song-at')).toBe('2:50 of 3:20')
    expect(read('way-in')).toBe('in under a minute')
  })

  it('tells the next singer once, at the top of the page', () => {
    phone.guestId = 'ben'
    hear(party())
    expect(read('my-next')).toContain('You’re next in about 3 min')
    expect(timesRead('in about 3 min')).toBe(1)
    hear(party({ paused: true }))
    expect(timesRead('in about')).toBe(0)
  })

  it('tells the next singer again when somebody was put in front for a while', () => {
    const buzz = vi.fn()
    Object.defineProperty(navigator, 'vibrate', {
      value: buzz,
      configurable: true,
    })
    const mine = song('c', 'ana', 'Ana')
    const first = party({ queue: [mine] })
    hear(first)
    expect(read('my-next')).toContain('You’re next in about 3 min')
    hear(party({ queue: [song('b', 'ben', 'Ben'), mine] }))
    expect(read('my-next')).toBe('One song before yours')
    hear({ ...first })
    expect(read('my-next')).toContain('You’re next in about 3 min')
    expect(buzz).toHaveBeenCalledTimes(1)
  })

  it('buzzes only when nobody in front can come back', () => {
    const buzz = vi.fn()
    Object.defineProperty(navigator, 'vibrate', {
      value: buzz,
      configurable: true,
    })
    const mine = song('d', 'ana', 'Ana')
    const away: PublicItem = { ...song('b', 'ben', 'Ben'), arrival: 'missing' }
    hear(party({ queue: [away, mine] }))
    expect(read('my-next')).toContain('You’re next')
    expect(buzz).not.toHaveBeenCalled()
    hear(party({ queue: [mine] }))
    expect(buzz).toHaveBeenCalledTimes(1)
  })

  it('promises no time for my song while it is missing here', () => {
    const lost: PublicItem = { ...song('e', 'ana', 'Ana'), arrival: 'missing' }
    hear(party({ queue: [lost, song('b', 'ben', 'Ben')] }))
    expect(timesRead('in about')).toBe(0)
  })

  it('leaves no empty frame when somebody else’s phone with my song is away', () => {
    const theirs: PublicItem = {
      ...song('f', 'ana', 'Ana'),
      addedBy: 'ben',
      arrival: 'missing',
    }
    hear(party({ queue: [{ ...theirs, arrival: 'here' }] }))
    expect(read('my-next')).toContain('You’re next')
    expect(document.getElementById('my-next')?.className).toContain('is-next')
    hear(party({ queue: [theirs] }))
    expect(read('my-next')).toBe('')
    expect(document.getElementById('my-next')?.className).toBe('my-next')
  })

  it('draws no line without a word of the TV', () => {
    hear(party({ songTime: undefined }))
    expect(document.getElementById('song-at')).toBeNull()
    expect(document.querySelector('.song-way')).toBeNull()
  })
})
