// ============================================================
// Party TV YouTube player — teardown of prepared and loaded players
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem } from '../src/protocol'
import { BUILD_MS, createYouTubePlayer, REST_MS } from './tv-youtube'

const VIDEO: PublicItem = {
  id: 'i1',
  media: { kind: 'youtube', id: 'vid11111111' },
  title: 'A video',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}
const NEXT: PublicItem = {
  ...VIDEO,
  id: 'i2',
  media: { kind: 'youtube', id: 'vid22222222' },
}

interface FakeEl {
  id: string
  tagName: string
  src?: string
  parentNode: {
    child: FakeEl
    replaceChild(next: FakeEl, old: FakeEl): void
  } | null
}

function makeFakeDom() {
  const container: {
    child: FakeEl
    replaceChild(next: FakeEl, old: FakeEl): void
  } = {
    child: null as unknown as FakeEl,
    replaceChild(next: FakeEl, old: FakeEl) {
      if (this.child === old) {
        old.parentNode = null
        next.parentNode = this
        this.child = next
      }
    },
  }
  const initial: FakeEl = {
    id: 'player',
    tagName: 'DIV',
    parentNode: container,
  }
  container.child = initial

  const doc = {
    head: { appendChild: vi.fn() },
    getElementById: (id: string) => (id === 'player' ? container.child : null),
    createElement: (tag: string): FakeEl => ({
      id: '',
      tagName: tag.toUpperCase(),
      parentNode: null,
    }),
  }
  let created = 0
  let destroyed = 0
  let readyCb: (() => void) | null = null
  let stateCb: ((event: { data: number }) => void) | null = null
  let errorCb: ((event: { data: number }) => void) | null = null
  let playerState = -1
  const now = { time: 0, duration: 0, videoId: '', isLive: false }
  const stopVideo = vi.fn()
  const loadVideoById = vi.fn()
  const FakeYT = {
    Player: vi.fn(function (
      _el: string,
      opts: {
        events?: {
          onReady?: () => void
          onStateChange?: (event: { data: number }) => void
          onError?: (event: { data: number }) => void
        }
      },
    ) {
      created += 1
      const iframe: FakeEl = {
        id: 'player',
        tagName: 'IFRAME',
        parentNode: null,
      }
      container.replaceChild(iframe, container.child)
      stateCb = opts.events?.onStateChange ?? null
      errorCb = opts.events?.onError ?? null
      // YouTube's own: it takes orders only once it has answered.
      const made: Record<string, unknown> = {
        destroy: vi.fn(() => {
          destroyed += 1
        }),
      }
      readyCb = () => {
        Object.assign(made, {
          stopVideo,
          loadVideoById,
          playVideo: vi.fn(),
          pauseVideo: vi.fn(),
          getPlayerState: () => playerState,
          getCurrentTime: () => now.time,
          getDuration: () => now.duration,
          getVideoLoadedFraction: () => 0,
          getPlaybackQuality: () => 'default',
          getVideoData: () => ({ video_id: now.videoId, isLive: now.isLive }),
        })
        opts.events?.onReady?.()
      }
      return made
    }),
  }
  const win = {
    location: { protocol: 'https:', host: 'party.test' },
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    YT: undefined as unknown,
    onYouTubeIframeAPIReady: undefined as (() => void) | undefined,
  }
  vi.stubGlobal('window', win)
  vi.stubGlobal('document', doc)
  return {
    win,
    container,
    now,
    FakeYT,
    created: () => created,
    destroyed: () => destroyed,
    fireApiReady() {
      win.YT = FakeYT
      win.onYouTubeIframeAPIReady?.()
    },
    firePlayerReady() {
      readyCb?.()
    },
    fireState(state: number) {
      playerState = state
      stateCb?.({ data: state })
    },
    fireError(code: number) {
      errorCb?.({ data: code })
    },
    stopVideo,
    loadVideoById,
  }
}

const makeEvents = () => ({
  onReady: vi.fn(),
  onPlaying: vi.fn(),
  onPaused: vi.fn(),
  onEnded: vi.fn(),
  onRefused: vi.fn(),
  onFailed: vi.fn(),
  onNote: vi.fn(),
})

