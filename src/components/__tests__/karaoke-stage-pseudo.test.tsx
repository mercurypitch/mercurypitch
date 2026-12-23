// ============================================================
// The Karaoke room's stage in the pseudo-language
// ============================================================
//
// The hosted stage in every state it has words for, opened in English and
// then turned to the pseudo-language: each word comes through the language
// layer (karaoke-stage.messages.ts, with the search and the uploader of
// add-lyrics.messages.ts where a song has no lyrics), so what still reads
// the same is the song's own (its title, who sings it, its lyrics). The
// sizes and the percentages have the pseudo-language's marks.
//
// The walk is held to every message of the module: what the mixer says of a
// song over the stage is walked in song-notices-pseudo.test.ts, and its one
// notice about the mic in hosted-mixer-pseudo.test.tsx.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/components/karaoke-stage.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_STAGE } = await importOriginal<{ KARAOKE_STAGE: object }>()
  return { KARAOKE_STAGE: noteAsked('i18n:karaoke-stage', KARAOKE_STAGE) }
})

import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { SONG_NOTICES } from '@/features/stem-mixer/song-notices.fixture'
import { setAppLocale } from '@/lib/i18n/locale'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { BYLINE, hosting, ONE_LINE, renderStage, SONG, stubStageBrowser, } from './karaoke-stage.fixture'

beforeAll(stubStageBrowser)
afterEach(cleanup)

const on = (): boolean => true
const none = () => new Map<number, never>()

/** Every state the stage has words for, by what the mixer hands it. */
const STATES: Readonly<Record<string, Partial<KaraokeMobileStageProps>>> = {
  'a song ready to sing': {},
  'a song playing with the mic on and the vocals out': {
    playing: on,
    micActive: on,
    vocal: () => ({ muted: true, volume: 0.8 }),
    ribbonNotes: () => [{ startBeat: 0, endBeat: 1, midi: 60 }],
  },
  'a song whose notes are being found': {
    hosted: hosting({ noteGlyphs: on }),
    notesAnalyzing: on,
    notesProgress: () => 42.6,
  },
  'a song with no title': {
    songTitle: '  ',
    hosted: hosting({ byline: () => null }),
  },
  'a song on its way': { loading: on, loadPhase: () => 'connecting' },
  'a song coming in': {
    loading: on,
    loadPhase: () => 'downloading',
    loadedBytes: () => 4_200_000,
    totalBytes: () => 10_000_000,
  },
  'a song about to come in': { loading: on, loadPhase: () => 'downloading' },
  'a song made ready to play': { loading: on, loadPhase: () => 'decoding' },
  'a song that cannot play': {
    loadError: () => '--',
    onRetryLoad: vi.fn(),
  },
  'a song whose lyrics are looked for': {
    parsedLyrics: none,
    lyricsLoading: on,
  },
  'a song with no lyrics': { parsedLyrics: none },
}

/** What stays as it is: the song's own words. */
const NAMES = [
  SONG,
  BYLINE,
  ...[...ONE_LINE.values()].flatMap(({ words }) => words),
]

/** What a bar or a slider says of its value: the sweep reads names and tips. */
function valueWords(stage: HTMLElement): HTMLElement {
  const words = document.createElement('div')
  for (const slider of stage.querySelectorAll('[aria-valuetext]')) {
    const line = document.createElement('p')
    line.textContent = slider.getAttribute('aria-valuetext')
    words.append(line)
  }
  return words
}

const plain = (stage: HTMLElement): string[] =>
  [stage, valueWords(stage)].flatMap((root) =>
    plainEnglishAcross(root, 'p', { names: NAMES }),
  )

describe('the stage in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    (_, state) => {
      const stage = renderStage(state)
      // The sweep reads the same stage in English, so it sees its words.
      expect(plain(stage).length).toBeGreaterThan(10)
      setAppLocale('en-XA')
      expect(plain(stage)).toEqual([])
    },
  )

  it('writes the music level as the language does, as it is set', () => {
    const stage = renderStage()
    const level = screen.getByTestId('mobile-music-level')
    // The readout stands beside the button only while the level moves.
    fireEvent.keyDown(level, { key: 'ArrowUp' })
    expect(level.textContent).toBe('100%')
    setAppLocale('en-XA')
    expect(level.textContent).toBe('100٪')
    expect(plain(stage)).toEqual([])
  })

  it('draws every message it has, on each device', () => {
    forgetAsked()
    const phone = (): (() => void) => () => undefined
    for (const act of [phone, actAsIpad, actAsAndroidTablet]) {
      const restore = act()
      for (const state of Object.values(STATES)) {
        renderStage(state)
        cleanup()
      }
      restore()
    }
    const mixers = ['phone', 'iPad', 'tablet'].map((on) => `micQuietens.${on}`)
    expect(neverAsked('i18n:karaoke-stage').sort()).toEqual(
      [...SONG_NOTICES, ...mixers].sort(),
    )
  })
})
