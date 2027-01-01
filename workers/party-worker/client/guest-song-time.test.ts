// @vitest-environment jsdom
// ============================================================
// Party phone song time — the count, the estimate and where each one is said
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import { clockText, followSongTime, hasSongTime, inAbout, nextInMs, queueIn, showSongTime, songWayHtml, turnIn, } from './guest-song-time'
import { phone } from './guest-state'

const song = (
  id: string,
  guestId: string,
  over: Partial<PublicItem> = {},
): PublicItem => ({
  id,
  media: { kind: 'youtube', id: `v${id}` },
  title: 'A song',
  by: '',
  guestId,
  guestName: guestId === 'ben' ? 'Ben' : 'Mia',
  arrival: 'here',
  ...over,
})

const TIME = { atMs: 60_000, ofMs: 200_000, runs: true }

function party(over: Partial<PublicState> = {}): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    autoAdvance: true,
    guests: [],
    current: song('a', 'dora'),
    paused: false,
    songTime: TIME,
    queue: [song('b', 'ben')],
    played: 0,
    history: [],
    notice: null,
    ...over,
  }
}

const read = (id: string): string | null | undefined =>
  document.getElementById(id)?.textContent

/** The page as the card draws it, with what the room just said. */
function show(state: PublicState): void {
  phone.party = state
  followSongTime(state)
  document.body.innerHTML = `<span id="song-at"></span>${songWayHtml(state)}${queueIn(state.queue, state.queue[0])}`
  showSongTime()
}

