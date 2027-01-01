// ============================================================
// Play pressed twice: the second press never jumps into the song
// ============================================================
//
// In the phone app the tab bar leaves with Play, and the row with the button
// drops into its place. The time bar then lies where Play was: a second quick
// press, to stop the song or from a double tap, jumped to the middle of it.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'

const PLAY = { x: 215, y: 697 }
const seekTo = vi.fn()
const onLineClick = vi.fn()
/** What stands at a point, which jsdom has no idea of. */
let under: Element | null

beforeEach(() => {
  seekTo.mockClear()
  onLineClick.mockClear()
  under = null
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  document.elementFromPoint = () => under
})
afterEach(() => {
  cleanup()
  Reflect.deleteProperty(document, 'elementFromPoint')
})

function mount(): void {
  const [playing, setPlaying] = createSignal(false)
  const props: KaraokeMobileStageProps = {
    songTitle: 'Goodbye to Spring',
    playing,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 0,
    duration: () => 246,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onSeekToStart: vi.fn(),
    seekTo,
    hasPrevItem: () => false,
    hasNextItem: () => false,
    onPrevItem: vi.fn(),
    onNextItem: vi.fn(),
    autoplayEnabled: () => false,
    onToggleAutoplay: vi.fn(),
    vocal: () => ({ muted: false, volume: 0.8 }),
    onToggleVocal: vi.fn(),
    onVocalVolume: vi.fn(),
    parsedLyrics: () =>
      new Map([
        [0, { time: 12, endTime: 16, words: ['Morning', 'light'], key: 'l0' }],
      ]),
    currentLineIdx: () => -1,
    lyricsLoading: () => false,
    computeActiveWord: () => ({ activeUpTo: -1, charProgress: 0, fraction: 0 }),
    onLineClick,
    playlistOverlayActive: () => false,
    onPlaylistStart: vi.fn(),
    onPlaylistSkip: vi.fn(),
  }
  render(() => <KaraokeMobileStage {...props} />)
}

function send(
  element: Element,
  type: 'click' | 'pointerdown' | 'pointerup',
  at: number,
  place: { x: number; y: number },
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    detail: type === 'click' ? 1 : 0,
    clientX: place.x,
    clientY: place.y,
  })
  Object.defineProperties(event, {
    timeStamp: { value: at },
    pointerId: { value: 1 },
    isPrimary: { value: true },
    pointerType: { value: 'touch' },
  })
  element.dispatchEvent(event)
}

const bar = () => screen.getByRole('slider', { name: 'Playback position' })

/** Play is pressed, and the time bar comes to lie where it was. */
function pressPlay(at: number): void {
  const play = screen.getByRole('button', { name: 'Play' })
  under = play
  send(play, 'click', at, PLAY)
  expect(screen.getByRole('button', { name: 'Pause' })).toBe(play)
  under = bar()
}

/** A tap on the time bar: pressed and let go in one place. */
function tapBar(at: number, place = PLAY): void {
  const element = bar()
  const box = { left: 18, width: 354, top: 674, height: 44 }
  element.getBoundingClientRect = () => box as DOMRect
  let held = false
  element.setPointerCapture = () => void (held = true)
  element.hasPointerCapture = () => held
  element.releasePointerCapture = () => void (held = false)
  send(element, 'pointerdown', at, place)
  send(element, 'pointerup', at + 40, place)
}

describe('a second press where Play was', () => {
  it('does not jump into the song', () => {
    mount()
    pressPlay(1000)
    tapBar(1250, { x: PLAY.x + 6, y: PLAY.y - 4 })
    expect(seekTo).not.toHaveBeenCalled()
  })

  it('does not jump to the line whose foot lies there, faded out', () => {
    mount()
    const line = screen.getByText(/Morning/u)
    pressPlay(1000)
    send(line, 'click', 1300, { x: PLAY.x, y: PLAY.y - 32 })
    expect(onLineClick).not.toHaveBeenCalled()
    send(line, 'click', 1700, { x: PLAY.x, y: PLAY.y - 32 })
    expect(onLineClick).toHaveBeenCalledTimes(1)
  })

  it('leaves the bar to a finger that goes elsewhere on it, or comes later', () => {
    mount()
    pressPlay(1000)
    tapBar(1400, { x: 320, y: 696 })
    expect(seekTo).toHaveBeenCalledTimes(1)
    tapBar(2400)
    expect(seekTo).toHaveBeenCalledTimes(2)
  })

  it('leaves the bar alone where the button stayed, as on the website', () => {
    mount()
    pressPlay(1000)
    under = screen.getByRole('button', { name: 'Pause' })
    tapBar(1250)
    expect(seekTo).toHaveBeenCalledTimes(1)
  })
})
