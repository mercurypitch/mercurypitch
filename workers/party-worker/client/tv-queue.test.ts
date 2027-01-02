// @vitest-environment jsdom
// ============================================================
// Party TV queue — who the page shows where, and what that costs it
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import page from '../public/party/tv.html?raw'
import type { PublicGuest, PublicItem, PublicPlayed, PublicState, } from '../src/protocol'
import type { TvQueue } from './tv-queue'
import { createTvQueue } from './tv-queue'
import { showOf } from './tv-queue-line'
import type { TvView } from './tv-view'

const NAMES = ['Grace', 'Jack', 'Emily', 'Noah', 'Olivia', 'Sam', 'Lucy']

const guest = (n: number): PublicGuest => ({
  id: `guest-${n}`,
  name: NAMES[n],
  isHost: n === 0,
  online: true,
})
const song = (n: number, more: Partial<PublicItem> = {}): PublicItem => ({
  id: `song-${n}`,
  media: { kind: 'youtube', id: `video-${n}` },
  title: `Song ${n}`,
  by: 'Somebody',
  guestId: `guest-${n}`,
  guestName: NAMES[n],
  arrival: 'here',
  ...more,
})
const sung = (n: number): PublicPlayed => ({
  ...song(n),
  ended: 'sung',
  score: 88,
})

function viewOf(
  screen: TvView['screen'],
  now: number | null,
  line: PublicItem[],
  more: Partial<TvView> = {},
): TvView {
  const current = now === null ? null : song(now)
  const party = {
    guests: NAMES.map((_, n) => guest(n)),
    current,
    queue: line,
  } as unknown as PublicState
  return {
    screen,
    party,
    current,
    waiting: null,
    after: null,
    wide: false,
    paused: false,
    stuck: false,
    isStuck: () => false,
    ...more,
  } as TvView
}
const counting = (ms: number): Partial<TvView> => ({ introLeftMs: ms })

const front = (): HTMLElement =>
  document.getElementById('queue-front') as HTMLElement

/** The words at a place, or null for nobody there. */
function at(place: string): string | null {
  const words = [...front().querySelectorAll(`[data-at="${place}"]`)].filter(
    (box) => box.querySelector('.q-name') !== null,
  )
  return words.length === 0
    ? null
    : words.map((box) => box.textContent.replace(/\s+/g, ' ')).join(' & ')
}
const digits = (place: string): string | undefined =>
  front().querySelector(`[data-at="${place}"] .q-digits`)?.textContent
const label = (which: string): string => {
  const box = front().querySelector(`.q-label.${which}`)
  return box?.classList.contains('is-on') === true ? box.textContent : ''
}

/** All a browser would have to draw anew. */
function written(act: () => void): number {
  const watch = new MutationObserver(() => undefined)
  watch.observe(document.body, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })
  act()
  const { length } = watch.takeRecords()
  watch.disconnect()
  return length
}

