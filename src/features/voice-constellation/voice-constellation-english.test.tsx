// ============================================================
// Voice Constellation in English, word for word
// ============================================================
//
// The map read from the top, with the links the web's page has and the
// phone's does not: a history with a match now and one from before, one
// with nothing in it, one still being read and one that could not be. Then
// a portrait's details, for each of the six voices, and the line that says
// where a measured range lies. The names a screen reader says are in
// brackets. Written before the words moved into messages, and left as it
// was by the move.
//
// A date and a list of names are written by the machine, in its own
// language, so they are asked of the same formatters here: the words around
// them are what is pinned.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ listVoiceprints: vi.fn() }))

vi.mock('@/db/services/user-service', () => ({ authVersion: () => 0 }))
vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: mocks.listVoiceprints,
}))

import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { withLocale } from '@/lib/i18n/testing'
import { VOICE_LEGENDS } from '@/lib/mirror/legend-catalog'
import { wordsIn } from '@/tests/helpers/words-in'
import { useVoiceConstellation } from './useVoiceConstellation'
import { VoiceConstellationPage } from './VoiceConstellationMap'

const NOW = '2026-08-05T10:00:00.000Z'
const BEFORE = '2026-07-01T10:00:00.000Z'

const written = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

const listed = (names: readonly string[]): string =>
  new Intl.ListFormat(undefined, {
    style: 'long',
    type: 'conjunction',
  }).format(names)

const print = (
  twin: string | null,
  takenAt = NOW,
  [lowMidi, highMidi]: readonly [number | null, number | null] = [43, 72],
): VoiceprintRecord => ({
  id: `${twin}-${takenAt}`,
  twin,
  takenAt,
  source: 'mirror',
  summary: { lowMidi, highMidi, semitones: 29, accuracy: 82, steadiness: 76 },
})

/** The map with its links, as the web's page has them. */
function Page(): JSX.Element {
  const state = useVoiceConstellation()
  return <VoiceConstellationPage state={state} voiceprintHref="/mirror" />
}

const open = (): HTMLElement => render(() => <Page />).container

/** The map once its history has been read, or has failed to be. */
async function opened(
  prints: readonly VoiceprintRecord[] | Error,
): Promise<HTMLElement> {
  if (prints instanceof Error) mocks.listVoiceprints.mockRejectedValue(prints)
  else mocks.listVoiceprints.mockResolvedValue(prints)
  const page = open()
  await waitFor(() =>
    expect(page.querySelector('[data-legend-state="loading"]')).toBeNull(),
  )
  return page
}

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  mocks.listVoiceprints.mockReset()
})

// ------------------------------------------------------------
// What every map has
// ------------------------------------------------------------

const INTRO = [
  'Your saved voice journey',
  'See where your voice has landed',
  'Every voiceprint can reveal a personal legend. Your newest saved match glows now; earlier matches stay in your path. Everyone else remains a mystery here.',
  '[Your constellation status]',
  'Latest voiceprint',
]

const HEADING = [
  'Low to high',
  'Your voice constellation',
  '[Map key]',
  'Current',
  'Past',
  'Mystery',
]

const FOOT = [
  'The public legend gallery',
  'Curious about the faces still in shadow?',
  'Explore the full portrait collection and learn how Voice Mirror turns a measured range into a playful point of reference.',
  'Reveal the full gallery',
  'Unmatched portraits are not loaded in this view. Your saved Voice Mirror history, not a new guess, decides what is revealed.',
]

/** The six voices, low to high, each over its guide range. */
const VOICES = [
  ['Bass', 'E2-E4'],
  ['Baritone', 'G2-G4'],
  ['Tenor', 'C3-C5'],
  ['Alto', 'F3-F5'],
  ['Mezzo-soprano', 'A3-A5'],
  ['Soprano', 'C4-C6'],
] as const

/** Every card, under its voice: what `card` says of each singer. */
const cards = (
  card: (name: string) => readonly [state: string, line: string],
): string[] =>
  VOICES.flatMap(([voice, range]) => [
    voice,
    `${range} · broad guide`,
    ...VOICE_LEGENDS.filter(({ band }) => band === voice).flatMap(
      ({ name }) => {
        const [state, line] = card(name)
        const matched = line.startsWith('Matched ')
        return [
          ...(matched ? [`[Open ${name} portrait details]`] : []),
          state,
          voice,
          name,
          line,
        ]
      },
    ),
  ])

const MYSTERY = [
  'Mystery portrait',
  'Reveal through a saved Voice Mirror match.',
] as const

