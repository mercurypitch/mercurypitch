// ============================================================
// KaraokeMobileStage — auto-hiding controls on the web zen stage
// ============================================================
//
// Verifies the web zen stage's hider wiring: 4 s default / 5 s TV idle hide
// while playing, holds (paused, sheets, loading, error, notice, finger down),
// immediate stay buttons while hidden, swallowed lyric tap on wake, TV
// focus preservation on first arrow/Enter, and CSS overlay / reduced-motion
// contracts.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createSignal } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import styles from '@/components/KaraokeMobileStage.module.css'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import type * as DeviceTier from '@/lib/device-tier'
import { CONTROLS_HIDE_DELAY_MS, CONTROLS_HIDE_TV_DELAY_MS, } from '@/lib/stage-controls-hider'
import type * as PlaylistStore from '@/stores/karaoke-playlist-store'
import { resetNotifications, showNotification, } from '@/stores/notifications-store'

const device = vi.hoisted(() => ({ tv: false }))
const playlist = vi.hoisted(() => ({ phase: 'idle' }))

vi.mock('@/lib/device-tier', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceTier>()),
  isTvDevice: () => device.tv,
}))

vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => ({
  ...(await importOriginal<typeof PlaylistStore>()),
  phase: () => playlist.phase,
}))

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  resetNotifications()
  device.tv = false
  playlist.phase = 'idle'
})

afterEach(() => {
  cleanup()
  resetNotifications()
  vi.useRealTimers()
})

const LINES = new Map([
  [
    0,
    {
      time: 8,
      endTime: 12,
      words: ['Last', 'ferry', 'out', 'across', 'the', 'bay'],
      key: 'l0',
    },
  ],
  [
    1,
    {
      time: 12.5,
      endTime: 16.5,
      words: ['Hold', 'every', 'note', 'along', 'the', 'wall'],
      key: 'l1',
    },
  ],
])

function pointerEvent(
  type: string,
  init: Partial<{
    pointerId: number
    pointerType: string
    button: number
  }> = {},
): Event {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperties(event, {
    pointerId: { value: init.pointerId ?? 1 },
    pointerType: { value: init.pointerType ?? 'touch' },
    button: { value: init.button ?? 0 },
  })
  return event
}

function makeProps(
  over: Partial<KaraokeMobileStageProps> = {},
): KaraokeMobileStageProps {
  return {
    songTitle: 'Late Ferry Home',
    playing: () => true,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 10,
    duration: () => 180,
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onSeekToStart: vi.fn(),
    seekTo: vi.fn(),
    hasPrevItem: () => true,
    hasNextItem: () => true,
    onPrevItem: vi.fn(),
    onNextItem: vi.fn(),
    autoplayEnabled: () => true,
    onToggleAutoplay: vi.fn(),
    vocal: () => ({ muted: false, volume: 0.8 }),
    onToggleVocal: vi.fn(),
    onVocalVolume: vi.fn(),
    parsedLyrics: () => LINES,
    currentLineIdx: () => 0,
    lyricsLoading: () => false,
    computeActiveWord: () => ({
      activeUpTo: 0,
      charProgress: 0.5,
      fraction: 0.5,
    }),
    onLineClick: vi.fn(),
    playlistOverlayActive: () => false,
    onPlaylistStart: vi.fn(),
    onPlaylistSkip: vi.fn(),
    onPickSession: vi.fn(),
    onBack: vi.fn(),
    micActive: () => true,
    onToggleMic: vi.fn(),
    ...over,
  }
}

const stageEl = (): HTMLElement => screen.getByTestId('karaoke-mobile-stage')
const isHidden = (): boolean => stageEl().dataset.controlsHidden === 'true'

