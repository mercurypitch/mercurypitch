// ============================================================
// The "Examples" group and a song with no name, in the pseudo-language
// ============================================================
//
// Two names the app gives and the store keeps. Every place a phone draws
// them in is opened in English and turned with it up, and nothing on it
// stays plain but the singer's own names and what the code formats. The
// saved words stay as they are: the seed looks its group up by one, and the
// field a group is renamed in holds it. A group or a song that a singer gave
// the other's name keeps it.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/saved-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { SAVED_NAMES } = await importOriginal<{ SAVED_NAMES: object }>()
  return { SAVED_NAMES: noteAsked('i18n:saved-names', SAVED_NAMES) }
})
vi.mock('@/components/UvrPanel', async () => {
  const { PanelStandIn } = await import('./karaoke-studio.fixture')
  return { UvrPanel: PanelStandIn }
})
vi.mock('@/stores/uvr-store', async (importOriginal) => {
  const { songStore } = await import('./examples-group-stores.fixture')
  return songStore(await importOriginal())
})
vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => {
  const { playlistStore } = await import('./examples-group-stores.fixture')
  return playlistStore(await importOriginal())
})
vi.mock('@/stores/sync-store', async (importOriginal) => {
  const { syncStore } = await import('./examples-group-stores.fixture')
  return syncStore(await importOriginal())
})

import { EXAMPLES_GROUP_NAME } from '@/lib/example-session'
import { setAppLocale } from '@/lib/i18n/locale'
import { shownGroupName, shownMatchName, shownSongName, } from '@/lib/saved-names'
import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Place } from './examples-group.fixture'
import { PLACES } from './examples-group.fixture'
import { KARAOKE_ROOM } from './karaoke-room.messages'

afterEach(() => {
  cleanup()
  setKaraokeActiveGroupId(null)
})

/** The day the songs were made, as a card writes it: the code formats it. */
const made = new Date(1)
const time = made.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
/** The singer's own names, a song's id and the other device's name with them,
 *  and what the code formats. */
const NAMES = [
  'Shallow',
  'shallow',
  'Duets',
  'Friday set',
  'The other one',
  `${made.toLocaleDateString()} ${time}`,
  '20\u00a0B',
]

describe('the group of the example songs, and a song with no name', () => {
  it.each(Object.keys(PLACES) as Place[])(
    'turn with everything else in %s',
    (place) => {
      PLACES[place]()
      const [before, after, plain] = turned(document.body, NAMES)
      expect([after, plain]).toEqual([before, []])
    },
  )

  it('leave the saved name in the field a group is renamed in', () => {
    setAppLocale('en-XA')
    PLACES["the studio's groups"]()
    fireEvent.click(screen.getByTestId('group-tab-rename-examples'))
    expect(document.querySelector('input')?.value).toBe(EXAMPLES_GROUP_NAME)
  })

  it('were both asked for by these', () => {
    const left = neverAsked('i18n:saved-names')
    expect([left.includes('examples'), left.includes('unknown')]).toEqual([
      false,
      false,
    ])
  })
})

describe("a name that is another thing's", () => {
  it('stays as it was given', () => {
    setAppLocale('en-XA')
    expect(shownGroupName('Unknown')).toBe('Unknown')
    expect(shownGroupName('examples')).toBe('examples')
    expect(shownSongName('Examples')).toBe('Examples')
    expect(shownSongName('Chromatic Scale')).toBe('Chromatic Scale')
  })

  it('is told by what singing found: a song, or a melody', () => {
    setAppLocale('en-XA')
    const plain = (name: string, source?: 'melody' | 'stem'): boolean =>
      holdsPlain(shownMatchName({ name, source }))
    expect([plain('Unknown', 'stem'), plain('Unknown', 'melody')]).toEqual([
      false,
      true,
    ])
    expect([plain('D Dorian', 'stem'), plain('D Dorian', 'melody')]).toEqual([
      true,
      false,
    ])
  })
})

describe('the word over the list of example songs', () => {
  it("is the group's, in English, as each names the same songs", () => {
    setAppLocale('en')
    expect(shownGroupName(EXAMPLES_GROUP_NAME)).toBe(EXAMPLES_GROUP_NAME)
    expect(KARAOKE_ROOM.examples).toBe(EXAMPLES_GROUP_NAME)
  })
})
