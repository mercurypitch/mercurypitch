// ============================================================
// The karaoke studio in the pseudo-language
// ============================================================
//
// "Manage songs", whole: the studio's bar and its two sheets with the real
// panel between them, so the playlists, the songs' cards and the songs of the
// other devices are on the screen as well. Every state is opened in English
// and then turned to the pseudo-language: each word comes through the
// language layer, so what still reads the same is the singer's own (the names
// of songs and of groups), the times, the date and a size's unit. The words of
// a card and of a playlist have walks of their own (song-card-pseudo.test.tsx
// and karaoke-playlists-pseudo.test.tsx in src/components/__tests__), and the
// guide's words are the guide's.
//
// The walk is held to every message of karaoke-studio.messages.ts.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { SongManifest } from '@/db/entities'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/components/karaoke-studio.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_STUDIO } = await importOriginal<{ KARAOKE_STUDIO: object }>()
  return { KARAOKE_STUDIO: noteAsked('i18n:karaoke-studio', KARAOKE_STUDIO) }
})
vi.mock('@/stores/sync-store', () => ({ syncCodeToJoin: () => null }))
vi.mock('@/stores/sync-ui-store', () => ({
  openSyncModal: vi.fn(),
  syncModalOpen: () => false,
}))
const library = vi.hoisted(() => ({
  songs: [] as unknown[],
  elsewhere: [] as SongManifest[],
  groups: [
    { id: 'duets', name: 'Duets', sessionIds: ['a', 'b'] },
    { id: 'empty', name: 'Solo', sessionIds: [] as string[] },
  ],
  /** What becomes of a group's deletion: refused, or not over yet. */
  deleting: 'refused' as 'refused' | 'going',
}))
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getAllUvrSessions: () => library.songs,
  getAllUvrSessionsReactive: () => library.songs,
  deleteAllUvrSessions: () => undefined,
  getGroupsReactive: () => library.groups,
  deleteGroupWithSessions: async () =>
    library.deleting === 'going'
      ? new Promise(() => undefined)
      : Promise.reject(new Error('the disk is full')),
}))
vi.mock('@/db/services/song-manifest-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  syncLibraryList: async () => Promise.resolve(library.elsewhere),
}))
vi.mock('./karaoke-room-library', () => ({
  keepExamples: async () => Promise.resolve(),
  roomLibrary: () => [],
}))

import { ELSEWHERE, song, stubPanelBrowser, } from '@/components/__tests__/studio-songs.fixture'
import { setAppLocale } from '@/lib/i18n/locale'
import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { KaraokeStudio } from './KaraokeStudio'

const SONGS = [song('a', 'Harbour.mp3'), song('b', 'Boats.mp3')]

/** The songs of the other devices, the first with the size of its stems. */
const [SIZED, ...UNSIZED] = ELSEWHERE
const stemsJson = JSON.stringify({ vocal: { bytes: 8_800_000 } })
const ELSEWHERE_SIZED = [{ ...SIZED, stemsJson }, ...UNSIZED]

interface State {
  songs?: unknown[]
  /** Songs that only the account's other devices hold. */
  elsewhere?: boolean
  /** The group the songs are narrowed to. */
  group?: string
  press?: () => void
}

const press = (element: Element | null, what: string): void => {
  if (element === null) throw new Error(`the studio draws no ${what}`)
  fireEvent.click(element)
}
const pressOn = (selector: string): void =>
  press(document.querySelector(selector), selector)
const pressId = (id: string): void => pressOn(`[data-testid="${id}"]`)

/** The question before a group goes, asked from its bin in the list. */
const askAbout = (group: string): void => {
  pressId('karaoke-studio-group')
  pressId(`group-tab-delete-${group}`)
}
/** Two songs named alike and one name that has none, typed in the search. */
const search = (typed: string): void => {
  const field = document.querySelector('.uvr-session-search input')
  if (field === null) throw new Error('the studio draws no search')
  fireEvent.input(field, { target: { value: typed } })
}