describe('the map, word for word', () => {
  it('shows the match now, and the ones from before', async () => {
    const page = await opened([
      print('Freddie Mercury'),
      print('Elvis Presley', BEFORE),
    ])
    expect(wordsIn(page)).toEqual([
      ...INTRO,
      'Freddie Mercury',
      `Your latest measured range, G2-C5, overlaps the broad ${listed([
        'Bass',
        'Baritone',
        'Tenor',
        'Alto',
        'Mezzo-soprano',
        'Soprano',
      ])} voice types. They are discovery guides, not a diagnosis or a ranking.`,
      '2',
      'saved matches',
      ...HEADING,
      ...cards((name) =>
        name === 'Freddie Mercury'
          ? ['Current match', `Matched ${written(NOW)}`]
          : name === 'Elvis Presley'
            ? ['Past match', `Matched ${written(BEFORE)}`]
            : MYSTERY,
      ),
      ...FOOT,
    ])
    expect(
      [...page.querySelectorAll('img')].map((portrait) => portrait.alt),
    ).toEqual(['Elvis Presley, past match', 'Freddie Mercury, current match'])
  })

  it('waits for a first voiceprint', async () => {
    expect(wordsIn(await opened([]))).toEqual([
      ...INTRO,
      'No legend match recorded',
      'The voice types below are broad discovery guides, not a diagnosis or a ranking.',
      '0',
      'saved matches',
      'Your constellation is waiting.',
      'Make a Voice Mirror print to reveal your first personal twin.',
      'Make a voiceprint',
      ...HEADING,
      ...cards(() => MYSTERY),
      ...FOOT,
    ])
  })

  it('says that the history is being read', () => {
    mocks.listVoiceprints.mockReturnValue(new Promise(() => undefined))
    expect(wordsIn(open())).toEqual([
      ...INTRO,
      'Checking saved history…',
      'Your revealed portraits will appear when this account’s history is ready.',
      'Restoring your saved matches…',
      ...HEADING,
      ...cards(() => [
        'Checking history',
        'Your saved matches are being checked.',
      ]),
      ...FOOT,
    ])
  })

  it('says that the history could not be read', async () => {
    expect(wordsIn(await opened(new Error('offline')))).toEqual([
      ...INTRO,
      'History unavailable',
      'No portrait is revealed while saved history cannot be verified.',
      'Your saved matches could not be loaded.',
      'The full map is still here, with every portrait kept hidden until your history is available.',
      'Try again',
      ...HEADING,
      ...cards(() => ['History unavailable', 'Saved history is unavailable.']),
      ...FOOT,
    ])
  })

  it('keeps the matches whose portrait has left it', async () => {
    const page = await opened([
      print('Grace Hopper'),
      print('Alan Turing', BEFORE),
    ])
    const words = wordsIn(page)
    const start = words.indexOf('Saved beyond this edition')
    expect(words.slice(start, start + 7)).toEqual([
      'Saved beyond this edition',
      'Earlier constellation matches',
      'These names are part of your saved history but are not in the current 31-legend map.',
      'Grace Hopper',
      `Current saved match · ${written(NOW)}`,
      'Alan Turing',
      `Past saved match · ${written(BEFORE)}`,
    ])
  })
})

describe('the readout, word for word', () => {
  const readout = async (
    prints: readonly VoiceprintRecord[],
  ): Promise<string[]> => {
    const page = await opened(prints)
    const box = page.querySelector('[aria-label="Your constellation status"]')
    if (box === null) throw new Error('no readout')
    return wordsIn(box).slice(2)
  }

  it('counts one match', async () => {
    expect((await readout([print('Freddie Mercury')])).slice(-2)).toEqual([
      '1',
      'saved match',
    ])
  })

  it('names the voices a range overlaps: one, two, and more in a list', async () => {
    const story = (range: string, voices: string): string =>
      `Your latest measured range, ${range}, overlaps the broad ${voices} voice types. They are discovery guides, not a diagnosis or a ranking.`

    expect(await readout([print(null, NOW, [40, 42])])).toEqual([
      'No legend match recorded',
      story('E2-F#2', 'Bass'),
      '0',
      'saved matches',
    ])
    cleanup()
    expect((await readout([print(null, NOW, [43, 47])]))[1]).toBe(
      story('G2-B2', listed(['Bass', 'Baritone'])),
    )
    cleanup()
    expect((await readout([print(null, NOW, [78, 84])]))[1]).toBe(
      story('F#5-C6', listed(['Mezzo-soprano', 'Soprano'])),
    )
  })

  it('names none where the range was not measured, or lies past them all', async () => {
    const guides =
      'The voice types below are broad discovery guides, not a diagnosis or a ranking.'
    expect((await readout([print(null, NOW, [null, 72])]))[1]).toBe(guides)
    cleanup()
    expect((await readout([print(null, NOW, [85, 90])]))[1]).toBe(guides)
  })
})

