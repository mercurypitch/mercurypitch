import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import { exportKaraokePlaylists } from '@/db/services/session-export-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { showNotification } from '@/stores/notifications-store'
import { PLAYLIST_EXPORT } from './playlist-export.messages'
import type { PlaylistExportStatus } from './PlaylistExportDialog'

export interface PlaylistExportTask {
  playlistId: string
  playlistName: string
  songCount: number
  progress: number
  status: PlaylistExportStatus
}

export interface PlaylistExportRequest {
  playlistId: string
  playlistName: string
  songCount: number
}

interface PlaylistExportControllerDeps {
  exportPlaylists?: typeof exportKaraokePlaylists
  notify?: typeof showNotification
}

export interface PlaylistExportController {
  /** The export under way, or the one that failed until it is closed. */
  task: Accessor<PlaylistExportTask | null>
  start: (request: PlaylistExportRequest) => Promise<void>
  close: () => void
}

function createWebController(
  deps: PlaylistExportControllerDeps = {},
): PlaylistExportController {
  const exportPlaylists = deps.exportPlaylists ?? exportKaraokePlaylists
  const notify = deps.notify ?? showNotification
  const [task, setTask] = createSignal<PlaylistExportTask | null>(null)

  const start = async (request: PlaylistExportRequest): Promise<void> => {
    if (task() !== null) return
    setTask({ ...request, progress: 0, status: 'running' })

    try {
      await exportPlaylists([request.playlistId], (nextProgress) => {
        const normalized = Math.min(100, Math.max(0, nextProgress))
        setTask((current) =>
          current?.playlistId === request.playlistId &&
          current.status === 'running'
            ? {
                ...current,
                progress: Math.max(current.progress, normalized),
              }
            : current,
        )
      })
      setTask(null)
      notify(
        PLAYLIST_EXPORT.ready({ playlist: request.playlistName }),
        'success',
        { durationMs: 7000 },
      )
    } catch (error) {
      setTask((current) =>
        current?.playlistId === request.playlistId
          ? { ...current, status: 'error' }
          : current,
      )
      if (error instanceof Error && error.name === 'ArchiveExportBusyError') {
        notify(PLAYLIST_EXPORT.busy, 'error')
      }
    }
  }

  const close = (): void => {
    setTask(null)
  }

  return { task, start, close }
}

/** The website's. The phone app exports no playlist: its gallery draws neither
 *  the button nor the window (song-exports-fold.test.ts, in the app). */
export const createPlaylistExportController: typeof createWebController =
  IS_NATIVE_BUILD
    ? () => ({
        task: () => null,
        start: () => Promise.resolve(),
        close: () => undefined,
      })
    : createWebController
