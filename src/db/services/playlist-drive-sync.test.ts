import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  takeDriveConnectResult: vi.fn(),
  finishDriveConnect: vi.fn(),
  refreshDriveStatus: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => ({
  currentAccountId: () => 'acc-1',
  takeDriveConnectResult: mocks.takeDriveConnectResult,
}))

vi.mock('@/db/services/drive-connect-service', () => ({
  fetchDriveAccessToken: vi.fn(),
  finishDriveConnect: mocks.finishDriveConnect,
}))

vi.mock('@/stores/drive-sync-store', () => ({
  driveState: () => 'disconnected',
  refreshDriveStatus: mocks.refreshDriveStatus,
  scanDrive: vi.fn(),
}))

import { clearPendingPlaylistSync, driveConnectFailureMessage, finishPendingDriveConnect, stashPendingPlaylistSync, takePendingPlaylistSync, } from './playlist-drive-sync'

describe('playlist-drive-sync OAuth return helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('commits a sealed pending Drive grant and refreshes Drive status on return', async () => {
    mocks.takeDriveConnectResult.mockReturnValue({ pending: 'sealed-tok-1' })
    mocks.finishDriveConnect.mockResolvedValue({ ok: true })
    mocks.refreshDriveStatus.mockResolvedValue(undefined)

    const res = await finishPendingDriveConnect()

    expect(mocks.finishDriveConnect).toHaveBeenCalledWith('sealed-tok-1')
    expect(mocks.refreshDriveStatus).toHaveBeenCalledWith({ userAction: true })
    expect(res).toEqual({ ok: true })
  })

  it('returns null without calling finish or status refresh when no redirect occurred', async () => {
    mocks.takeDriveConnectResult.mockReturnValue(null)

    const res = await finishPendingDriveConnect()

    expect(res).toBeNull()
    expect(mocks.finishDriveConnect).not.toHaveBeenCalled()
    expect(mocks.refreshDriveStatus).not.toHaveBeenCalled()
  })

  it('stashes, consumes one-shot, and clears pending playlist sync ids', () => {
    stashPendingPlaylistSync('pl-42')
    expect(takePendingPlaylistSync()).toBe('pl-42')
    expect(takePendingPlaylistSync()).toBeNull()

    stashPendingPlaylistSync('pl-99')
    clearPendingPlaylistSync()
    expect(takePendingPlaylistSync()).toBeNull()
    expect(driveConnectFailureMessage('declined')).toContain('not granted')
  })
})