let queue: TvQueue
const show = (view: TvView, isBarHidden = false): void =>
  queue.show(showOf(view, isBarHidden))

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const { body } = new DOMParser().parseFromString(page, 'text/html')
  document.body.innerHTML = body.innerHTML
  vi.stubGlobal('innerWidth', 1920)
  vi.stubGlobal('innerHeight', 1080)
  queue = createTvQueue(false)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the queue on the TV', () => {
  it('has the line on the steps, and friends without a song beside it', () => {
    show(viewOf('welcome', 0, [song(1)]))
    expect(at('1')).toBe('GraceSong 0')
    expect(at('2')).toBe('JackSong 1')
    expect(digits('2')).toBe('2')
    expect(at('guest')).toContain('Emily')
    const friends = front().querySelectorAll('[data-at="guest"] .q-name').length
    const said = label('is-guests')
    expect(said).toBe(
      friends === 5 ? 'At the party' : `At the party, and ${5 - friends} more`,
    )
    expect(label('is-next')).toBe('Up next')
  })

  it('calls the next one up with the time in their glass', () => {
    show(viewOf('playing', 0, [song(1), song(2)]))
    show(viewOf('intro', 1, [song(2)], counting(5200)))
    expect(digits('called')).toBe('0:06')
    expect(at('1')).toBe('EmilySong 2')
    show(viewOf('intro', 1, [song(2)], counting(1900)))
    expect(digits('called')).toBe('0:02')
  })

  it('keeps everybody’s own glass on the way to the stage', () => {
    show(viewOf('welcome', 0, [song(1)]))
    const glass = front().querySelector('[data-at="2"]')
    show(viewOf('intro', 0, [song(1)], counting(5000)))
    expect(glass?.getAttribute('data-at')).toBe('1')
    show(viewOf('intro', 1, [], counting(5000)))
    expect(glass?.getAttribute('data-at')).toBe('called')
    show(viewOf('playing', 1, []))
    expect(glass?.getAttribute('data-at')).toBe('stage')
  })

  it('has nobody cross the song that begins', () => {
    show(viewOf('intro', 0, [song(1)], counting(200)))
    vi.advanceTimersByTime(2000)
    show(viewOf('playing', 0, [song(1)]))
    const glass = front().querySelector('[data-at="stage"]') as HTMLElement
    expect(glass.style.transition).toBe('none')
    expect(glass.style.opacity).toBe('0')
    vi.advanceTimersByTime(500)
    expect(glass.style.opacity).toBe('1')
    expect(glass.style.transition).not.toContain('transform')
  })

  it('has how much of the notes the singer hit, and fills up the next one', () => {
    show(viewOf('playing', 0, [song(1)]))
    const lift = (): string =>
      (front().querySelector('[data-at="1"] .q-lift') as HTMLElement).style
        .transform
    const first = lift()
    queue.follow({ score: 88, share: 0.5 })
    expect(digits('stage')).toBe('88%')
    expect(lift()).not.toBe(first)
  })

  it('says which phone has a song still, and which can’t be reached', () => {
    const line = [
      song(1, { arrival: 'coming' }),
      song(2, { arrival: 'missing' }),
      song(3, { arrival: 'refused' }),
    ]
    show(
      viewOf('playing', 0, line, {
        isStuck: ({ id }: PublicItem) => id === 'song-2',
      } as Partial<TvView>),
    )
    const sign = (place: string): string | null | undefined =>
      front()
        .querySelector(`[data-at="${place}"] svg`)
        ?.getAttribute('aria-label')
    expect(sign('1')).toBe('Still on the phone')
    expect(sign('2')).toBe('Can’t reach the phone')
    expect(at('3')).toBe('Noah waitingSong 3')
  })

  it('says over the line that it waits for YouTube', () => {
    const line = [1, 2].map((n) => song(n, { arrival: 'refused' }))
    show(viewOf('playing', 0, line))
    expect(label('is-next')).toBe('Waiting for YouTube')
    expect(at('1')).toBe('JackSong 1')
    expect(at('2')).toBe('Emily waitingSong 2')
  })

  it('has a song without a singer under its own name', () => {
    show(viewOf('playing', 0, [song(1, { unassigned: true })]))
    const name = front().querySelector('[data-at="1"] .q-name') as HTMLElement
    expect(name.style.opacity).toBe('0')
    expect(at('1')).toContain('Song 1')
  })

  it('shows who sings after the score, and nobody while the bar is away', () => {
    const after = {
      item: sung(0),
      cheers: null,
      next: song(1),
      room: { kind: 'held', itemId: 'song-0', revealMs: 0 },
    } as unknown as TvView['after']
    const view = viewOf('score', null, [song(1)], { after })
    show(view, true)
    expect(at('aside')).toBeNull()
    show(view, false)
    expect(at('aside')).toBe('JackSong 1')
    expect(label('is-next')).toBe('')
  })

  it('lets a guest’s name be nothing but a name', () => {
    const name = '<img src=x onerror=alert(1)>'
    show(viewOf('playing', 0, [song(1, { guestName: name })]))
    expect(front().querySelector('.q-name img')).toBeNull()
  })

  it('turns the singer’s glass into the score, and then it is gone', () => {
    show(viewOf('playing', 0, [song(1)]))
    const after = { item: sung(0), cheers: null } as unknown as TvView['after']
    show(viewOf('score', null, [song(1)], { after }))
    expect(at('score')).not.toBeNull()
    expect(queue.orbIn()).toBeGreaterThan(500)
    vi.advanceTimersByTime(1500)
    expect(at('score')).toBeNull()
    expect(queue.orbIn()).toBe(0)
  })

  it('leaves the glass to somebody who goes on before that', () => {
    show(viewOf('playing', 0, [song(1)]))
    const after = { item: sung(0), cheers: null } as unknown as TvView['after']
    show(viewOf('score', null, [song(1)], { after }))
    show(viewOf('intro', 1, [], counting(6000)))
    vi.advanceTimersByTime(1500)
    expect(at('called')).not.toBeNull()
    expect(at('score')).toBeNull()
  })
})