describe('KaraokeMobileStage auto-hide on the web', () => {
  it('hides controls after 4 s while playing and wakes immediately when paused', () => {
    const [playing, setPlaying] = createSignal(true)
    render(() => KaraokeMobileStage(makeProps({ playing })))

    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS - 1)
    expect(isHidden()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(isHidden()).toBe(true)

    setPlaying(false)
    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(isHidden()).toBe(false)
  })

  it('waits 5 s on a television before hiding', () => {
    device.tv = true
    render(() => KaraokeMobileStage(makeProps()))

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(false)

    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS - CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)
  })

  it('holds controls shown while a sheet, loading, error, or notice is visible', () => {
    const [loading, setLoading] = createSignal(false)
    const [loadError, setLoadError] = createSignal('')
    const keyControl: KeyShiftBinding = {
      value: () => 0,
      heard: () => 0,
      onChange: vi.fn(),
      keyLabel: () => 'C major',
      suggestion: () => null,
      onFindKey: vi.fn(),
      disabledReason: () => undefined,
    }
    render(() =>
      KaraokeMobileStage(makeProps({ loading, loadError, keyControl })),
    )

    // Open More sheet while shown -> holds controls open past 4 s.
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    const moreDialog = screen.getByRole('dialog', { name: 'More' })
    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(isHidden()).toBe(false)
    fireEvent.keyDown(moreDialog, {
      key: 'Escape',
    })
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)

    // Loading wakes and holds.
    setLoading(true)
    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(isHidden()).toBe(false)
    setLoading(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)

    // Error wakes and holds.
    setLoadError('Failed to load stems')
    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(isHidden()).toBe(false)
    setLoadError('')
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)

    // Active toast notice wakes and holds.
    showNotification('Microphone was disconnected.', 'warning', {
      durationMs: 30_000,
    })
    expect(isHidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(isHidden()).toBe(false)
    resetNotifications()
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)
  })

  it('hides them in a playlist too, but never behind its card', () => {
    const hides = ['ready', 'countdown', 'playing', 'summary'].map((phase) => {
      playlist.phase = phase
      render(() =>
        KaraokeMobileStage(makeProps({ playlistOverlayActive: () => true })),
      )
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
      const hid = isHidden()
      cleanup()
      return [phase, hid]
    })
    expect(hides).toEqual([
      ['ready', false],
      ['countdown', false],
      ['playing', true],
      ['summary', false],
    ])
  })

  it("starts no song behind a card with a remote's Play/Pause, and always pauses one", () => {
    const press = (): void => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'MediaPlayPause',
          bubbles: true,
          cancelable: true,
        }),
      )
    }
    const onPlay = vi.fn()
    const onPause = vi.fn()
    const [playing, setPlaying] = createSignal(false)
    const [held, setHeld] = createSignal(true)
    render(() =>
      KaraokeMobileStage(
        makeProps({ playing, onPlay, onPause, controlsHeld: held }),
      ),
    )
    press()
    const behind = onPlay.mock.calls.length
    setHeld(false)
    press()
    const clear = onPlay.mock.calls.length
    setPlaying(true)
    setHeld(true)
    press()
    expect([behind, clear, onPause.mock.calls.length]).toEqual([0, 1, 1])
  })

  it('keeps its controls, between which the finder stands, for a song without lyrics', () => {
    const [lyrics, setLyrics] = createSignal<typeof LINES>(new Map())
    render(() => KaraokeMobileStage(makeProps({ parsedLyrics: lyrics })))
    vi.advanceTimersByTime(10_000)
    const without = [isHidden(), stageEl().classList.contains(styles.overlaid!)]

    setLyrics(LINES)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)

    expect([
      without,
      [isHidden(), stageEl().classList.contains(styles.overlaid!)],
    ]).toEqual([
      [false, false],
      [true, true],
    ])
  })

  it('swallows a tap on a lyric line while hidden (wakes only) and lets stay buttons fire at once', () => {
    const onLineClick = vi.fn()
    const onPause = vi.fn()
    const onNextItem = vi.fn()
    const onSeekToStart = vi.fn()
    const onToggleMic = vi.fn()

    render(() =>
      KaraokeMobileStage(
        makeProps({
          onLineClick,
          onPause,
          onNextItem,
          onSeekToStart,
          onToggleMic,
        }),
      ),
    )

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(isHidden()).toBe(true)

    // Tap on a lyric line wakes without seeking.
    const line = document.querySelectorAll<HTMLElement>(`.${styles.line}`)[1]!
    line.dispatchEvent(pointerEvent('pointerdown', { pointerId: 11 }))
    window.dispatchEvent(pointerEvent('pointerup', { pointerId: 11 }))
    fireEvent.click(line)
    expect(isHidden()).toBe(false)
    expect(onLineClick).not.toHaveBeenCalled()

    // Second tap while shown seeks normally.
    line.dispatchEvent(pointerEvent('pointerdown', { pointerId: 12 }))
    window.dispatchEvent(pointerEvent('pointerup', { pointerId: 12 }))
    fireEvent.click(line)
    expect(onLineClick).toHaveBeenCalledWith(1)

    // Stay buttons fire immediately while hidden.
    for (const [label, spy] of [
      ['Pause', onPause],
      ['Next song', onNextItem],
      ['Back to the start of the song', onSeekToStart],
      ['You: Toggle your microphone', onToggleMic],
    ] as const) {
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
      expect(isHidden()).toBe(true)
      const btn = screen.getByRole('button', { name: label })
      btn.dispatchEvent(pointerEvent('pointerdown', { pointerId: 20 }))
      window.dispatchEvent(pointerEvent('pointerup', { pointerId: 20 }))
      fireEvent.click(btn)
      expect(isHidden()).toBe(false)
      expect(spy).toHaveBeenCalledTimes(1)
    }
  })

  it('on a wide stage the row goes as well: only Play, under a mouse left on it, works at once', () => {
    device.tv = true
    const onPause = vi.fn()
    const onNextItem = vi.fn()
    const onSeekToStart = vi.fn()
    const onToggleMic = vi.fn()
    render(() =>
      KaraokeMobileStage(
        makeProps({ onPause, onNextItem, onSeekToStart, onToggleMic }),
      ),
    )
    expect(stageEl().classList).toContain(styles.rowGoes)

    for (const [label, spy, calls] of [
      ['Next song', onNextItem, 0],
      ['Back to the start of the song', onSeekToStart, 0],
      ['You: Toggle your microphone', onToggleMic, 0],
      ['Pause', onPause, 1],
    ] as const) {
      vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
      expect(isHidden()).toBe(true)
      const btn = screen.getByRole('button', { name: label })
      btn.dispatchEvent(
        pointerEvent('pointerdown', { pointerId: 30, pointerType: 'mouse' }),
      )
      window.dispatchEvent(
        pointerEvent('pointerup', { pointerId: 30, pointerType: 'mouse' }),
      )
      fireEvent.click(btn)
      expect(isHidden()).toBe(false)
      expect(spy).toHaveBeenCalledTimes(calls)
      vi.advanceTimersByTime(1000)
    }
  })

  it('on a TV, keeps hidden controls in the tree, preserves focus on first arrow/Enter, and acts on MediaPlayPause at once', () => {
    device.tv = true
    const onPause = vi.fn()
    render(() => KaraokeMobileStage(makeProps({ onPause })))

    const back = screen.getByRole('button', { name: 'Back' })
    back.focus()
    expect(document.activeElement).toBe(back)

    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(isHidden()).toBe(true)
    // Header button stays mounted and focused in the tree.
    expect(document.body.contains(back)).toBe(true)
    expect(document.activeElement).toBe(back)

    // First ArrowDown wakes controls without moving focus.
    const arrow = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    })
    back.dispatchEvent(arrow)
    expect(arrow.defaultPrevented).toBe(true)
    expect(isHidden()).toBe(false)
    expect(document.activeElement).toBe(back)

    // Re-hide; MediaPlayPause toggles playback at once.
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(isHidden()).toBe(true)
    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'MediaPlayPause',
        bubbles: true,
        cancelable: true,
      }),
    )
    expect(isHidden()).toBe(false)
    expect(onPause).toHaveBeenCalledTimes(1)
  })
})

