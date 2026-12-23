// ============================================================
// The zen stage's mic and Back, by the names the tour and the checks use
// ============================================================
//
// The tour's last stop rings the stage's Back (karaoke.stage-back), which
// leads to Add a song: the stage covers the page's own. The mic has a hook of
// its own beside the desktop mixer's (mixer.mic, which the legacy mixer tour
// names): the browser checks find it by that (R20). The song's title is the
// stage's heading, so a tour that ends over the stage gives focus to what the
// singer sees (start.ts).
//
// On the web the stage also says whose each of its two microphones is. The
// app's room does not: its Options name them.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'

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

afterEach(cleanup)

function makeProps(
  over: Partial<KaraokeMobileStageProps> = {},
): KaraokeMobileStageProps {
  return {
    songTitle: 'Test Song',
    playing: () => false,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 0,
    duration: () => 200,
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onSeekToStart: vi.fn(),
    seekTo: vi.fn(),
    hasPrevItem: () => false,
    hasNextItem: () => false,
    onPrevItem: vi.fn(),
    onNextItem: vi.fn(),
    autoplayEnabled: () => false,
    onToggleAutoplay: vi.fn(),
    vocal: () => ({ muted: false, volume: 0.8 }),
    onToggleVocal: vi.fn(),
    onVocalVolume: vi.fn(),
    parsedLyrics: () => new Map(),
    currentLineIdx: () => -1,
    lyricsLoading: () => false,
    computeActiveWord: () => ({ activeUpTo: -1, charProgress: 0, fraction: 0 }),
    onLineClick: vi.fn(),
    playlistOverlayActive: () => false,
    onPlaylistStart: vi.fn(),
    onPlaylistSkip: vi.fn(),
    ...over,
  }
}

describe("KaraokeMobileStage and Merc's tour", () => {
  it('names its mic apart from the mixer', () => {
    render(() =>
      KaraokeMobileStage(
        makeProps({ micActive: () => false, onToggleMic: vi.fn() }),
      ),
    )

    expect(
      screen.getByRole('button', { name: 'You: Toggle your microphone' }),
    ).toHaveAttribute('data-tour', 'karaoke.mic')
    // The desktop mixer's legacy hook is not borrowed for it.
    expect(document.querySelector('[data-tour="mixer.mic"]')).toBeNull()
  })

  it("heads the stage with the song's title", () => {
    render(() => KaraokeMobileStage(makeProps({ onBack: vi.fn() })))

    expect(
      screen
        .getAllByRole('heading')
        .map((heading) => [heading.tagName, heading.textContent]),
    ).toEqual([['H2', 'Test Song']])
  })

  it('names its Back for the last stop: the way back to Add a song', () => {
    render(() => KaraokeMobileStage(makeProps({ onBack: vi.fn() })))

    expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute(
      'data-tour',
      'karaoke.stage-back',
    )
  })
})

describe('the two microphones on the zen stage', () => {
  const YOU = 'You'
  const SINGER = 'Singer'
  const mic = { micActive: () => false, onToggleMic: vi.fn() }

  it('says which is yours and which is the singer', () => {
    render(() => KaraokeMobileStage(makeProps(mic)))

    // Each name starts with the word on the screen and goes on to say what a
    // press does.
    const yours = screen.getByRole('button', {
      name: 'You: Toggle your microphone',
    })
    expect(yours.textContent).toBe(YOU)
    expect(
      screen.getByRole('button', {
        name: 'Singer: Toggle guide vocals (drag to set their level)',
      }),
    ).toBeInTheDocument()
    // The word itself is said once, as part of the name.
    expect(screen.getByText(SINGER)).toHaveAttribute('aria-hidden', 'true')
  })

  it('leaves the naming to the Options in the app', () => {
    render(() =>
      KaraokeMobileStage(
        makeProps({
          ...mic,
          hosted: {
            byline: () => 'Josh Woodward',
            onOpenLibrary: vi.fn(),
            lyricsSize: () => 'current',
            noteGlyphs: () => false,
          },
        }),
      ),
    )

    expect(screen.queryByText(YOU)).toBeNull()
    expect(screen.queryByText(SINGER)).toBeNull()
  })
})

describe('the way from the zen stage to the mixer', () => {
  it('is a button in the header, where there is a mixer to open', () => {
    const onMixer = vi.fn()
    render(() => KaraokeMobileStage(makeProps({ onMixer })))

    screen.getByRole('button', { name: 'Mixer' }).click()

    expect(onMixer).toHaveBeenCalledTimes(1)
  })

  it('is not drawn where there is none', () => {
    render(() => KaraokeMobileStage(makeProps()))
    expect(screen.queryByRole('button', { name: 'Mixer' })).toBeNull()
  })
})
