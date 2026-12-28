// ============================================================
// Party TV YouTube player — teardown of prepared and loaded players
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem } from '../src/protocol'
import { createYouTubePlayer } from './tv-youtube'

const VIDEO: PublicItem = {
  id: 'i1',
  media: { kind: 'youtube', id: 'vid11111111' },
  title: 'A video',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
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
  const FakeYT = {
    Player: vi.fn(function (
      _el: string,
      opts: { events?: { onReady?: () => void } },
    ) {
      created += 1
      const iframe: FakeEl = {
        id: 'player',
        tagName: 'IFRAME',
        parentNode: null,
      }
      container.replaceChild(iframe, container.child)
      readyCb = opts.events?.onReady ?? null
      return {
        stopVideo: vi.fn(),
        destroy: vi.fn(() => {
          destroyed += 1
        }),
        loadVideoById: vi.fn(),
        playVideo: vi.fn(),
        pauseVideo: vi.fn(),
        getPlayerState: () => -1,
        getCurrentTime: () => 0,
        getDuration: () => 0,
        getVideoLoadedFraction: () => 0,
        getPlaybackQuality: () => 'default',
        getVideoData: () => ({ video_id: '' }),
      }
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
  }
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
    const yt = createYouTubePlayer({
      onReady: vi.fn(),
      onPlaying: vi.fn(),
      onPaused: vi.fn(),
      onEnded: vi.fn(),
      onRefused: vi.fn(),
      onFailed: vi.fn(),
      onNote: vi.fn(),
    })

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

    // Stopping while still only prepared destroys it and restores the placeholder div.
    yt.stop()
    expect(dom.destroyed()).toBe(1)
    expect(dom.container.child.tagName).toBe('DIV')
    expect(yt.hasPlayer()).toBe(false)
    expect(yt.isApiReady()).toBe(true)
  })

  it('cancels iframe creation if stopped before the YouTube script finishes loading', () => {
    const dom = makeFakeDom()
    const yt = createYouTubePlayer({
      onReady: vi.fn(),
      onPlaying: vi.fn(),
      onPaused: vi.fn(),
      onEnded: vi.fn(),
      onRefused: vi.fn(),
      onFailed: vi.fn(),
      onNote: vi.fn(),
    })

    yt.prepare(VIDEO)
    expect(yt.hasPlayer()).toBe(true)
    yt.stop()
    expect(yt.hasPlayer()).toBe(false)

    dom.fireApiReady()
    expect(dom.created()).toBe(0)
    expect(dom.container.child.tagName).toBe('DIV')
  })
})