describe('KaraokeMobileStage overlay and reduced-motion CSS contract', () => {
  const css = readFileSync(
    resolve(process.cwd(), 'src/components/KaraokeMobileStage.module.css'),
    'utf8',
  )

  it('lays the controls over the lyrics, which take the whole stage', () => {
    for (const part of ['lyrics', 'header', 'bottomBar']) {
      expect(css).toMatch(
        new RegExp(
          `\\n\\.overlaid \\.${part} \\{[^}]*position:\\s*absolute`,
          'u',
        ),
      )
    }
  })

  it('uses 480 ms leave, 240 ms return, and 120 ms reduced-motion fades', () => {
    expect(css).toContain('480ms')
    expect(css).toContain('240ms')
    expect(css).toContain('120ms')
  })

  it('leaves the line being sung alone as the controls go: no rule for them touches the words', () => {
    const rules = [
      ...css.replace(/\/\*[\s\S]*?\*\//gu, '').matchAll(/([^{}]+)\{/gu),
    ].map((found) => found[1]!)
    const hiding = rules.filter((rule) => rule.includes('.controlsHidden'))
    expect(hiding.length).toBeGreaterThan(10)
    expect(hiding.filter((rule) => /\.(?:lyrics|line)\b/u.test(rule))).toEqual(
      [],
    )
  })
})