/** Every state the studio has words for. */
const STATES: Readonly<Record<string, State>> = {
  'the songs': {},
  'the songs of one group': { group: 'duets' },
  'the songs of a group that has none': { group: 'empty' },
  'the songs of a group that is gone': { group: 'deleted-elsewhere' },
  'the songs that a name finds': { press: () => search('mp3') },
  'the list closed': { press: () => pressOn('.uvr-collapse-toggle') },
  'a device with no songs': { songs: [] },
  'the songs of the other devices': { elsewhere: true },
  'the question before every song goes': {
    press: () => pressOn('.section-action-btn-danger'),
  },
  'the songs once they are gone': {
    press: () => {
      pressOn('.section-action-btn-danger')
      pressOn('.delete-all-confirm')
    },
  },
  'the options': { press: () => pressId('karaoke-studio-options-button') },
  'the groups, one of them held': {
    press: () => {
      pressId('karaoke-studio-group')
      fireEvent.contextMenu(screen.getByTestId('group-tab-duets'))
    },
  },
  'the groups, a new one to name': {
    press: () => {
      pressId('karaoke-studio-group')
      pressId('group-tab-add')
    },
  },
  'the question before a group goes': { press: () => askAbout('duets') },
  'the question before an empty group goes': {
    press: () => askAbout('empty'),
  },
  'a group on its way out': {
    press: () => {
      library.deleting = 'going'
      askAbout('duets')
      pressId('confirm-delete')
    },
  },
}

/** The studio, in English and in that state. */
async function open(state: State): Promise<void> {
  // A list closed in one state would stay closed in the next.
  localStorage.clear()
  library.songs = state.songs ?? SONGS
  library.elsewhere = state.elsewhere === true ? ELSEWHERE_SIZED : []
  library.deleting = 'refused'
  setKaraokeActiveGroupId(state.group ?? null)
  render(() => <KaraokeStudio onDone={vi.fn()} />)
  if (state.elsewhere === true) {
    await waitFor(() =>
      expect(document.querySelectorAll('.uvr-elsewhere li')).toHaveLength(3),
    )
  }
  state.press?.()
}

/** What stays as it is: names of the singer's, and what the code formats. */
const made = new Date(Date.UTC(2026, 10, 3, 9, 30))
const time = made.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const DATA = [
  'Harbour.mp3',
  'Boats.mp3',
  'Duets',
  'Solo',
  ...ELSEWHERE.map((manifest) => manifest.title),
  `${made.toLocaleDateString()} ${time}`,
  '0\u00a0B',
  '1\u00a0KB',
  // With the pseudo-language's mark for the decimal.
  '8٫4\u00a0MB',
]
const plain = (): string[] => plainIn(document.body, DATA)

/** What the studio says of a group that would not go, and of half a song. */
async function everyNotice(): Promise<string[]> {
  setNotifications([])
  await open({ press: () => askAbout('duets') })
  pressId('confirm-delete')
  await waitFor(() => expect(notifications()).toHaveLength(1))
  cleanup()
  await open({})
  pressOn('.session-result-btn-room')
  await waitFor(() => expect(notifications()).toHaveLength(2))
  cleanup()
  return notifications().map((note) => note.message)
}

beforeAll(stubPanelBrowser)
afterEach(cleanup)

describe('the studio in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, state) => {
      await open(state)
      // The sweep reads the same screen in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(10)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('names the guide as the row that opens it', async () => {
    await open(STATES['the options'])
    const guide = screen.getByText('Guide')
    setAppLocale('en-XA')
    const named = guide.textContent
    fireEvent.click(guide)
    const heading = document.querySelector('.guide-header h3')?.textContent
    expect(heading).toBe(named)
    expect(holdsPlain(heading ?? 'nothing')).toBe(false)
  })

  it('says what became of a tap in the language of the app', async () => {
    const english = await everyNotice()
    expect(english.map((said) => holdsPlain(said))).toEqual([true, true])
    setAppLocale('en-XA')
    const said = await everyNotice()
    expect(said.map((line) => holdsPlain(line))).toEqual([false, false])
  })

  it('has come to every message, on each device', async () => {
    forgetAsked()
    const phone = (): (() => void) => () => undefined
    for (const act of [phone, actAsIpad, actAsAndroidTablet]) {
      const restore = act()
      for (const state of Object.values(STATES)) {
        await open(state)
        cleanup()
      }
      restore()
    }
    await everyNotice()
    expect(neverAsked('i18n:karaoke-studio')).toEqual([])
  })
})
