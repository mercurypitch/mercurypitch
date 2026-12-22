// ============================================================
// The songs a player imported in the Piano room, in its list
// ============================================================
//
// The room keeps them in a store of its own (piano-library-service.ts), and
// its list read only the songs it shares with the other rooms: a song played
// once, as it was imported, and could not be found again. The phone's stage
// and the wider page each draw the list, so each is asked.
//
// The song picker and the list are the app's own; the store is a double, and
// so are the canvas and the control bar, which say nothing here.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fallingNotesAt, performanceIn, } from '@/components/mobile/piano-mobile-stage.fixture'
import { pitched, songOf } from '@/lib/use-midi-song-picker.fixture'
import { notifications, setNotifications } from '@/stores/notifications-store'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { pageControllerAt, pianoPageAt } from './piano-page.fixture'
import { PianoPage } from './PianoPage'

const viewport = vi.hoisted(() => ({ narrow: false }))
/** The room's own store: the songs in it, and whether it can delete one. */
const store = vi.hoisted(() => ({
  songs: [] as unknown[],
  remove: async (_id: string): Promise<boolean> => Promise.resolve(true),
}))

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => viewport.narrow,
}))
vi.mock('@/components/FallingNotesCanvas', () => ({
  FallingNotesCanvas: () => null,
}))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: () => null,
}))
vi.mock('@/features/piano-project/import-piano-project-for-legacy', () => ({
  listPianoProjectsForLegacy: async () => Promise.resolve(store.songs),
  deletePianoProjectForLegacy: async (id: string) => store.remove(id),
}))

const CANON: SavedMidiSong = {
  ...songOf('Canon', [pitched('lead', 'Lead', 8)]),
  persistenceAuthority: 'piano-project',
}

/** The page with its list of songs open. Hands back what loads a song. */
async function listOpenOn(kind: 'a phone' | 'a wider screen') {
  viewport.narrow = kind === 'a phone'
  const loadSong = vi.fn()
  render(() => (
    <PianoPage
      {...pianoPageAt({
        fallingNotes: {
          ...pageControllerAt({ loadSong }),
          ...(viewport.narrow ? fallingNotesAt({ loadSong }) : {}),
        },
        performance: performanceIn(),
      })}
    />
  ))
  fireEvent.click(
    viewport.narrow
      ? screen.getByRole('button', { name: 'Choose a song' })
      : screen.getByTitle('Choose a song or melody'),
  )
  await vi.dynamicImportSettled()
  loadSong.mockClear()
  return loadSong
}

/** The button of the list's row that says `name`. */
const songNamed = (name: string): HTMLElement | null =>
  screen.queryByRole('button', { name: new RegExp(`^${name}`, 'u') })

const removeButton = (): HTMLElement =>
  screen.getByTitle('Remove imported song')

afterEach(() => {
  cleanup()
  setNotifications([])
  store.songs = []
  store.remove = async () => Promise.resolve(true)
})

describe.each(['a phone', 'a wider screen'] as const)(
  "the Piano room's list on %s",
  (kind) => {
    it('has a song imported on another day, and plays it', async () => {
      store.songs = [CANON]
      const loadSong = await listOpenOn(kind)

      const row = songNamed('Canon')
      expect(row?.textContent).toBe('Canon1 track · 8 notes · 96 BPM')
      row?.click()

      expect(loadSong.mock.calls.map(([, name]) => name)).toEqual(['Canon'])
    })

    it('says so where a song could not be removed, and keeps it', async () => {
      store.songs = [CANON]
      store.remove = async () => Promise.reject(new Error('No disk.'))
      await listOpenOn(kind)

      removeButton().click()
      await vi.dynamicImportSettled()

      await vi.waitFor(() => {
        expect(notifications().map((notice) => notice.message)).toEqual([
          'Canon could not be removed. Try again.',
        ])
      })
      expect(songNamed('Canon')?.textContent).toContain('8 notes')
    })

    it('loses a song that is removed, without a word', async () => {
      store.songs = [CANON]
      const removed: string[] = []
      store.remove = async (id) => {
        removed.push(id)
        store.songs = []
        return Promise.resolve(true)
      }
      await listOpenOn(kind)

      removeButton().click()
      await vi.dynamicImportSettled()

      await vi.waitFor(() => {
        expect(removed).toEqual(['Canon'])
      })
      expect(songNamed('Canon')).toBeNull()
      expect(notifications()).toEqual([])
    })
  },
)