beforeEach(() => {
  vi.useFakeTimers()
  phone.guestId = 'mia'
})
afterEach(() => {
  followSongTime(party({ current: null }))
  phone.party = null
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('the song’s time on a phone', () => {
  it('counts on by itself and stops at the end', () => {
    show(party())
    expect(read('song-at')).toBe('1:00 of 3:20')
    vi.advanceTimersByTime(5_100)
    expect(read('song-at')).toBe('1:05 of 3:20')
    vi.advanceTimersByTime(600_000)
    expect(read('song-at')).toBe('3:20 of 3:20')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('never goes back a second because the room’s word came late', () => {
    show(party())
    vi.advanceTimersByTime(10_000)
    show(party({ songTime: { ...TIME, atMs: 69_000 } }))
    expect(read('song-at')).toBe('1:10 of 3:20')
    show(party({ songTime: { ...TIME, atMs: 30_000 } }))
    expect(read('song-at')).toBe('0:30 of 3:20')
  })

  it('stands still while the song does', () => {
    show(party())
    show(party({ paused: true, songTime: { ...TIME, runs: false } }))
    vi.advanceTimersByTime(8_000)
    expect(read('song-at')).toBe('1:00 of 3:20')
    expect(read('way-in')).toBe(' is next')
  })

  it('goes on without the TV, but promises nothing', () => {
    show(party())
    vi.advanceTimersByTime(4_000)
    show(party({ tvOnline: false, tvReady: false, songTime: undefined }))
    vi.advanceTimersByTime(3_100)
    expect(read('song-at')).toBe('1:07 of 3:20')
    expect(read('way-in')).toBe(' is next')
    // The host pauses while the TV is still away.
    show(
      party({
        tvOnline: false,
        tvReady: false,
        paused: true,
        songTime: undefined,
      }),
    )
    vi.advanceTimersByTime(9_000)
    expect(read('song-at')).toBe('1:07 of 3:20')
  })

  it('starts anew with the next song, and is gone without one', () => {
    show(party())
    const next = party({ current: song('b', 'ben'), songTime: undefined })
    show(next)
    expect(hasSongTime(next)).toBe(false)
    const over = party({ current: null, songTime: undefined })
    show(over)
    expect(hasSongTime(over)).toBe(false)
  })

  it('isn’t turned back when a tap draws the same word again', () => {
    const word = party()
    show(word)
    vi.advanceTimersByTime(90_500)
    expect(read('song-at')).toBe('2:30 of 3:20')
    show(word)
    expect(read('song-at')).toBe('2:30 of 3:20')
  })

  it('is forgotten when the TV’s page is opened anew', () => {
    show(party())
    show(party({ tvReady: false, songTime: undefined }))
    show(party({ songTime: undefined }))
    expect(hasSongTime(party())).toBe(false)
  })

  it('waits for OK on a TV that has just been opened', () => {
    const state = party({ tvReady: false })
    show(state)
    expect(hasSongTime(state)).toBe(false)
  })
})

describe('when the next song starts', () => {
  it('is the rest of this one and the break after it', () => {
    expect(nextInMs(party(), TIME, 60_000)).toBe(155_000)
    show(party())
    expect(read('way-in')).toBe(' in about 3 min')
    vi.advanceTimersByTime(110_000)
    expect(read('way-in')).toBe(' in under a minute')
  })

  it('is no guess when nobody can tell', () => {
    const unknown: Partial<PublicState>[] = [
      { queue: [] },
      { queue: [song('b', 'ben', { arrival: 'missing' })] },
      { paused: true },
      { tvOnline: false },
      { autoAdvance: false },
    ]
    for (const over of unknown)
      expect(nextInMs(party(over), TIME, 60_000)).toBeNull()
    expect(nextInMs(party(), { ...TIME, runs: false }, 60_000)).toBeNull()
  })

  it('goes past a video that waits for YouTube', () => {
    const refused = song('b', 'mia', { arrival: 'refused' })
    const queue = [refused, song('c', 'ben')]
    expect(songWayHtml(party({ queue }))).toContain('Ben')
    expect(queueIn(queue, refused)).toBe('')
    expect(queueIn(queue, queue[1])).toContain('queue-in')
  })

  it('goes past a song on a phone that isn’t here, as the room does', () => {
    const away = song('b', 'ben', { arrival: 'missing' })
    const queue = [away, song('c', 'cleo', { guestName: 'Cleo' })]
    const html = songWayHtml(party({ queue }))
    expect(html).toContain('Cleo')
    expect(html).not.toContain('Ben')
    expect(nextInMs(party({ queue }), TIME, 60_000)).toBe(155_000)
    // With nobody else there, nobody is named.
    expect(songWayHtml(party({ queue: [away] }))).not.toContain('way-name')
  })

  it('says it right to whoever sings this song and the next', () => {
    const mine = {
      guests: [{ id: 'mia', name: 'Mia', isHost: true, online: true }],
      current: song('a', 'mia'),
      queue: [song('b', 'mia')],
    }
    const line = (): string | null | undefined =>
      document.querySelector('.way-next')?.textContent
    show(party(mine))
    expect(line()).toBe('You in about 3 min')
    show(party({ ...mine, paused: true }))
    expect(line()).toBe('You are next')
  })

  it('names the singer, not whoever brought the list', () => {
    const guests = [{ id: 'mia', name: 'Mia', isHost: true, online: true }]
    const brought = song('b', 'mia', { guestName: 'Petra' })
    const own = song('b', 'mia')
    expect(songWayHtml(party({ guests, queue: [brought] }))).toContain('Petra')
    expect(songWayHtml(party({ guests, queue: [own] }))).toContain('>You<')
  })

  it('is written once: at the top of the page when the song is mine', () => {
    const mine = party({ queue: [song('b', 'mia')] })
    document.body.innerHTML = '<span id="turn-in"></span>'
    expect(songWayHtml(mine)).not.toContain('way-in')
    expect(turnIn(mine)).toContain('turn-in')
    // I sing now and the next one too: that is no news.
    expect(turnIn(party({ current: song('a', 'mia') }))).toBe('')
    expect(queueIn(mine.queue, mine.queue[0])).toBe('')
  })

  it('is taken back once the song is gone', () => {
    document.body.innerHTML = '<span id="turn-in"></span>'
    const say = (state: PublicState): void => {
      phone.party = state
      followSongTime(state)
      showSongTime()
    }
    say(party({ queue: [song('b', 'mia')] }))
    expect(read('turn-in')).toBe(' in about 3 min')
    say(party({ current: null, queue: [song('b', 'mia')] }))
    expect(read('turn-in')).toBe('')
  })

  it('names nobody for a song without a singer, and takes no HTML from a name', () => {
    const open = party({ queue: [song('b', 'ben', { unassigned: true })] })
    expect(songWayHtml(open)).toContain('Next song')
    expect(songWayHtml(open)).not.toContain('Ben')
    show({ ...open, paused: true })
    expect(document.querySelector('.way-next')?.textContent).toBe('Next song')
    const odd = party({ queue: [song('b', 'ben', { guestName: '<i>x' })] })
    expect(songWayHtml(odd)).toContain('&lt;i&gt;x')
  })
})

describe('the words', () => {
  it('say minutes, never "0 min"', () => {
    expect([20_000, 49_999, 50_000, 89_000, 91_000].map(inAbout)).toEqual([
      'in under a minute',
      'in under a minute',
      'in about 1 min',
      'in about 1 min',
      'in about 2 min',
    ])
  })

  it('read like a clock', () => {
    expect([0, 9_999, 65_000, 600_000, 3_725_000].map(clockText)).toEqual([
      '0:00',
      '0:09',
      '1:05',
      '10:00',
      '1:02:05',
    ])
  })
})
