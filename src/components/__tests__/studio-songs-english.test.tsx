// ============================================================
// The studio's songs in English, word for word, as the app draws them
// ============================================================
//
// "Manage songs" lists the songs on the device: the list's heading and the
// ways to close it, to search it and to empty it, the question before every
// song is deleted, what is said once they are, the guide's name, and under
// the list the songs only the singer's other devices hold. Two lines name the
// device in hand, so they are read on a phone, an iPad and an Android tablet.
// The web's own words beside the app's are held in UvrPanel.test.tsx and
// UvrLibraryElsewhere.native.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { SongManifest } from '@/db/entities'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/stores/sync-store', () => ({ syncCodeToJoin: () => null }))
vi.mock('@/stores/sync-ui-store', () => ({
  openSyncModal: vi.fn(),
  syncModalOpen: () => false,
}))
const library = vi.hoisted(() => ({
  songs: [] as unknown[],
  elsewhere: [] as SongManifest[],
}))
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getAllUvrSessions: () => library.songs,
  getAllUvrSessionsReactive: () => library.songs,
  deleteAllUvrSessions: () => undefined,
}))
vi.mock('@/db/services/song-manifest-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  syncLibraryList: async () => Promise.resolve(library.elsewhere),
}))

import { UvrLibraryElsewhere } from '@/components/UvrLibraryElsewhere'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { ELSEWHERE, openPanel, song, stubPanelBrowser, } from './studio-songs.fixture'

const DEVICES = [
  ['a phone', () => () => undefined, 'this phone'],
  ['an iPad', actAsIpad, 'this iPad'],
  ['an Android tablet', actAsAndroidTablet, 'this tablet'],
] as const

beforeAll(stubPanelBrowser)
beforeEach(() => {
  localStorage.clear()
  library.songs = [song('a', 'Harbour.mp3'), song('b', 'Boats.mp3')]
  library.elsewhere = []
})
afterEach(cleanup)

const query = (root: ParentNode, selector: string): Element => {
  const found = root.querySelector(selector)
  if (found === null) throw new Error(`the panel draws no ${selector}`)
  return found
}
/** What the row over the songs says: the list's name, and its bin. */
const heading = (panel: ParentNode): string[] => {
  const toggle = query(panel, '.uvr-collapse-toggle')
  return saidIn(toggle.parentElement ?? toggle)
}

describe('the songs on the device', () => {
  it('stand under their name, which closes the list, and by the way to empty it', () => {
    const { panel } = openPanel()
    expect(heading(panel)).toEqual([
      'tip: Collapse',
      'Your songs',
      'tip: Delete all songs',
    ])
    fireEvent.click(query(panel, '.uvr-collapse-toggle'))
    expect(heading(panel)[0]).toBe('tip: Expand')
  })

  it('say when there is none', () => {
    library.songs = []
    const { panel } = openPanel()
    const empty = [...panel.querySelectorAll('.empty-state')].at(-1)
    expect(empty === undefined ? [] : saidIn(empty)).toEqual(['No songs yet'])
  })

  it('are found by name, and counted', () => {
    const { panel } = openPanel()
    const search = query(panel, '.uvr-session-search')
    expect(saidIn(search)).toEqual(['hint: Search songs by name…'])
    const said = (name: string): string[] => {
      fireEvent.input(query(search, 'input'), { target: { value: name } })
      return saidIn(search).slice(1)
    }
    expect(said('harbour')).toEqual(['1 found', 'tip: Clear search'])
    expect(said('mp3')).toEqual(['2 found', 'tip: Clear search'])
    expect(said('nobody')).toEqual(['0 found', 'tip: Clear search'])
  })
})

describe('deleting every song', () => {
  it.each(DEVICES)('is asked about first, on %s', (_device, act, here) => {
    const restore = act()
    try {
      const { panel } = openPanel()
      fireEvent.click(screen.getByTitle('Delete all songs'))
      expect(saidIn(query(panel, '.delete-all-dialog'))).toEqual([
        'Delete all songs?',
        `Everything you imported leaves ${here}. The example songs stay in the Karaoke room. This cannot be undone.`,
        'Cancel',
        ' Delete all',
      ])
    } finally {
      restore()
    }
  })

  it('says when it is done', () => {
    const { panel } = openPanel()
    fireEvent.click(screen.getByTitle('Delete all songs'))
    fireEvent.click(query(panel, '.delete-all-confirm'))
    expect(saidIn(query(panel, '.history-toast'))).toEqual([
      'All songs deleted',
    ])
  })
})

describe('the guide', () => {
  it('is named as what opens it', () => {
    const { panel, controls } = openPanel()
    controls.openGuide()
    expect(query(panel, '.guide-header h3').textContent).toBe('Guide')
  })
})

describe('the songs on the other devices', () => {
  const listed = async (songs: SongManifest[]): Promise<string[]> => {
    library.elsewhere = songs
    const { container } = render(() => <UvrLibraryElsewhere />)
    await waitFor(() =>
      expect(container.querySelectorAll('li')).toHaveLength(songs.length),
    )
    const lines = saidIn(container)
    cleanup()
    return lines
  }

  it('are counted, one as one, and say what kind of copy each is', async () => {
    expect((await listed(ELSEWHERE.slice(0, 1)))[0]).toBe(
      '1 song on your other devices',
    )
    expect(await listed(ELSEWHERE)).toEqual([
      '3 songs on your other devices',
      'Their audio is not on this phone, so they play only where they were separated.',
      'tip: Harbour Lights',
      'Harbour Lights',
      '3:05',
      'lyrics',
      'tip: Paper Boats',
      'Paper Boats',
      'synced copy, standard quality',
      'tip: Slow Tide',
      'Slow Tide',
      'synced copy, high quality',
    ])
  })

  it.each(DEVICES)('say where they play, on %s', async (_device, act, here) => {
    const restore = act()
    try {
      expect((await listed(ELSEWHERE))[1]).toBe(
        `Their audio is not on ${here}, so they play only where they were separated.`,
      )
    } finally {
      restore()
    }
  })
})
