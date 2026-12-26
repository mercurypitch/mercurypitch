// ============================================================
// The zen stage's lyrics, with a television's remote
// ============================================================
//
// On a TV the browser moves the focus with the arrows. Chromium 87 (LG, 2022)
// goes into the lyrics and stops at each of their lines: 60 presses of Down
// didn't reach the time bar. The arrows now leave the lyrics at once.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import styles from '@/components/KaraokeMobileStage.module.css'
import type * as DeviceTier from '@/lib/device-tier'

const device = vi.hoisted(() => ({ tv: true }))

vi.mock('@/lib/device-tier', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceTier>()),
  isTvDevice: () => device.tv,
}))

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  device.tv = true
})

const LINES = new Map([
  [0, { time: 12, endTime: 16, words: ['Goodbye', 'to', 'spring'], key: 'l0' }],
])

function mount(over: Partial<KaraokeMobileStageProps> = {}): HTMLElement {
  render(() =>
    KaraokeMobileStage({
      songTitle: 'Goodbye to Spring',
      playing: () => false,
      loading: () => false,
      loadError: () => '',
      elapsed: () => 13,
      duration: () => 246,
      onPlay: vi.fn(),
      onPause: vi.fn(),
      onSeekToStart: vi.fn(),
      seekTo: vi.fn(),
      hasPrevItem: () => false,
      hasNextItem: () => true,
      onPrevItem: vi.fn(),
      onNextItem: vi.fn(),
      autoplayEnabled: () => false,
      onToggleAutoplay: vi.fn(),
      vocal: () => ({ muted: false, volume: 0.8 }),
      onToggleVocal: vi.fn(),
      onVocalVolume: vi.fn(),
      parsedLyrics: () => LINES,
      currentLineIdx: () => 0,
      lyricsLoading: () => false,
      computeActiveWord: () => ({
        activeUpTo: -1,
        charProgress: 0,
        fraction: 0,
      }),
      onLineClick: vi.fn(),
      playlistOverlayActive: () => false,
      onPlaylistStart: vi.fn(),
      onPlaylistSkip: vi.fn(),
      onPickSession: vi.fn(),
      alignedWords: () => [],
      onBack: vi.fn(),
      ...over,
    }),
  )
  return document.querySelector<HTMLElement>(`.${styles.lyrics}`)!
}

/** Whether the page kept the key for itself. */
const keeps = (element: Element, key: string): boolean =>
  !fireEvent.keyDown(element, { key })

describe('the lyrics on a television', () => {
  it('lead down to Play and up to the head of the stage', () => {
    const lyrics = mount()
    const line = lyrics.querySelector(`.${styles.line}`)!

    expect(keeps(line, 'ArrowDown')).toBe(true)
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Play' }),
    )

    expect(keeps(lyrics, 'ArrowUp')).toBe(true)
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Back' }),
    )
    expect([keeps(line, 'ArrowLeft'), keeps(line, 'Enter')]).toEqual([
      false,
      false,
    ])
  })

  it('leave the arrows alone outside them, on the way to the time bar', () => {
    mount()
    const back = screen.getByRole('button', { name: 'Back' })
    const bar = screen.getByRole('slider', { name: 'Playback position' })
    expect([keeps(back, 'ArrowDown'), keeps(bar, 'ArrowDown')]).toEqual([
      false,
      false,
    ])
  })

  it('leave a key alone that something else has taken', () => {
    const line = mount().querySelector(`.${styles.line}`)!
    line.addEventListener('keydown', (e) => e.preventDefault())
    const before = document.activeElement
    fireEvent.keyDown(line, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(before)
  })

  it('stop listening when the stage is gone', () => {
    const on = vi.spyOn(window, 'addEventListener')
    const off = vi.spyOn(window, 'removeEventListener')
    mount()
    cleanup()
    const keys = (calls: unknown[][]): unknown[] =>
      calls
        .filter(([type]) => type === 'keydown')
        .map(([, listener]) => listener)
    const added = keys(on.mock.calls)
    const removed = keys(off.mock.calls)
    on.mockRestore()
    off.mockRestore()
    expect(added.length).toBeGreaterThan(0)
    expect(removed).toEqual(expect.arrayContaining(added))
  })

  // Today's Chrome stops at an element that listens for keys itself, and then
  // the way down misses the time bar.
  it('have no key listener of their own', () => {
    const listen = vi.spyOn(HTMLDivElement.prototype, 'addEventListener')
    const lyrics = mount()
    const own = listen.mock.calls.filter(
      ([type], n) => type === 'keydown' && listen.mock.contexts[n] === lyrics,
    )
    listen.mockRestore()
    expect(own).toEqual([])
  })

  it('leave the arrows alone where the song has no lyrics', () => {
    const lyrics = mount({ parsedLyrics: () => new Map() })
    expect(keeps(lyrics, 'ArrowDown')).toBe(false)
  })

  it('scroll as ever anywhere else', () => {
    device.tv = false
    expect(keeps(mount(), 'ArrowDown')).toBe(false)
  })
})
