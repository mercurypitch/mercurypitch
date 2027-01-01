// ============================================================
// "Hide controls while singing": one setting in Preferences and the zen drawer
// ============================================================

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import { SettingsPanel } from '@/components/SettingsPanel'
import { CONTROLS_HIDE_DELAY_MS } from '@/lib/stage-controls-hider'
import { hideControlsWhileSinging, setHideControlsWhileSinging, } from '@/stores/settings-store'
import { setSettingsSection } from '@/stores/ui-store'

vi.mock('@/lib/device-tier', async (original) => ({
  ...(await original<object>()),
  isTvDevice: () => false,
}))

vi.mock('@/lib/device', async (original) => ({
  ...(await original<object>()),
  isShortTouchLandscape: () => false,
}))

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

function makeStageProps(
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

beforeEach(() => {
  localStorage.clear()
  setHideControlsWhileSinging?.(true)
  setSettingsSection('account')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  setHideControlsWhileSinging?.(true)
})

describe('Hide controls while singing setting', () => {
  it('starts on and persists under one key', () => {
    expect(hideControlsWhileSinging()).toBe(true)
    setHideControlsWhileSinging(false)
    expect(hideControlsWhileSinging()).toBe(false)
    expect(
      localStorage.getItem('pitchperfect_hide_controls_while_singing'),
    ).toBe('false')
  })

  it('lives in Preferences -> Display under Singing and flips the shared value', () => {
    render(() => <SettingsPanel />)
    fireEvent.click(screen.getByTestId('settings-tab-display'))

    const toggle = screen.getByLabelText(
      'Hide controls while singing',
    ) as HTMLInputElement
    expect(toggle.checked).toBe(true)

    fireEvent.click(toggle)
    expect(toggle.checked).toBe(false)
    expect(hideControlsWhileSinging()).toBe(false)
  })

  it('is the first row under Playing in the zen drawer and shares the same value', () => {
    render(() => KaraokeMobileStage(makeStageProps()))
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    const sheet = screen.getByTestId('karaoke-more-sheet')

    const playingHeading = within(sheet).getByRole('heading', {
      name: 'Playing',
    })
    const playingSection =
      playingHeading.closest('section') ?? playingHeading.parentElement!
    const switches = within(playingSection).getAllByRole('switch')
    expect(switches.map((el) => el.getAttribute('aria-label'))).toEqual([
      'Hide controls while singing',
      'Play the next song automatically',
    ])
    expect(switches[0].getAttribute('aria-checked')).toBe('true')

    fireEvent.click(switches[0])
    expect(switches[0].getAttribute('aria-checked')).toBe('false')
    expect(hideControlsWhileSinging()).toBe(false)
  })

  it('stops controls from hiding on the zen stage when turned off and wakes them when flipped off', () => {
    vi.useFakeTimers()
    const [playing] = createSignal(true)
    render(() => KaraokeMobileStage(makeStageProps({ playing })))
    const stage = screen.getByTestId('karaoke-mobile-stage')

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(stage.getAttribute('data-controls-hidden')).toBe('true')

    // Flipping the shared setting off wakes controls and keeps them shown.
    setHideControlsWhileSinging(false)
    expect(stage.getAttribute('data-controls-hidden')).toBeNull()

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 3)
    expect(stage.getAttribute('data-controls-hidden')).toBeNull()
  })
})
