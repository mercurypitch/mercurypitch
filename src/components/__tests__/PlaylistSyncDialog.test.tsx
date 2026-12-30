import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as PlaylistDriveSync from '@/db/services/playlist-drive-sync'
import type { PlaylistReadinessAudit } from '@/db/services/playlist-readiness-service'

const mocks = vi.hoisted(() => ({
  driveState: 'unknown' as 'unknown' | 'disconnected' | 'connected',
  driveBusy: false,
  driveError: null as string | null,
  refreshDriveStatus: vi.fn(),
  connectDrive: vi.fn(),
  syncPlaylistToDrive: vi.fn(),
  downloadMpplayFile: vi.fn(),
  auditPlaylistReadiness: vi.fn(),
  syncedPlaylists: {} as Record<
    string,
    { fileId: string; name: string; updatedAt: string; songCount: number }
  >,
  localPlaylists: [] as KaraokePlaylistRecord[],
}))

vi.mock('@/stores/drive-sync-store', () => ({
  driveState: () => mocks.driveState,
  driveBusy: () => mocks.driveBusy,
  driveError: () => mocks.driveError,
  refreshDriveStatus: mocks.refreshDriveStatus,
  connectDrive: mocks.connectDrive,
}))

vi.mock('@/db/services/playlist-readiness-service', () => ({
  auditPlaylistReadiness: mocks.auditPlaylistReadiness,
  describeTrackIssues: () => 'Missing pitch guide',
}))

vi.mock('@/db/services/playlist-drive-sync', async (importOriginal) => {
  const actual = await importOriginal<typeof PlaylistDriveSync>()
  return {
    ...actual,
    syncPlaylistToDrive: mocks.syncPlaylistToDrive,
    downloadMpplayFile: mocks.downloadMpplayFile,
    syncedPlaylists: () => mocks.syncedPlaylists,
    syncedPlaylistsLoaded: () => true,
    syncedPlaylistsBusy: () => false,
    refreshSyncedPlaylists: vi.fn(() => Promise.resolve()),
  }
})

vi.mock('@/stores/karaoke-playlist-store', () => ({
  getPlaylistsReactive: () => mocks.localPlaylists,
  initKaraokePlaylistStore: vi.fn(() => Promise.resolve()),
  playlistSongCount: (pl: KaraokePlaylistRecord) => pl.items.length,
}))

import { PlaylistSyncDialog } from '../PlaylistSyncDialog'
import { SyncDrivePlaylists } from '../SyncDrivePlaylists'

const SAMPLE_PLAYLIST: KaraokePlaylistRecord = {
  id: 'pl-friday',
  name: 'Friday Set',
  createdAt: '2026-12-30T10:00:00.000Z',
  updatedAt: '2026-12-30T10:00:00.000Z',
  items: [{ id: 'it-1', kind: 'session', refId: 's-1', singerName: 'Maff' }],
}

const READY_AUDIT: PlaylistReadinessAudit = {
  playlistId: 'pl-friday',
  playlistName: 'Friday Set',
  totalTracks: 1,
  syncableTracks: 1,
  readyTracks: 1,
  issueTracks: 0,
  unassignedCount: 0,
  missingStemsCount: 0,
  truncatedCount: 0,
  tracks: [
    {
      sessionId: 's-1',
      fileHash: 'hash-1',
      title: 'Song One',
      singerName: 'Maff',
      hasStems: true,
      hasPitch: true,
      lyricsKind: 'word',
      issues: [],
      isFullyReady: true,
      canSync: true,
    },
  ],
  manifest: {
    format: 'mpplay',
    version: 1,
    id: 'pl-friday',
    name: 'Friday Set',
    updatedAt: '2026-12-30T10:00:00.000Z',
    playMode: 'sequential',
    shuffleOrder: false,
    tracks: [{ fileHash: 'hash-1', title: 'Song One', singerName: 'Maff' }],
  },
}

