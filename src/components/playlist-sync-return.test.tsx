// ============================================================
// Back from Google without a Drive, in the window for a playlist
// ============================================================
//
// A singer goes to Google from that window, and the page loads again when they
// are back. The gallery then opens it once more for the same playlist and
// hands it why there is no Drive. It keeps the code, so the line follows a
// change of language.

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const back = vi.hoisted(() => ({ error: '' }))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  takeDriveConnectResult: () => ({ ok: false, error: back.error }),
}))
vi.mock(
  '@/stores/drive-sync-store',
  async () => (await import('./playlist-sync.fixture')).driveStore,
)
vi.mock('@/db/services/playlist-readiness-service', async (importOriginal) =>
  (await import('./playlist-sync.fixture')).readiness(await importOriginal()),
)
vi.mock('@/stores/karaoke-playlist-store', async () => {
  const { PLAYLIST } = await import('./playlist-sync.fixture')
  return {
    createPlaylist: () => undefined,
    deletePlaylist: () => undefined,
    getPlaylistsReactive: () => [PLAYLIST],
    initKaraokePlaylistStore: () => Promise.resolve(),
    playlistSongCount: () => 1,
    renamePlaylist: () => undefined,
    startPlaylist: () => undefined,
  }
})
vi.mock('./KaraokePlaylistEditor', () => ({
  KaraokePlaylistEditor: () => null,
}))

import { stashPendingPlaylistSync } from '@/db/services/playlist-drive-sync'
import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { KaraokePlaylistGallery } from './KaraokePlaylistGallery'
import { PLAYLIST, sheet } from './playlist-sync.fixture'

beforeEach(() => {
  localStorage.clear()
  sheet.state = 'disconnected'
})
afterEach(() => {
  cleanup()
  setAppLocale('en')
})

describe('back from Google without a Drive', () => {
  it.each([
    ['declined', 'Google Drive access was not granted.'],
    [
      'no_refresh_token',
      'Google did not return lasting access. Try again and pick your Google account.',
    ],
    ['store_failed', 'Drive access could not be saved. Please try again.'],
    ['finish_failed', 'Drive access could not be finished. Please try again.'],
    ['signed_out', 'Sign in to MercuryPitch first to connect Google Drive.'],
    [
      'offline',
      'Could not reach the server to finish connecting Google Drive.',
    ],
    ['a word nobody knows', 'Google Drive could not be connected.'],
  ])('says why, in any language: %s', async (error, says) => {
    back.error = error
    stashPendingPlaylistSync(PLAYLIST.id)
    render(() => <KaraokePlaylistGallery />)
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(says),
    )

    setAppLocale('en-XA')

    const line = screen.getByRole('alert').textContent ?? ''
    expect(line).not.toBe('')
    expect(holdsPlain(line)).toBe(false)
  })
})
