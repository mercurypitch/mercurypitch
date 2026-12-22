// ============================================================
// The studio's playlists in English, word for word, as the app draws them
// ============================================================
//
// The karaoke playlists over the studio's songs, and the one that is open to
// edit, every word held to its whole English where it stands: the cards with
// their counts at one song and at more, the way to a new playlist and the
// name it starts with, the question before one is deleted, the rows of the
// list and the two ways to add to it, and what is said when a song or a group
// cannot be had. The web's own words beside the app's are held in
// KaraokePlaylistGallery.test.tsx and KaraokePlaylistEditor.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, screen, waitFor } from '@solidjs/testing-library'
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

const store = vi.hoisted(() => ({
  playlists: [] as KaraokePlaylistRecord[],
  groups: [] as unknown[],
  songs: [] as unknown[],
  created: [] as string[],
}))
vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getPlaylistsReactive: () => store.playlists,
  createPlaylist: async (name: string) => {
    store.created.push(name)
    return Promise.resolve({ ...store.playlists[0], name })
  },
  // A playlist that has come to a song the device no longer has.
  isPlaylistActive: () => true,
  phase: () => 'ready',
  currentIndex: () => 0,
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
import { saidIn } from '@/tests/helpers/said-in'
import { editor, gallery, GROUPS, ITEMS, playlist, pressTip, SONGS, } from './karaoke-playlists.fixture'

beforeEach(() => {
  localStorage.clear()
  store.playlists = [playlist()]
  store.groups = GROUPS
  store.songs = SONGS
  store.created = []
  notices.said = []
})
afterEach(cleanup)

describe('the playlists over the songs', () => {
  it('names each, counts its songs, and says what a tap does', () => {
    expect(saidIn(gallery())).toEqual([
      'Karaoke Playlists1',
      'name: Create another playlist',
      'tip: Create another playlist',
      'New',
      'tip: Friday set',
      'Friday set',
      '3 songs',
      '·',
      'tip: Mia',
      'Mia',
      "tip: Sing this playlist's first song in the Karaoke room",
      'tip: Edit songs & groups',
      'tip: Rename',
      'tip: Delete playlist',
    ])
  })

  it('counts one song as one', () => {
    store.playlists = [playlist(ITEMS.slice(0, 1))]
    expect(saidIn(gallery())).toContain('1 song')
  })

  it('counts only the songs that are still here', () => {
    store.songs = SONGS.slice(1, 2)
    expect(saidIn(gallery())).toContain('1 song')
    cleanup()
    store.songs = []
    expect(saidIn(gallery())).toContain('0 songs')
  })

  it('offers a first one where there is none', () => {
    store.playlists = []
    expect(saidIn(gallery())).toEqual([
      'Karaoke Playlists0',
      'No playlists yet',
      'Create a playlist to line up songs for a karaoke set.',
      ' Create playlist',
    ])
  })

  it('starts a new one with a name, ready to be changed', async () => {
    const cards = gallery()
    pressTip(cards, 'Create another playlist')
    expect(store.created).toEqual(['New Playlist'])
    await waitFor(() =>
      expect(saidIn(cards).slice(-2)).toEqual(['tip: Save', 'tip: Cancel']),
    )
  })

  it('asks before one is deleted, and says what stays', () => {
    pressTip(gallery(), 'Delete playlist')
    expect(saidIn(screen.getByRole('alertdialog'))).toEqual([
      'Delete Playlist',
      'Delete Friday set? This only removes the playlist. Your songs and recordings stay in the library.',
      'Cancel',
      ' Delete',
    ])
    expect(document.querySelector('p strong')?.textContent).toBe('Friday set')
  })
})

describe('a playlist open to edit', () => {
  it('says what is in it, and what can be added', () => {
    expect(saidIn(editor())).toEqual([
      'Changes save automatically',
      'In playlist (2)',
      'tip: Compact list (hide reorder)',
      'Compact',
      'tip: Move up',
      'tip: Move down',
      'SONGValerie',
      'hint: Singer…',
      'tip: Remove',
      'tip: Move up',
      'tip: Move down',
      'tip: Select this group, then click songs below to add them into it',
      'GROUPDuets (2)',
      'hint: Singer for whole group…',
      'tip: Remove',
      'Add songs & groups',
      'tip: Switch to dropdown view',
      'Dropdowns',
      'Groups',
      'tip: Duets (2)',
      'Duets2',
      'Songs',
      'tip: click a group above to add songs into it',
      'tip: Valerie',
      'Valerie',
      'tip: Shallow',
      'Shallow',
      'tip: Islands',
      'Islands',
      ' Sing the first song in the Karaoke room',
    ])
  })

  it('says where a song goes once a group is chosen for it', async () => {
    const edited = editor()
    pressTip(
      edited,
      'Select this group, then click songs below to add them into it',
    )
    const lines = saidIn(edited)
    expect(lines).toContain(
      'tip: Selected. Clicking a song below adds it here. Click to deselect.',
    )
    expect(lines).toContain('adding into: Duets')

    pressTip(edited, 'Valerie')
    await waitFor(() =>
      expect(notices.said).toEqual(['Could not update the group.']),
    )
  })

  it('offers the songs and the groups in two lists instead', () => {
    const edited = editor()
    pressTip(edited, 'Switch to dropdown view')
    const lines = saidIn(edited)
    expect(lines.slice(lines.indexOf('Add songs & groups'))).toEqual([
      'Add songs & groups',
      'tip: Switch to pill view',
      'Pills',
      '+ Add group…',
      'Duets (2)',
      '+ Add song…',
      'Valerie',
      'Shallow',
      'Islands',
      ' Sing the first song in the Karaoke room',
    ])
  })

  it('can be drawn close, without the order', () => {
    const edited = editor()
    pressTip(edited, 'Compact list (hide reorder)')
    const lines = saidIn(edited)
    expect(lines.slice(2, 5)).toEqual([
      'tip: Show reorder controls',
      'Detailed',
      'SONGValerie',
    ])
  })

  it('has a word for a list, a library, a song and a group that are not there', () => {
    store.playlists = [playlist([])]
    store.groups = []
    store.songs = []
    expect(saidIn(editor())).toEqual([
      'Add groups or songs below to build this playlist.',
      'Add songs & groups',
      'tip: Switch to dropdown view',
      'Dropdowns',
      'No songs available yet.',
      ' Sing the first song in the Karaoke room',
    ])
    cleanup()
    store.playlists = [playlist()]
    const lines = saidIn(editor())
    expect(lines).toContain('SONGUnknown song')
    expect(lines).toContain('GROUPUnknown group')
  })
})

describe('a playlist that is sung', () => {
  it('says when a song of it is gone', async () => {
    const stop = createRoot((dispose) => {
      useKaraokePlaylistRunner(vi.fn())
      return dispose
    })
    await waitFor(() =>
      expect(notices.said).toEqual(['Karaoke: song unavailable, skipping…']),
    )
    stop()
  })
})
