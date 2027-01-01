// ── The website's exports of songs, in the phone app ─────────────────
//
// The app exports nothing, and the studio that offers it on the website is in
// both. So a native build draws no window for an export and starts none, and
// carries none of it. What reads an archive back stays. Who would ask for an
// export is held to a list in apps/mercurypitch/src/song-exports-fold.test.ts.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { exportAllSessions, exportGroup, exportKaraokePlaylists, exportSession, inspectSessionLibraryExport, inspectSessionZip, isZipFile, listSessionExportStems, } from '@/db/services/session-export-service'
import { createPlaylistExportController } from './playlist-export-controller'
import { SessionExportDialog } from './SessionExportDialog'

const nothing = (): void => undefined

afterEach(cleanup)

describe('an export in the phone app', () => {
  it('has no window for a song', () => {
    const { container } = render(() => (
      <SessionExportDialog
        open
        available={['vocal', 'instrumental']}
        selected={['vocal']}
        preset="custom"
        progress={0}
        busy={false}
        error=""
        onPresetChange={nothing}
        onStemToggle={nothing}
        onSubmit={nothing}
        onClose={nothing}
      />
    ))
    expect(container.innerHTML).toBe('')
    expect(document.body.textContent).toBe('')
  })

  it('starts none for a playlist', async () => {
    const exportPlaylists = vi.fn(() => Promise.resolve())
    const notify = vi.fn()
    const control = createPlaylistExportController({ exportPlaylists, notify })
    await control.start({
      playlistId: 'friday',
      playlistName: 'Friday Night',
      songCount: 12,
    })
    expect(control.task()).toBeNull()
    expect(exportPlaylists).not.toHaveBeenCalled()
    expect(notify).not.toHaveBeenCalled()
    control.close()
  })

  it.each(
    Object.entries({
      listSessionExportStems: () => listSessionExportStems('a'),
      inspectSessionLibraryExport,
      exportSession: () => exportSession('a'),
      exportAllSessions: () => exportAllSessions(),
      exportGroup: () => exportGroup('a'),
      exportKaraokePlaylists: () => exportKaraokePlaylists(['a']),
    }),
  )('is turned away by %s', async (_name, ask) => {
    await expect(ask()).rejects.toThrow('no-export-in-the-app')
  })

  it('still knows an archive that a singer picks', async () => {
    const file = new File(['not one'], 'My Songs.zip')
    expect(isZipFile(file)).toBe(true)
    expect(await inspectSessionZip(file)).toMatchObject({
      valid: false,
      sessionCount: 0,
    })
  })
})