/** A video on stage, as the TV's page gets there. */
function playVideo() {
  const dom = makeFakeDom()
  const events = makeEvents()
  const yt = createYouTubePlayer(events)
  yt.prepare()
  dom.fireApiReady()
  yt.prepare(VIDEO)
  dom.firePlayerReady()
  yt.load(VIDEO)
  dom.fireState(1)
  return { dom, events, yt }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('YouTube player teardown', () => {
  it('reports hasPlayer and destroys a player that was only prepared during intro', () => {
    const dom = makeFakeDom()
    const yt = createYouTubePlayer(makeEvents())

    // Initial script fetch without a video does not create an iframe.
    yt.prepare()
    dom.fireApiReady()
    expect(yt.hasPlayer()).toBe(false)
    expect(dom.container.child.tagName).toBe('DIV')

    // Intro prepares a video (never loaded): iframe is created, hasPlayer is true.
    yt.prepare(VIDEO)
    expect(dom.created()).toBe(1)
    expect(dom.container.child.tagName).toBe('IFRAME')
    expect(yt.hasPlayer()).toBe(true)

    // Stopping while still only prepared destroys it and restores the placeholder
    // div, but not in the moment it starts.
    yt.stop()
    expect(yt.hasPlayer()).toBe(false)
    expect(dom.destroyed()).toBe(0)
    vi.advanceTimersByTime(REST_MS)
    expect(dom.destroyed()).toBe(1)
    expect(dom.container.child.tagName).toBe('DIV')
    expect(yt.hasPlayer()).toBe(false)
    expect(yt.isApiReady()).toBe(true)
  })

  it('cancels iframe creation if stopped before the YouTube script finishes loading', () => {
    const dom = makeFakeDom()
    const yt = createYouTubePlayer(makeEvents())

    yt.prepare(VIDEO)
    expect(yt.hasPlayer()).toBe(true)
    yt.stop()
    expect(yt.hasPlayer()).toBe(false)

    dom.fireApiReady()
    expect(dom.created()).toBe(0)
    expect(dom.container.child.tagName).toBe('DIV')
  })
})

describe('a skipped video', () => {
  it('stops at once, and the next video takes its player over', () => {
    const { dom, events, yt } = playVideo()
    yt.stop()
    expect(dom.stopVideo).toHaveBeenCalledTimes(1)
    expect(yt.hasPlayer()).toBe(false)

    yt.prepare(NEXT)
    expect(yt.isReady()).toBe(true)
    vi.advanceTimersByTime(REST_MS * 2)
    yt.load(NEXT)
    dom.fireState(1)
    expect(dom.loadVideoById).toHaveBeenLastCalledWith('vid22222222')
    expect(events.onPlaying).toHaveBeenCalledTimes(2)
    expect(dom.created()).toBe(1)
    expect(dom.destroyed()).toBe(0)
  })

  it('leaves no frame behind when no video follows, however often it is stopped', () => {
    const { dom, yt } = playVideo()
    yt.stop()
    vi.advanceTimersByTime(REST_MS - 100)
    yt.stop()
    expect(dom.container.child.tagName).toBe('IFRAME')
    vi.advanceTimersByTime(100)
    expect(dom.destroyed()).toBe(1)
    expect(dom.container.child.tagName).toBe('DIV')

    // A video after that gets a new one.
    yt.prepare(NEXT)
    expect(dom.created()).toBe(2)
  })

  it('has no say any more: not its state, its error or its time', () => {
    const { dom, events, yt } = playVideo()
    expect(yt.playback()).not.toBeNull()
    yt.stop()
    yt.prepare(NEXT)
    dom.fireState(1)
    dom.fireError(150)
    expect(events.onPlaying).toHaveBeenCalledTimes(1)
    expect(events.onFailed).not.toHaveBeenCalled()
    expect(yt.playback()).toBeNull()
  })

  it('stops like the first one when the next video is skipped too', () => {
    const { dom, yt } = playVideo()
    // However long it has played: only one that never came is taken out at once.
    vi.advanceTimersByTime(BUILD_MS + 1000)
    yt.stop()
    expect(dom.destroyed()).toBe(0)
    yt.prepare(NEXT)
    yt.load(NEXT)
    dom.fireState(1)
    yt.stop()
    expect(dom.stopVideo).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(REST_MS)
    expect(dom.destroyed()).toBe(1)
  })

  it('takes a player along whose page never came, and the next video gets a new one', () => {
    const dom = makeFakeDom()
    const yt = createYouTubePlayer(makeEvents())
    yt.prepare()
    dom.fireApiReady()
    yt.prepare(VIDEO)
    // Skipped while it may still come: the next video waits for the same one.
    vi.advanceTimersByTime(BUILD_MS - 1000)
    yt.stop()
    yt.prepare(NEXT)
    expect(dom.created()).toBe(1)
    vi.advanceTimersByTime(1001)
    yt.stop()
    expect(dom.destroyed()).toBe(1)
    yt.prepare(VIDEO)
    expect(dom.created()).toBe(2)
    dom.firePlayerReady()
    expect(yt.isReady()).toBe(true)
  })

  it('takes its frame along at once when it was over by itself', () => {
    const { dom, yt } = playVideo()
    dom.fireState(0)
    yt.stop()
    expect(dom.destroyed()).toBe(1)
    expect(dom.container.child.tagName).toBe('DIV')
  })
})

describe('where a video stands', () => {
  it('is its own time, and unknown in an ad or a live stream', () => {
    const { dom, yt } = playVideo()
    Object.assign(dom.now, { time: 42, duration: 200, videoId: 'vid11111111' })
    expect(yt.spot()).toEqual({ at: 42, of: 200 })
    Object.assign(dom.now, { time: 3, duration: 15, videoId: 'some-ad' })
    expect(yt.spot()).toBeNull()
    // Some TVs never tell the number.
    Object.assign(dom.now, { time: 43, duration: 200, videoId: '' })
    expect(yt.spot()).toEqual({ at: 43, of: 200 })
    dom.now.isLive = true
    expect(yt.spot()).toBeNull()
    dom.now.isLive = false
    yt.stop()
    expect(yt.spot()).toBeNull()
  })
})
