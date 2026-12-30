import { fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as NativeBuild from '@/lib/native-build'
import { KaraokePlaylistGallery } from '../KaraokePlaylistGallery'

const mocks = vi.hoisted(() => ({
  startExport: vi.fn(),
  closeExport: vi.fn(),
  createPlaylist: vi.fn(),
  deletePlaylist: vi.fn(),
  getPlaylists: vi.fn(),
  renamePlaylist: vi.fn(),
  songCount: vi.fn(() => 1),
  startPlaylist: vi.fn(),
}))

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

/** Where the page was sent: a press that navigates calls this. */
const assign = vi.fn()

const playlist: KaraokePlaylistRecord = {
  id: 'playlist-1',
  name: 'Friday Set',
  createdAt: '2026-07-24T12:00:00.000Z',
  updatedAt: '2026-07-24T12:00:00.000Z',
  items: [
    {
      id: 'item-1',
      kind: 'session',
      refId: 'session-1',
      singerName: 'Mia',
    },
  ],
}

vi.mock('../playlist-export-controller', () => ({
  createPlaylistExportController: () => ({
    task: () => null,
    start: mocks.startExport,
    close: mocks.closeExport,
  }),
}))

vi.mock('@/stores/karaoke-playlist-store', () => ({
  createPlaylist: mocks.createPlaylist,
  deletePlaylist: mocks.deletePlaylist,
  getPlaylistsReactive: mocks.getPlaylists,
  renamePlaylist: mocks.renamePlaylist,
  playlistSongCount: mocks.songCount,
  startPlaylist: mocks.startPlaylist,
}))

vi.mock('../KaraokePlaylistEditor', () => ({
  KaraokePlaylistEditor: () => <div>Playlist editor</div>,
}))

describe('KaraokePlaylistGallery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getPlaylists.mockReturnValue([playlist])
    mocks.createPlaylist.mockResolvedValue({
      ...playlist,
      id: 'playlist-2',
      name: 'New playlist',
      items: [],
    })
    localStorage.clear()
    build.native = false
    vi.stubGlobal('location', { assign })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts a playlist export with concrete set details', () => {
    render(() => <KaraokePlaylistGallery />)

    const exportButton = screen.getByRole('button', {
      name: 'Export Friday Set',
    })
    expect(exportButton).toHaveAttribute(
      'title',
      'Export this playlist + its songs (singers, groups) to a ZIP',
    )

    fireEvent.click(exportButton)

    expect(mocks.startExport).toHaveBeenCalledWith({
      playlistId: 'playlist-1',
      playlistName: 'Friday Set',
      songCount: 1,
    })
  })

  it('keeps playlist creation available when a set already exists', () => {
    render(() => <KaraokePlaylistGallery />)

    fireEvent.click(
      screen.getByRole('button', { name: 'Create another playlist' }),
    )

    expect(mocks.createPlaylist).toHaveBeenCalledWith('New playlist')
  })

  it('uses the existing empty-state action without duplicating the header action', () => {
    mocks.getPlaylists.mockReturnValue([])
    render(() => <KaraokePlaylistGallery />)

    expect(
      screen.getByRole('button', { name: 'Create playlist' }),
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Create another playlist' }),
    ).toBeNull()
  })

  it('starts, and exports, nothing once every song in the playlist is deleted', () => {
    mocks.songCount.mockReturnValue(0)
    try {
      render(() => <KaraokePlaylistGallery />)
      const off = actionButtons().filter((button) => button.disabled)
      expect(off.map((button) => button.title)).toEqual([
        'Start this playlist here in the studio',
        'Sing this playlist on Karaoke Night, the theatre stage',
        'Sync this playlist to Google Drive for Karaoke Party TV',
        'Export this playlist + its songs (singers, groups) to a ZIP',
      ])
    } finally {
      mocks.songCount.mockReturnValue(1)
    }
  })

  it("keeps a playlist's two ways to start on the web: in the studio, or on Karaoke Night", () => {
    render(() => <KaraokePlaylistGallery />)
    const [start, night] = actionButtons()

    fireEvent.click(night as HTMLElement)

    expect([start?.title, night?.title]).toEqual([
      'Start this playlist here in the studio',
      'Sing this playlist on Karaoke Night, the theatre stage',
    ])
    expect(assign.mock.calls).toEqual([['/karaoke-night?playlist=playlist-1']])
  })

  it('offers no way to Karaoke Night in a native build, which has no such page', () => {
    build.native = true
    render(() => <KaraokePlaylistGallery />)
    const buttons = actionButtons()
    const titles = buttons.map((button) => button.title)

    for (const button of buttons) fireEvent.click(button)

    expect(titles.filter((title) => title.includes('Karaoke Night'))).toEqual(
      [],
    )
    expect(assign).not.toHaveBeenCalled()
  })

  // A ZIP export ends in a link with a download attribute and a blob URL. No
  // native WebView saves one: iOS cancels the navigation and Android has no
  // download listener, so the export would run and save nothing. The app
  // exports nothing else in V1 either (UvrPanel.native.test.tsx).
  it('offers no playlist export in a native build, where a ZIP has nowhere to save', () => {
    build.native = true
    render(() => <KaraokePlaylistGallery />)

    const titles = actionButtons().map((button) => button.title)

    expect(titles).toEqual([
      "Sing this playlist's first song in the Karaoke room",
      'Edit songs & groups',
      'Rename',
      'Delete playlist',
    ])
    expect(screen.queryByRole('button', { name: /export/iu })).toBeNull()
    expect(document.body.textContent).not.toMatch(/export|zip/iu)
  })

  it('says in a native build that the first song goes to the Karaoke room', () => {
    build.native = true
    render(() => <KaraokePlaylistGallery />)

    expect(actionButtons()[0]?.title).toBe(
      "Sing this playlist's first song in the Karaoke room",
    )
  })

  it('offers Party TV Drive sync on the web and hides it in native builds', () => {
    render(() => <KaraokePlaylistGallery />)
    expect(
      screen.getByRole('button', {
        name: 'Sync Friday Set to Drive for Party TV',
      }),
    ).toBeVisible()

    build.native = true
    document.body.innerHTML = ''
    render(() => <KaraokePlaylistGallery />)
    expect(screen.queryByRole('button', { name: /Party TV/iu })).toBeNull()
  })
})

/** The buttons on the playlist's card, in their order: the first starts it. */
function actionButtons(): HTMLButtonElement[] {
  return [
    ...document.querySelectorAll<HTMLButtonElement>(
      '[class*="cardActions"] button',
    ),
  ]
}