describe('PlaylistSyncDialog Drive connection & resume flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mocks.driveState = 'unknown'
    mocks.driveBusy = false
    mocks.driveError = null
    mocks.syncedPlaylists = {}
    mocks.localPlaylists = [SAMPLE_PLAYLIST]
    mocks.auditPlaylistReadiness.mockResolvedValue(READY_AUDIT)
    mocks.refreshDriveStatus.mockResolvedValue(undefined)
    mocks.connectDrive.mockResolvedValue(undefined)
    mocks.syncPlaylistToDrive.mockResolvedValue({
      fileId: 'drive-pl-1',
      uploadedTracks: 1,
      failedTracks: [],
      syncedTracks: 1,
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('never offers Connect Google Drive while checking or when Drive status is unknown', async () => {
    let finishCheck: () => void = () => undefined
    mocks.refreshDriveStatus.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishCheck = resolve
        }),
    )

    render(() => (
      <PlaylistSyncDialog playlist={SAMPLE_PLAYLIST} onClose={vi.fn()} />
    ))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Checking Drive…' }),
      ).toBeDisabled()
    })
    expect(
      screen.queryByRole('button', { name: 'Connect Google Drive' }),
    ).toBeNull()

    // Status probe finishes without resolving (offline/unknown): offers Retry, NOT Connect.
    finishCheck()
    const retryBtn = await screen.findByRole('button', {
      name: 'Retry Drive check',
    })
    fireEvent.click(retryBtn)
    expect(mocks.connectDrive).not.toHaveBeenCalled()
    expect(mocks.refreshDriveStatus).toHaveBeenCalledWith({ userAction: true })
  })

  it('stashes pending playlist id before starting Connect Google Drive', async () => {
    mocks.driveState = 'disconnected'
    let stashedDuringConnect: string | null = null
    mocks.connectDrive.mockImplementation(async () => {
      stashedDuringConnect = localStorage.getItem('mp:pendingPlaylistSyncId')
    })

    render(() => (
      <PlaylistSyncDialog playlist={SAMPLE_PLAYLIST} onClose={vi.fn()} />
    ))

    const connectBtn = await screen.findByRole('button', {
      name: 'Connect Google Drive',
    })
    await waitFor(() => {
      expect(connectBtn).toBeEnabled()
    })
    fireEvent.click(connectBtn)

    await waitFor(() => {
      expect(mocks.connectDrive).toHaveBeenCalledTimes(1)
    })
    expect(stashedDuringConnect).toBe('pl-friday')
  })

  it('auto-starts syncing when reopened after Drive OAuth return', async () => {
    mocks.driveState = 'connected'

    render(() => (
      <PlaylistSyncDialog
        playlist={SAMPLE_PLAYLIST}
        autoSyncOnOpen={true}
        onClose={vi.fn()}
      />
    ))

    await waitFor(() => {
      expect(mocks.syncPlaylistToDrive).toHaveBeenCalledTimes(1)
    })
    expect(
      await screen.findByText('Synced to Google Drive'),
    ).toBeInTheDocument()
  })

  it('lists local and Drive-only .mpplay playlists inside Settings Sync and opens sync dialog', async () => {
    mocks.driveState = 'connected'
    mocks.syncedPlaylists = {
      'pl-friday': {
        fileId: 'f-1',
        name: 'Friday Set',
        updatedAt: '2026-12-30T10:05:00.000Z',
        songCount: 1,
      },
      'pl-other-device': {
        fileId: 'f-2',
        name: 'Saturday Mix',
        updatedAt: '2026-12-30T09:00:00.000Z',
        songCount: 4,
      },
    }

    render(() => <SyncDrivePlaylists />)

    expect(screen.getByTestId('sync-drive-playlists')).toHaveTextContent(
      '2 playlists in Drive · 1 of 1 from this device synced',
    )
    expect(screen.getByText('Saturday Mix')).toBeVisible()
    expect(screen.getByText(/In Drive only/)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Re-sync' }))
    await waitFor(() => {
      expect(mocks.auditPlaylistReadiness).toHaveBeenCalledWith(SAMPLE_PLAYLIST)
    })
  })
})