describe('what it costs', () => {
  const playing = (more: Partial<TvView> = {}): TvView =>
    viewOf('playing', 0, [song(1), song(2)], more)

  it('writes nothing while nothing happens', () => {
    show(playing())
    queue.follow({ score: 40, share: 0.1 })
    vi.advanceTimersByTime(3000)
    const still = written(() => {
      for (let n = 0; n < 50; n += 1) {
        show(playing())
        queue.follow({ score: 40, share: 0.1 })
      }
    })
    expect(still).toBe(0)
  })

  it('leaves the page alone while a song has the whole screen', () => {
    show(playing({ wide: true }))
    expect(front().classList.contains('is-hidden')).toBe(true)
    // It is up to date all the same.
    expect(at('1')).toBe('JackSong 1')
    vi.advanceTimersByTime(3000)
    const hidden = written(() => {
      for (let n = 0; n < 50; n += 1) queue.follow({ score: n, share: n / 50 })
    })
    expect(hidden).toBe(0)
  })

  it('never asks the page how large something is', () => {
    const asks = [
      vi.spyOn(Element.prototype, 'getBoundingClientRect'),
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get'),
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get'),
      vi.spyOn(Element.prototype, 'clientHeight', 'get'),
      vi.spyOn(Element.prototype, 'scrollHeight', 'get'),
    ]
    show(playing())
    show(viewOf('intro', 1, [song(2)], counting(5000)))
    show(viewOf('playing', 1, [song(2)]))
    vi.advanceTimersByTime(3000)
    for (const ask of asks) {
      expect(ask).not.toHaveBeenCalled()
      ask.mockRestore()
    }
  })

  it('moves and fades, and does nothing else over time', () => {
    show(playing())
    show(viewOf('intro', 1, [song(2)], counting(5000)))
    vi.advanceTimersByTime(3000)
    const parts = [...document.querySelectorAll<HTMLElement>('.queue *')]
    const over = parts
      .map(({ style }) => style.transition)
      .filter((each) => each !== '' && each !== 'none')
      .reduce<string[]>(
        (all, each) => all.concat(each.split(/,(?![^(]*\))/)),
        [],
      )
    expect(over.length).toBeGreaterThan(0)
    for (const each of over)
      expect(each.trim()).toMatch(/^(transform|opacity) /)
  })

  it('stands still for somebody who wants less motion', () => {
    queue = createTvQueue(true)
    show(playing())
    show(viewOf('intro', 1, [song(2)], counting(5000)))
    const moves = [
      ...document.querySelectorAll<HTMLElement>('.queue *'),
    ].filter(({ style }) => style.transition.indexOf('transform') >= 0)
    expect(moves).toHaveLength(0)
  })
})
