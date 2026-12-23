// ============================================================
// The "Examples" group and a song with no name, word for word
// ============================================================
//
// Two names the app gives and the store keeps, in every place a phone draws
// them: each line that holds one, held whole.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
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

import { EXAMPLES_GROUP_NAME } from '@/features/karaoke-night/examples-library'
import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { Place } from './examples-group.fixture'
import { PLACES } from './examples-group.fixture'

afterEach(() => {
  cleanup()
  setKaraokeActiveGroupId(null)
})

const named = (): string[] =>
  saidIn(document.body).filter((line) => /Examples|Unknown/u.test(line))

const SAID: Record<Place, string[]> = {
  "the studio's bar": ['name: Group: Examples', 'Examples'],
  "the studio's groups": ['Examples2'],
  'the question before the group goes': ['Examples2', 'Delete "Examples"?'],
  "a song's card, with its groups open": [
    'tip: Examples',
    'Examples',
    'Examples',
    'Examples2',
  ],
  'the card of a song with no name': [
    'tip: Examples',
    'Examples',
    'tip: Unknown',
    'Unknown',
  ],
  'a playlist, with the group picked for new songs': [
    'GROUPExamples (2)',
    'tip: Examples (2)',
    'Examples2',
    'Adding to: Examples',
    'tip: Unknown',
    'Unknown',
  ],
  'a playlist added to from two lists': [
    'GROUPExamples (2)',
    'Examples (2)',
    'Unknown',
  ],
  'the sync dialog': ['Examples'],
}

describe('the group of the example songs, and a song with no name', () => {
  it.each(Object.keys(SAID) as Place[])('are named in %s', (place) => {
    PLACES[place]()
    expect(named()).toEqual(SAID[place])
  })

  it('keep the saved name in the field a group is renamed in', () => {
    PLACES["the studio's groups"]()
    fireEvent.click(screen.getByTestId('group-tab-rename-examples'))
    expect(document.querySelector('input')?.value).toBe('Examples')
  })

  it('are the name the seed looks its own group up by', () => {
    expect(EXAMPLES_GROUP_NAME).toBe('Examples')
  })
})
