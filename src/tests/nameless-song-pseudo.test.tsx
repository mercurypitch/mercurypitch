// ============================================================
// A song saved without a name, in the pseudo-language
// ============================================================
//
// A song that came from another device with no name of its own is saved as
// "Unknown", and a match of lyrics says the same of a title or an artist its
// site did not give. Every place the app draws one that no other walk opens
// is opened here in English, where it reads as it is saved, and turned with
// it up: nothing on it stays plain. The card, the playlists and the groups
// are walked in features/karaoke-room/examples-group-pseudo.test.tsx.
//
// What is saved never turns: the mixer looks the lyrics up by it, and so is
// handed the name as the device keeps it.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

/** The stage's song list has its button on a wide screen, the plus on a phone. */
const screenIs = vi.hoisted(() => ({ narrow: false }))
const SONG = vi.hoisted(() => ({
  sessionId: 'nameless',
  status: 'completed',
  progress: 100,
  createdAt: 1,
  fileHash: 'hash-nameless',
  originalFile: { name: 'Unknown', size: 1, mimeType: 'audio/mpeg' },
  outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
  stemMeta: { vocal: { duration: 201 } },
}))

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => screenIs.narrow,
}))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAllUvrSessionsReactive: () => [SONG],
  getUvrSession: (id: string) => (id === SONG.sessionId ? SONG : undefined),
}))
vi.mock('@/stores/sync-store', async (importOriginal) => {
  const { syncStore } =
    await import('@/features/karaoke-room/examples-group-stores.fixture')
  return syncStore(await importOriginal())
})
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  canRunLiveMerc: (): boolean => false,
}))

import { searchLyrics } from '@/components/__tests__/add-lyrics.fixture'
import { hosting, renderStage, SONG as STAGE_SONG, stubStageBrowser, } from '@/components/__tests__/karaoke-stage.fixture'
import { SyncDevicesModal } from '@/components/sync/SyncDevicesModal'
import { Tonight } from '@/components/tonight/Tonight'
import { StationSheet } from '@/features/ear-lab/merc/StationSheet'
import { openSongs } from '@/features/karaoke-room/karaoke-room.fixture'
import { roomLibrary } from '@/features/karaoke-room/karaoke-room-library'
import { setAppLocale } from '@/lib/i18n/locale'
import { stopPlaylist } from '@/stores/karaoke-playlist-store'
import { turned } from './helpers/language-turned'
import { saidIn } from './helpers/said-in'

const SAVED = 'Unknown'

/** An upright phone's stage, with the sheet of its plus, which is the page's. */
function openThePlus(): void {
  screenIs.narrow = true
  renderStage({ hosted: undefined, onPickSession: vi.fn() })
  render(() => <Tonight stageUp={() => true} />)
  fireEvent.click(screen.getByTestId('stage-plus'))
}

/** Each place, the lines in it that say the name, and what else is a name. */
const PLACES: Readonly<
  Record<
    string,
    { open: () => Element; said: string[]; names?: readonly string[] }
  >
> = {
  "the Karaoke room's songs": {
    open: () => openSongs(roomLibrary()),
    said: [SAVED, 'name: More for Unknown'],
  },
  'the line over the stage': {
    open: () =>
      renderStage({
        songTitle: SAVED,
        hosted: hosting({ byline: () => null }),
        parsedLyrics: () => new Map(),
      }),
    said: ['name: Unknown. Open the songs', SAVED],
  },
  "the stage's own list of songs": {
    open: () => {
      renderStage({ hosted: undefined, onPickSession: vi.fn() })
      fireEvent.click(screen.getByLabelText('Open the song list'))
      // The words around the row are the website's, still in the code.
      return screen.getByRole('button', { name: SAVED })
    },
    said: [SAVED],
  },
  'the songs the plus adds': {
    open: () => {
      openThePlus()
      return screen.getByRole('button', { name: SAVED })
    },
    said: [SAVED],
  },
  'the song that comes next': {
    open: () => {
      openThePlus()
      fireEvent.click(screen.getByRole('button', { name: SAVED }))
      fireEvent.click(screen.getByRole('button', { name: 'Add to the list' }))
      fireEvent.click(screen.getByRole('button', { name: /^1\s*Unknown/ }))
      return screen.getByTestId('tonight-sheet')
    },
    // The library, what comes next, and its own page. The song on stage has a
    // name.
    said: [SAVED, SAVED, `name: ${SAVED}`, SAVED],
    names: [STAGE_SONG],
  },
  'the lyrics to choose from': {
    open: () => searchLyrics([{ id: 1, artist: SAVED, title: SAVED }]),
    said: [SAVED, SAVED],
  },
  "the Field Book's songs": {
    open: () => {
      render(() => (
        <StationSheet
          faculty="wild"
          lit={null}
          onStart={() => undefined}
          onOpenFieldBook={() => undefined}
          onClose={() => undefined}
        />
      ))
      return screen.getByTestId('merc-station-sheet')
    },
    said: [SAVED],
  },
  'the sync dialog': {
    open: () => {
      render(() => <SyncDevicesModal onClose={() => undefined} />)
      return screen.getByTestId('sync-modal')
    },
    said: ['name: Send Unknown', 'tip: Unknown', SAVED],
    names: ['The other one'],
  },
}

beforeAll(stubStageBrowser)
afterEach(() => {
  cleanup()
  stopPlaylist()
  localStorage.clear()
  screenIs.narrow = false
})

describe('a song saved without a name', () => {
  it.each(Object.entries(PLACES))(
    'is called so in the language of the app in %s',
    (_, { open, said, names }) => {
      const root = open()
      expect(saidIn(root).filter((line) => line.includes(SAVED))).toEqual(said)
      const [before, after, plain] = turned(root, names)
      expect([after, plain]).toEqual([before, []])
    },
  )

  it('keeps its saved name for the mixer', () => {
    setAppLocale('en-XA')
    const [song] = roomLibrary()
    expect(song.savedTitle).toBe(SAVED)
    expect(song.title).not.toBe(SAVED)
  })
})
