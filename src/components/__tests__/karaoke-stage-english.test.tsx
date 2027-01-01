// ============================================================
// The Karaoke room's stage in English, word for word
// ============================================================
//
// The hosted stage, mounted as a phone draws it, and every word of its own
// held to its whole English where it stands: the song line, the card while a
// song loads and the one when it cannot, the reading line, the finder for a
// song with no lyrics, the sing pill, the mic, the music level and the
// transport. The music level's title names the device in hand, so it is read
// on a phone, an iPad and an Android tablet.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { hosting, renderStage, stubStageBrowser } from './karaoke-stage.fixture'

beforeAll(stubStageBrowser)
afterEach(cleanup)

const byLabel = (name: string): HTMLElement => screen.getByLabelText(name)
/** A control's name to a screen reader, and its tip. */
const named = (name: string): [string | null, string | null] => {
  const control = byLabel(name)
  return [control.getAttribute('aria-label'), control.getAttribute('title')]
}

describe('the song line', () => {
  it('names the song, and says what a tap opens', () => {
    renderStage()
    const line = screen.getByTestId('karaoke-songline')
    expect(line.getAttribute('aria-label')).toBe(
      'Goodbye to Spring. Open the songs',
    )
    expect(line.textContent).toBe('Goodbye to SpringJosh Woodward · CC BY 4.0')
  })

  it('has a name for a song that came with none', () => {
    renderStage({ songTitle: '  ', hosted: hosting({ byline: () => null }) })
    const line = screen.getByTestId('karaoke-songline')
    expect([line.textContent, line.getAttribute('aria-label')]).toEqual([
      'Your song',
      'Your song. Open the songs',
    ])
  })
})

describe('the card while a song loads', () => {
  /** The card's two lines, and what a screen reader hears of the bar. */
  function card(
    phase: 'connecting' | 'downloading' | 'decoding',
    loaded = 0,
    total: number | null = null,
  ): (string | null)[] {
    renderStage({
      loading: () => true,
      loadPhase: () => phase,
      loadProgress: () => 42,
      loadedBytes: () => loaded,
      totalBytes: () => total,
    })
    const bar = screen.getByRole('progressbar')
    const said = [
      ...[...(bar.parentElement?.querySelectorAll('p') ?? [])].map(
        (line) => line.textContent,
      ),
      bar.getAttribute('aria-label'),
      bar.getAttribute('aria-valuetext'),
    ]
    cleanup()
    return said
  }

  it('says where the song is on its way', () => {
    expect(card('connecting')).toEqual([
      'Raising the curtain…',
      'Reaching the song library',
      'Loading the song',
      'Reaching the song library',
    ])
    expect(card('decoding')).toEqual([
      'Almost ready…',
      'Decoding audio',
      'Loading the song',
      'Decoding audio',
    ])
  })

  it('counts the bytes: of how many, or as they climb', () => {
    expect(card('downloading', 4_200_000, 10_000_000)).toEqual([
      'Raising the curtain…',
      '4.0\u00a0MB of 9.5\u00a0MB',
      'Loading the song',
      '4.0\u00a0MB of 9.5\u00a0MB',
    ])
    expect(card('downloading', 2_500_000)[1]).toBe('2.4\u00a0MB')
    expect(card('downloading')[1]).toBe('Downloading')
  })
})

describe('the card for a song that cannot play', () => {
  it('offers the song again, and another one', () => {
    renderStage({
      loadError: () => 'The reason, in words.',
      onRetryLoad: vi.fn(),
    })
    const card = screen.getByRole('alert')
    expect(card.querySelector('p')?.textContent).toBe('The reason, in words.')
    expect(
      [...card.querySelectorAll('button')].map((button) => button.textContent),
    ).toEqual(['Try again', 'Choose another song'])
  })
})

describe('finding the notes', () => {
  it('says how far the reading of the vocal has got', () => {
    const stage = renderStage({
      hosted: hosting({ noteGlyphs: () => true }),
      notesAnalyzing: () => true,
      notesProgress: () => 42.6,
    })
    const line = [...stage.querySelectorAll('p')].find((p) =>
      p.textContent.includes('vocal'),
    )
    expect(line?.textContent).toBe('Reading the vocal to find the notes: 43%')
  })

  it('names the ribbon the voice rides', () => {
    renderStage({
      micActive: () => true,
      ribbonNotes: () => [{ startBeat: 0, endBeat: 1, midi: 60 }],
    })
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Live pitch: green means you are on the note',
    )
  })
})

describe('a song with no lyrics', () => {
  it('says they are being looked for', () => {
    renderStage({ parsedLyrics: () => new Map(), lyricsLoading: () => true })
    expect(screen.getByTestId('karaoke-lyrics').textContent).toBe(
      'Finding the lyrics…',
    )
  })

  it('says none came, and the two ways to give it some', () => {
    renderStage({ parsedLyrics: () => new Map() })
    const lyrics = screen.getByTestId('karaoke-lyrics')
    expect(
      [...lyrics.querySelectorAll('p')].map((line) => line.textContent),
    ).toEqual(['No synced lyrics yet', 'Find them on LRCLIB, or add your own.'])
    const between = lyrics.querySelector('.lu-root')?.previousElementSibling
    expect(between?.textContent).toBe('or add your own')
  })
})

describe('the controls round the lyrics', () => {
  it('says what a tap on the sing pill does, with the vocals on and off', () => {
    const name = 'Toggle guide vocals (drag to set their level)'
    renderStage()
    expect(named(name)).toEqual([name, 'Mute the vocals and sing it'])
    cleanup()
    renderStage({ vocal: () => ({ muted: true, volume: 0.8 }) })
    expect(named(name)).toEqual([name, 'Bring the vocals back'])
  })

  it('says what the mic does, off and live', () => {
    const name = 'Toggle your microphone'
    renderStage()
    expect(named(name)).toEqual([
      name,
      'Sing with the mic and watch your pitch ride the notes',
    ])
    cleanup()
    renderStage({ micActive: () => true })
    expect(named(name)).toEqual([
      name,
      'Mic is live: the ribbon follows your pitch. Tap to turn it off.',
    ])
  })

  it('says the music level in words', () => {
    renderStage()
    expect(byLabel('Music level').getAttribute('aria-valuetext')).toBe(
      '100 percent',
    )
  })

  it.each([
    ['a phone', () => () => undefined, 'phone'],
    ['an iPad', actAsIpad, 'iPad'],
    ['an Android tablet', actAsAndroidTablet, 'tablet'],
  ])('names %s as what quietened the music', (_device, act, noun) => {
    const restore = act()
    try {
      renderStage()
      expect(named('Music level')).toEqual([
        'Music level',
        `Music level: drag to turn the backing track back up if your ${noun} turned it down`,
      ])
    } finally {
      restore()
    }
  })

  it('names the transport', () => {
    renderStage()
    expect(named('Back to the start of the song')).toEqual([
      'Back to the start of the song',
      'Back to start (press again to go to the previous song)',
    ])
    expect(named('Play')).toEqual(['Play', 'Play'])
    expect(named('Next song')).toEqual(['Next song', 'Next song'])
    cleanup()
    renderStage({ playing: () => true })
    expect(named('Pause')).toEqual(['Pause', 'Pause'])
  })
})
