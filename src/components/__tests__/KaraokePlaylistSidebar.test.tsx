// KaraokePlaylistSidebar — unified songs and playlist drawer tests.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as NativeBuild from '@/lib/native-build'
import { KaraokePlaylistSidebar } from '../KaraokePlaylistSidebar'

/** The saved playlists: none, until a case saves one. */
const saved = vi.hoisted(() => ({ playlists: [] as KaraokePlaylistRecord[] }))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  createPlaylist: vi.fn(),
  deletePlaylist: vi.fn(),
  getPlaylistsReactive: () => saved.playlists,
  renamePlaylist: vi.fn(),
  startPlaylist: vi.fn(),
  waitingOnlyHere: () => 0,
}))

vi.mock('../KaraokePlaylistEditor', () => ({
  KaraokePlaylistEditor: () => <div>Playlist editor</div>,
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

beforeEach(() => {
  saved.playlists = []
  build.native = false
  assign.mockClear()
  vi.stubGlobal('location', { assign })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const songs = [
  {
    sessionId: 'current-song',
    title: 'Current Song',
    availableStems: ['vocal', 'instrumental'] as const,
  },
  {
    sessionId: 'next-song',
    title: 'Next Song',
    availableStems: ['vocal', 'instrumental'] as const,
  },
]

describe('KaraokePlaylistSidebar', () => {
  it('opens on Songs and switches directly to another library song', () => {
    const onClose = vi.fn()
    const onPickSong = vi.fn()
    render(() => (
      <KaraokePlaylistSidebar
        songs={songs}
        currentSessionId="current-song"
        onClose={onClose}
        onPickSong={onPickSong}
      />
    ))

    expect(screen.getByRole('tab', { name: /Songs/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('button', { name: /Current Song/ })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /Next Song/ }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onPickSong).toHaveBeenCalledWith('next-song')
  })

  it('keeps playlist creation and editing in the Playlists tab', () => {
    render(() => (
      <KaraokePlaylistSidebar
        songs={songs}
        currentSessionId="current-song"
        onClose={vi.fn()}
      />
    ))

    fireEvent.click(screen.getByRole('tab', { name: /Playlists/ }))

    expect(screen.getByText('No playlists yet.')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('New playlist name…'),
    ).toBeInTheDocument()
  })

  it('launches a play-along role for the selected song', async () => {
    const onClose = vi.fn()
    const onPlayAlong = vi.fn()
    render(() => (
      <KaraokePlaylistSidebar
        songs={songs}
        currentSessionId="current-song"
        onClose={onClose}
        onPlayAlong={onPlayAlong}
      />
    ))

    const picker = screen.getByRole('combobox', {
      name: 'Choose what you perform in Next Song',
    })
    await waitFor(() => expect(picker).toBeEnabled())
    fireEvent.change(picker, { target: { value: 'sing' } })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onPlayAlong).toHaveBeenCalledWith(
      'next-song',
      expect.objectContaining({ id: 'sing', mutedStemKeys: ['vocal'] }),
    )
  })
})

describe("a playlist's buttons in the song drawer", () => {
  const playlist: KaraokePlaylistRecord = {
    id: 'playlist-1',
    name: 'Friday Set',
    createdAt: '2026-07-24T12:00:00.000Z',
    updatedAt: '2026-07-24T12:00:00.000Z',
    items: [{ id: 'item-1', kind: 'session', refId: 'next-song' }],
  }

  /** The drawer on its Playlists tab, with one playlist saved. */
  function openPlaylists(): void {
    saved.playlists = [playlist]
    render(() => (
      <KaraokePlaylistSidebar
        songs={songs}
        currentSessionId="current-song"
        onClose={vi.fn()}
      />
    ))
    fireEvent.click(screen.getByRole('tab', { name: /Playlists/ }))
  }

  /** The buttons on the playlist's row, in their order: the first starts it. */
  function actionButtons(): HTMLButtonElement[] {
    return [
      ...document.querySelectorAll<HTMLButtonElement>(
        '[class*="playlistActions"] button',
      ),
    ]
  }

  it("keeps a playlist's two ways to start on the web: in the studio, or on Karaoke Night", () => {
    openPlaylists()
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
    openPlaylists()
    const buttons = actionButtons()
    const titles = buttons.map((button) => button.title)

    for (const button of buttons) fireEvent.click(button)

    expect(titles.filter((title) => title.includes('Karaoke Night'))).toEqual(
      [],
    )
    expect(assign).not.toHaveBeenCalled()
  })

  it('says in a native build that the first song goes to the Karaoke room', () => {
    build.native = true
    openPlaylists()

    expect(actionButtons()[0]?.title).toBe(
      "Sing this playlist's first song in the Karaoke room",
    )
  })
})
