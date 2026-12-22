// ============================================================
// The studio's playlists in the pseudo-language
// ============================================================
//
// The karaoke playlists over the studio's songs, and the one that is open to
// edit, in every state they have words for: each is opened in English and
// then turned to the pseudo-language. Each word comes through the language
// layer (karaoke-playlists.messages.ts), so what still reads the same is the
// singer's own: the names of songs, of groups, of playlists and of whoever
// sings.
//
// The walk is held to every message of the module.

import { cleanup, screen, waitFor } from '@solidjs/testing-library'
import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/components/karaoke-playlists.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const lists = await importOriginal<{ KARAOKE_PLAYLISTS: object }>()
  const id = 'i18n:karaoke-playlists'
  return { KARAOKE_PLAYLISTS: noteAsked(id, lists.KARAOKE_PLAYLISTS) }
})

const store = vi.hoisted(() => ({
  playlists: [] as KaraokePlaylistRecord[],
  groups: [] as unknown[],
  songs: [] as unknown[],
  created: [] as string[],
  /** How far the playlist that is sung has come. */
  reached: 0,
}))
vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getPlaylistsReactive: () => store.playlists,
  createPlaylist: async (name: string) => {
    store.created.push(name)
    return Promise.resolve({ id: 'friday', name })
  },
  // A playlist that has come to a song the device no longer has.
  isPlaylistActive: () => true,
  phase: () => 'ready',
  currentIndex: () => store.reached,
  currentSong: () => ({ sessionId: 'gone' }),
  advance: () => undefined,
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => store.groups,
  getAllUvrSessionsReactive: () => store.songs,
  addSessionToGroup: async () => Promise.reject(new Error('the disk is full')),
}))
const notices = vi.hoisted(() => ({ said: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: (said: string) => {
    notices.said.push(said)
  },
}))

import { useKaraokePlaylistRunner } from '@/features/stem-mixer/karaoke-playlist-runner'
import { setAppLocale } from '@/lib/i18n/locale'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { editor, gallery, GROUPS, ITEMS, playlist, pressTip, SONGS, } from './karaoke-playlists.fixture'

interface State {
  /** The cards of every playlist, or the one that is open. */
  draw: () => HTMLElement
  /** None at all, or one with these songs in it. */
  playlists?: KaraokePlaylistRecord[]
  /** A device with no songs and no groups. */
  bare?: boolean
  /** What is pressed, by its tip, once it is there. */
  press?: string
  /** What is there once that has landed. */
  settled?: string
}

const PICK = 'Select this group, then click songs below to add them into it'

/** Every state the playlists have words for. */
const STATES: Readonly<Record<string, State>> = {
  'the playlists': { draw: gallery },
  'a playlist of one song': {
    draw: gallery,
    playlists: [playlist(ITEMS.slice(0, 1))],
  },
  'no playlists': { draw: gallery, playlists: [] },
  'a new playlist, to be named': {
    draw: gallery,
    press: 'Create another playlist',
    settled: '[title="Save"]',
  },
  'the question before one is deleted': {
    draw: gallery,
    press: 'Delete playlist',
  },
  'a playlist open to edit': { draw: editor },
  'a playlist with a group picked': { draw: editor, press: PICK },
  'a playlist drawn close': {
    draw: editor,
    press: 'Compact list (hide reorder)',
  },
  'a playlist added to from two lists': {
    draw: editor,
    press: 'Switch to dropdown view',
  },
  'a playlist with nothing in it, and nothing to add': {
    draw: editor,
    playlists: [playlist([])],
    bare: true,
  },
  'a playlist whose group is gone': {
    draw: editor,
    playlists: [playlist(ITEMS.slice(1))],
    bare: true,
  },
}

/** The playlists, in English and in that state. */
async function open(state: State): Promise<void> {
  localStorage.clear()
  store.playlists = state.playlists ?? [playlist()]
  store.groups = state.bare === true ? [] : GROUPS
  store.songs = state.bare === true ? [] : SONGS
  const drawn = state.draw()
  if (state.press !== undefined) pressTip(drawn, state.press)
  const { settled } = state
  if (settled !== undefined) {
    await waitFor(() => expect(drawn.querySelector(settled)).not.toBeNull())
  }
}

/** What stays as it is: the names of the singer's. */
const NAMES = ['Friday set', 'Mia', 'Valerie', 'Shallow', 'Islands', 'Duets']
const plain = (): string[] => plainIn(document.body, NAMES)

/** The two notices, and the name a new playlist starts with. */
async function everythingSaid(): Promise<string[]> {
  notices.said = []
  store.created = []
  // The tips are in the language of the app, so the group is found by its own
  // name, as the song is.
  await open(STATES['a playlist open to edit'])
  screen.getByText('Duets (2)', { exact: false }).click()
  pressTip(document.body, 'Valerie')
  await waitFor(() => expect(notices.said).toHaveLength(1))
  cleanup()
  // The next song of a playlist that is sung, and it is gone.
  store.reached += 1
  const stop = createRoot((dispose) => {
    useKaraokePlaylistRunner(vi.fn())
    return dispose
  })
  await waitFor(() => expect(notices.said).toHaveLength(2))
  stop()
  await open(STATES['no playlists'])
  document.querySelector<HTMLElement>('.primary-btn')?.click()
  cleanup()
  return [...notices.said, ...store.created]
}

afterEach(cleanup)

describe('the playlists in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, state) => {
      await open(state)
      // The sweep reads the same screen in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(3)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('says what is said once in the language of the app', async () => {
    const english = await everythingSaid()
    expect(english.map((said) => holdsPlain(said))).toEqual([true, true, true])
    setAppLocale('en-XA')
    const said = await everythingSaid()
    expect(said.map((line) => holdsPlain(line))).toEqual([false, false, false])
  })

  it('has come to every message', async () => {
    forgetAsked()
    for (const state of Object.values(STATES)) {
      await open(state)
      cleanup()
    }
    await everythingSaid()
    expect(neverAsked('i18n:karaoke-playlists')).toEqual([])
  })
})
