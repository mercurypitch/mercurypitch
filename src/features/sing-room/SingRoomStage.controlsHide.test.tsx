// ============================================================
// Native Sing and hosted Karaoke stages follow the run shell's single hider
// ============================================================

import { cleanup, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import { SingRoomHud } from '@/features/sing-room/SingRoomHud'
import { CONTROLS_STAY_ATTR } from '@/lib/stage-controls-hider'
import { nativeControlsHidden, setNativeControlsHidden, } from '@/stores/native-shell-store'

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

afterEach(() => {
  cleanup()
  setNativeControlsHidden?.(false)
})

function makeHostedProps(): KaraokeMobileStageProps {
  return {
    songTitle: 'Late Ferry Home',
    playing: () => true,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 18,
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
    parsedLyrics: () =>
      new Map([
        [
          0,
          {
            time: 12,
            endTime: 18,
            words: ['So', 'take', 'the', 'long', 'way', 'home'],
            key: 'l0',
          },
        ],
      ]),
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
    hosted: {
      byline: () => 'Odd Harbor',
      onOpenLibrary: vi.fn(),
      lyricsSize: () => 'current',
      noteGlyphs: () => false,
    },
  }
}

describe('SingRoomHud & hosted Karaoke follow nativeControlsHidden', () => {
  it('marks the Sing pitch pill stay so it remains visible and actionable when hidden', () => {
    render(() => (
      <SingRoomHud
        note={() => ({
          note: 'A',
          octave: '3',
          cents: '+2 cents',
          variant: 'in',
          announce: 'A3 +2 cents, in tune',
        })}
        keyLabel={() => 'C major'}
        micState={() => 'listening'}
        micAction={() => 'mute'}
        songName={() => null}
        onOpenKey={vi.fn()}
        onToggleMic={vi.fn()}
        onOpenSong={vi.fn()}
        onOpenTakes={vi.fn()}
      />
    ))

    const pill = screen.getByTestId('sing-note-chip')
    expect(pill.hasAttribute(CONTROLS_STAY_ATTR)).toBe(true)
  })

  it('reflects the shell hider state on hosted Karaoke without starting its own timer', () => {
    vi.useFakeTimers()
    try {
      render(() => <KaraokeMobileStage {...makeHostedProps()} />)
      const stage = screen.getByTestId('karaoke-mobile-stage')

      // Playing for 10 s alone does NOT hide — the shell's single hider decides.
      vi.advanceTimersByTime(10_000)
      expect(stage.getAttribute('data-controls-hidden')).toBeNull()

      setNativeControlsHidden(true)
      expect(nativeControlsHidden()).toBe(true)
      expect(stage.getAttribute('data-controls-hidden')).toBe('true')

      setNativeControlsHidden(false)
      expect(stage.getAttribute('data-controls-hidden')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('hides Sing HUD row 1 and exercise slot via opacity/transform without moving the pitch pill', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/features/sing-room/sing-room.module.css'),
      'utf8',
    )
    expect(css).toContain("[data-controls-hidden='true'] .hud")
    expect(css).toContain("[data-controls-hidden='true'] .exerciseSlot")
    expect(css).toContain('prefers-reduced-motion: reduce')
  })
})
