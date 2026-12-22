// ============================================================
// The Karaoke room's stage, mounted as a phone draws it, for copy tests
// ============================================================
//
// The room hosts the zen stage with a mic, a music level and a way to add
// lyrics, and hands it no key, no More and no Back: the room's own sheets
// hold those (StemMixer.tsx). The tests of the stage's English and of its
// words in the pseudo-language both start from this one.

import { render, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { KaraokeMobileStageProps, KaraokeStageHosting, } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'

/** What the stage asks of a browser and jsdom has not got. */
export function stubStageBrowser(): void {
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
}

export const SONG = 'Goodbye to Spring'
export const BYLINE = 'Josh Woodward · CC BY 4.0'

export function hosting(
  over: Partial<KaraokeStageHosting> = {},
): KaraokeStageHosting {
  return {
    byline: () => BYLINE,
    onOpenLibrary: vi.fn(),
    lyricsSize: () => 'current',
    noteGlyphs: () => false,
    ...over,
  }
}

/** One line of the song: enough for the stage to have lyrics. */
export const ONE_LINE: ReturnType<KaraokeMobileStageProps['parsedLyrics']> =
  new Map([
    [
      0,
      { time: 12, endTime: 16, words: ['Goodbye', 'to', 'spring'], key: '0' },
    ],
  ])

/** What LRCLIB answers, one with times and one without. */
export const MATCHES: LyricsSearchMatch[] = [
  {
    id: 1,
    artist: 'Josh Woodward',
    title: 'Goodbye to Spring',
    plainLyrics: 'Goodbye to spring',
    syncedLyrics: '[00:12.00] Goodbye to spring',
  },
  { id: 2, artist: 'Josh Woodward', title: 'Spring', plainLyrics: 'Spring' },
]

/** Half the level the song is shipped at to three times it, as the mixer has it. */
const MUSIC = { min: 0.35, max: 2.1, step: 0.035, defaultValue: 0.7 }

/** The stage's props as StemMixer hands them to a hosted stage. */
export function stageProps(
  over: Partial<KaraokeMobileStageProps> = {},
): KaraokeMobileStageProps {
  return {
    songTitle: SONG,
    hosted: hosting(),
    playing: () => false,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 0,
    duration: () => 246,
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onSeekToStart: vi.fn(),
    seekTo: vi.fn(),
    hasPrevItem: () => false,
    hasNextItem: () => true,
    onPrevItem: vi.fn(),
    onNextItem: vi.fn(),
    autoplayEnabled: () => true,
    onToggleAutoplay: vi.fn(),
    vocal: () => ({ muted: false, volume: 0.8 }),
    onToggleVocal: vi.fn(),
    onVocalVolume: vi.fn(),
    parsedLyrics: () => ONE_LINE,
    currentLineIdx: () => -1,
    lyricsLoading: () => false,
    computeActiveWord: () => ({ activeUpTo: -1, charProgress: 0, fraction: 0 }),
    onLineClick: vi.fn(),
    playlistOverlayActive: () => false,
    onPlaylistStart: vi.fn(),
    onPlaylistSkip: vi.fn(),
    alignedWords: () => [],
    micActive: () => false,
    onToggleMic: vi.fn(),
    musicLevel: () => MUSIC.defaultValue,
    onMusicLevel: vi.fn(),
    musicLevelRange: MUSIC,
    ribbonNotes: () => [],
    songMatches: () => [],
    songPickerQuery: () => '',
    onSongPickerQuery: vi.fn(),
    onSongPickerRefine: vi.fn(),
    onSongPick: vi.fn(),
    onUploadLyrics: vi.fn(),
    lyricsSuggestion: () => SONG,
    lrclibSearchUrl: () => 'https://lrclib.net/search/x',
    ...over,
  }
}

/** Draw the hosted stage and hand it back. */
export function renderStage(
  over: Partial<KaraokeMobileStageProps> = {},
): HTMLElement {
  render(() => <KaraokeMobileStage {...stageProps(over)} />)
  return screen.getByTestId('karaoke-mobile-stage')
}
