// ============================================================
// Voice Constellation in the pseudo-language
// ============================================================
//
// The map in each of its states and a portrait's details, opened in English
// and then turned to the pseudo-language: every word comes through the
// language layer (voice-constellation.messages.ts, with the voice types of
// src/lib/voice-names.messages.ts and the epithets), so what still reads
// the same is a singer's name or a date the machine writes. The walk is
// held to every message of the two modules it draws.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ listVoiceprints: vi.fn() }))

vi.mock('@/db/services/user-service', () => ({ authVersion: () => 0 }))
vi.mock('@/db/services/voiceprint-service', () => ({
  listVoiceprints: mocks.listVoiceprints,
}))
vi.mock('./voice-constellation.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CONSTELLATION } = await importOriginal<{ CONSTELLATION: object }>()
  return { CONSTELLATION: noteAsked('i18n:constellation', CONSTELLATION) }
})
vi.mock('@/lib/voice-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { VOICE_NAMES } = await importOriginal<{ VOICE_NAMES: object }>()
  return { VOICE_NAMES: noteAsked('i18n:voice-names', VOICE_NAMES) }
})

import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { VOICE_LEGENDS } from '@/lib/mirror/legend-catalog'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { useVoiceConstellation } from './useVoiceConstellation'
import { VoiceConstellationPage } from './VoiceConstellationMap'

const NOW = '2026-08-05T10:00:00.000Z'
const BEFORE = '2026-07-01T10:00:00.000Z'

/** What stays as it is: the singers, and the days they were matched. */
const NAMES = [
  ...VOICE_LEGENDS.map(({ name }) => name),
  'Grace Hopper',
  'Alan Turing',
  ...[NOW, BEFORE].map((iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
  ),
]

const print = (twin: string, takenAt = NOW): VoiceprintRecord => ({
  id: `${twin}-${takenAt}`,
  twin,
  takenAt,
  source: 'mirror',
  summary: {
    lowMidi: 43,
    highMidi: 72,
    semitones: 29,
    accuracy: 82,
    steadiness: 76,
  },
})

/** The map with its links, as the web's page has them. */
function Page(): JSX.Element {
  const state = useVoiceConstellation()
  return <VoiceConstellationPage state={state} voiceprintHref="/mirror" />
}

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  mocks.listVoiceprints.mockReset()
})

/** The map once its history has been read, or has failed to be. */
async function opened(prints: VoiceprintRecord[] | Error): Promise<void> {
  cleanup()
  if (prints instanceof Error) mocks.listVoiceprints.mockRejectedValue(prints)
  else mocks.listVoiceprints.mockResolvedValue(prints)
  const { container } = render(() => <Page />)
  await waitFor(() =>
    expect(container.querySelector('[data-legend-state="loading"]')).toBeNull(),
  )
}

/** The details of a singer among the matches. */
async function details(
  prints: VoiceprintRecord[],
  name: string,
): Promise<HTMLElement> {
  await opened(prints)
  fireEvent.click(
    screen.getByRole('button', { name: `Open ${name} portrait details` }),
  )
  return screen.findByRole('dialog', { name })
}

const MATCHES = [print('Freddie Mercury'), print('Elvis Presley', BEFORE)]

/** Everything the map can show, each as a singer comes to it. */
const STATES: Readonly<Record<string, () => Promise<unknown>>> = {
  'the map with a match now and one before': () => opened(MATCHES),
  'a map with no match yet': () => opened([]),
  'a map whose history is being read': async () => {
    cleanup()
    mocks.listVoiceprints.mockReturnValue(new Promise(() => undefined))
    render(() => <Page />)
  },
  'a map whose history could not be read': () => opened(new Error('offline')),
  'matches whose portrait has left the map': () =>
    opened([print('Grace Hopper'), print('Alan Turing', BEFORE)]),
  'the details of the match now': () => details(MATCHES, 'Freddie Mercury'),
  'the details of one before': () => details(MATCHES, 'Elvis Presley'),
  'the way to another voiceprint, while it opens': async () => {
    const dialog = await details(MATCHES, 'Freddie Mercury')
    // Stopped at the window, once the page has seen the click: the test's
    // document has nowhere to go.
    window.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })
    fireEvent.click(within(dialog).getByRole('link'))
    await within(dialog).findByText('Opening the Voice Mirror…')
  },
}

/** Lines drawn around a date, a range or a count, each read whole. */
const DRAWN_AROUND = 'p, div[aria-label] > span'

const plain = (): string[] =>
  plainEnglishAcross(document.body, DRAWN_AROUND, { names: NAMES })

describe('Voice Constellation in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, show) => {
      await show()
      // The sweep reads the same page in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(50)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('draws every message, and every voice type in each of its forms', async () => {
    forgetAsked()
    for (const show of Object.values(STATES)) await show()
    // One singer of each type, for the name each has inside a sentence.
    for (const name of [
      'Johnny Cash',
      'David Bowie',
      'Prince',
      'Amy Winehouse',
      'Whitney Houston',
      'Ariana Grande',
    ]) {
      await details([print(name)], name)
    }
    // Every type has a range today, so none is called a broad guide alone.
    expect(neverAsked('i18n:constellation')).toEqual(['broadGuide'])
    expect(neverAsked('i18n:voice-names')).toEqual([])
  })
})
