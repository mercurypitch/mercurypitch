// "Connect Google Drive" leaves for Google's page, and the page that comes back
// has to go on by itself: that page alone, and once.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as AuthService from '@/db/services/auth-service'
import type * as PlaylistDriveSync from '@/db/services/playlist-drive-sync'

type DriveAnswer = { pending: string } | { ok: false; error: string } | null

const mocks = vi.hoisted(() => ({
  takeDriveConnectResult: vi.fn(),
  finishDriveConnect: vi.fn(),
  connectDrive: vi.fn(),
  syncPlaylistToDrive: vi.fn(),
  /** What Drive is once the server has been asked. */
  drive: 'disconnected' as 'disconnected' | 'connected',
  driveState: (): string => 'unknown',
  driveError: null as string | null,
  ask: (): void => {},
  forget: (): void => {},
}))

const FRIDAY: KaraokePlaylistRecord = {
  id: 'pl-friday',
  name: 'Friday Set',
  createdAt: '2026-12-30T10:00:00.000Z',
  updatedAt: '2026-12-30T10:00:00.000Z',
  items: [{ id: 'it-1', kind: 'session', refId: 's-1', singerName: 'Mia' }],
}
const AUDIT = {
  playlistId: FRIDAY.id,
  playlistName: FRIDAY.name,
  totalTracks: 1,
  syncableTracks: 1,
  readyTracks: 1,
  issueTracks: 0,
  unassignedCount: 0,
  missingStemsCount: 0,
  truncatedCount: 0,
  tracks: [],
  manifest: {},
}

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  takeDriveConnectResult: mocks.takeDriveConnectResult,
}))
vi.mock('@/db/services/drive-connect-service', () => ({
  fetchDriveAccessToken: vi.fn(),
  finishDriveConnect: mocks.finishDriveConnect,
}))
vi.mock('@/stores/drive-sync-store', () => ({
  driveState: () => mocks.driveState(),
  driveBusy: () => false,
  driveError: () => mocks.driveError,
  refreshDriveStatus: async () => mocks.ask(),
  connectDrive: mocks.connectDrive,
  scanDrive: vi.fn(),
}))
vi.mock('@/db/services/playlist-readiness-service', () => ({
  auditPlaylistReadiness: async () => AUDIT,
  describeTrackIssues: () => '',
}))
vi.mock('@/db/services/playlist-drive-sync', async (importOriginal) => ({
  ...(await importOriginal<typeof PlaylistDriveSync>()),
  syncPlaylistToDrive: mocks.syncPlaylistToDrive,
  refreshSyncedPlaylists: async () => {},
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  createPlaylist: vi.fn(),
  deletePlaylist: vi.fn(),
  getPlaylistsReactive: () => [FRIDAY],
  initKaraokePlaylistStore: async () => {},
  renamePlaylist: vi.fn(),
  playlistSongCount: () => 1,
  startPlaylist: vi.fn(),
}))
vi.mock('../playlist-export-controller', () => ({
  createPlaylistExportController: () => ({
    task: () => null,
    start: vi.fn(),
    close: vi.fn(),
  }),
}))
vi.mock('../KaraokePlaylistEditor', () => ({
  KaraokePlaylistEditor: () => <div>Playlist editor</div>,
}))

import { KaraokePlaylistGallery } from '../KaraokePlaylistGallery'

/** A page load, with what Google's page left in the address. */
function openPage(answer: DriveAnswer): void {
  cleanup()
  mocks.forget()
  mocks.takeDriveConnectResult.mockReturnValueOnce(answer)
  render(() => <KaraokePlaylistGallery />)
}

/** Presses "Connect Google Drive" in the playlist's dialog. */
async function leaveForGoogle(): Promise<void> {
  openPage(null)
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Sync Friday Set to Drive for Party TV',
    }),
  )
  const connect = await screen.findByRole('button', {
    name: 'Connect Google Drive',
  })
  await waitFor(() => expect(connect).toBeEnabled())
  fireEvent.click(connect)
  await waitFor(() => expect(mocks.connectDrive).toHaveBeenCalledTimes(1))
}

/** Long enough for a page to have opened the dialog, had it wanted to. */
const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 50)
  })

describe('A playlist that left for Google’s page to connect Drive', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    const [state, setState] = createSignal('unknown')
    mocks.drive = 'disconnected'
    mocks.driveError = null
    mocks.driveState = state
    mocks.ask = () => setState(mocks.drive)
    mocks.forget = () => setState('unknown')
    mocks.takeDriveConnectResult.mockReturnValue(null)
    mocks.connectDrive.mockResolvedValue(undefined)
    mocks.finishDriveConnect.mockImplementation(async () => {
      mocks.drive = 'connected'
      return { ok: true }
    })
    mocks.syncPlaylistToDrive.mockResolvedValue({
      fileId: 'drive-1',
      uploadedTracks: 1,
      failedTracks: [],
      syncedTracks: 1,
    })
  })
  afterEach(cleanup)

  it('opens again by itself and syncs, once', async () => {
    await leaveForGoogle()
    expect(mocks.syncPlaylistToDrive).not.toHaveBeenCalled()

    openPage({ pending: 'sealed-by-the-server' })
    expect(await screen.findByText('Synced to Google Drive')).toBeVisible()
    expect(mocks.finishDriveConnect).toHaveBeenCalledWith(
      'sealed-by-the-server',
    )
    expect(mocks.syncPlaylistToDrive).toHaveBeenCalledTimes(1)
    expect(mocks.syncPlaylistToDrive.mock.calls[0]?.[0]).toBe(AUDIT)

    // A later visit starts nothing.
    openPage(null)
    await settle()
    expect(screen.queryByRole('dialog')).toBeNull()
    // Nor does one that comes from Google for something else.
    openPage({ pending: 'for-a-backup' })
    await settle()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mocks.syncPlaylistToDrive).toHaveBeenCalledTimes(1)
  })

  it('waits for the page that Google answered, and starts nothing elsewhere', async () => {
    await leaveForGoogle()
    // Another tab, or a visit after Google's page was closed. Drive may have
    // been connected in Settings since.
    for (const drive of ['disconnected', 'connected'] as const) {
      mocks.drive = drive
      openPage(null)
      mocks.ask()
      await settle()
      expect(screen.queryByRole('dialog')).toBeNull()
    }
    expect(mocks.syncPlaylistToDrive).not.toHaveBeenCalled()

    openPage({ pending: 'sealed-by-the-server' })
    expect(await screen.findByText('Synced to Google Drive')).toBeVisible()
    expect(mocks.syncPlaylistToDrive).toHaveBeenCalledTimes(1)
  })

  it('opens again and says why when Google was told no', async () => {
    await leaveForGoogle()
    openPage({ ok: false, error: 'declined' })
    expect(
      await screen.findByText('Google Drive access was not granted.'),
    ).toBeVisible()
    expect(mocks.syncPlaylistToDrive).not.toHaveBeenCalled()
  })

  it('forgets the playlist when the way to Google never began', async () => {
    mocks.connectDrive.mockImplementation(async () => {
      mocks.driveError = 'Could not start connecting Google Drive.'
    })
    await leaveForGoogle()
    expect(
      await screen.findByText('Could not start connecting Google Drive.'),
    ).toBeVisible()

    // Google answers later, for something else.
    openPage({ pending: 'for-a-backup' })
    await settle()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