describe("a portrait's details, word for word", () => {
  /** The details of a singer matched now, or before. */
  async function details(
    prints: readonly VoiceprintRecord[],
    name: string,
  ): Promise<HTMLElement> {
    const page = await opened(prints)
    fireEvent.click(
      screen.getByRole('button', { name: `Open ${name} portrait details` }),
    )
    expect(page).toBeInTheDocument()
    return screen.findByRole('dialog', { name })
  }

  it('says whose it is, whose voice it is near and when it was revealed', async () => {
    const dialog = await details(
      [print('Freddie Mercury'), print('Elvis Presley', BEFORE)],
      'Freddie Mercury',
    )
    expect(wordsIn(dialog)).toEqual([
      '[Close portrait details]',
      'Current match',
      'Tenor',
      'Freddie Mercury',
      'Champion of the mic stand',
      'This is your latest saved Voice Mirror match.',
      'Voice neighborhood',
      'Tenor',
      'Reference range',
      'C3-C5',
      'Revealed',
      written(NOW),
      'Mercury Pitch places this legend in a broad tenor neighborhood. The voice type is a playful point of reference, not a measured range for this artist.',
      '[Browse revealed portraits]',
      'Previous',
      '2 of 2 revealed',
      'Next',
      'Make another voiceprint',
    ])
    expect(dialog.querySelector('img')?.alt).toBe(
      'Illustrated caricature of Freddie Mercury in the Mercury Pitch starfield style',
    )
    expect(
      screen.getByRole('button', { name: 'Close portrait details' }).title,
    ).toBe('Close portrait details')
  })

  it('says that a match is from before', async () => {
    const dialog = await details(
      [print(null), print('Elvis Presley', BEFORE)],
      'Elvis Presley',
    )
    expect(wordsIn(dialog).slice(1, 6)).toEqual([
      'Past match',
      'Baritone',
      'Elvis Presley',
      'The King of Rock and Roll',
      'This portrait remains revealed from an earlier saved Voice Mirror match.',
    ])
    expect(wordsIn(dialog)).toContain('1 of 1 revealed')
  })

  it.each([
    ['Johnny Cash', 'Bass', 'E2-E4', 'bass'],
    ['David Bowie', 'Baritone', 'G2-G4', 'baritone'],
    ['Prince', 'Tenor', 'C3-C5', 'tenor'],
    ['Amy Winehouse', 'Alto', 'F3-F5', 'alto'],
    ['Whitney Houston', 'Mezzo-soprano', 'A3-A5', 'mezzo-soprano'],
    ['Ariana Grande', 'Soprano', 'C4-C6', 'soprano'],
  ])('says where %s is: %s', async (name, voice, range, inLine) => {
    const words = wordsIn(await details([print(name)], name))
    expect(words[2]).toBe(voice)
    expect(words.slice(6, 10)).toEqual([
      'Voice neighborhood',
      voice,
      'Reference range',
      range,
    ])
    expect(words[12]).toBe(
      `Mercury Pitch places this legend in a broad ${inLine} neighborhood. The voice type is a playful point of reference, not a measured range for this artist.`,
    )
  })

  it('says that the Voice Mirror is opening, once its link is followed', async () => {
    await details([print('Prince')], 'Prince')
    // Stopped at the window, once the page has seen the click: the test's
    // document has nowhere to go.
    window.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })
    const link = screen.getByRole('link', { name: 'Make another voiceprint' })
    expect(within(link).queryByRole('status')).toBeNull()
    fireEvent.click(link)
    expect(wordsIn(await within(link).findByRole('status'))).toEqual([
      'Opening the Voice Mirror…',
    ])
  })
})

describe('its dates and its list of voices', () => {
  it('are written in the language the app shows', async () => {
    // No Spanish catalog is loaded here, so they alone are Spanish.
    const page = await withLocale('es', () =>
      opened([print('Freddie Mercury', NOW, [43, 47])]),
    )
    await withLocale('es', async () => {
      const words = wordsIn(page).join('\n')
      expect(words).toContain('5 ago 2026')
      expect(words).toContain('Bass y Baritone')
    })
  })
})
