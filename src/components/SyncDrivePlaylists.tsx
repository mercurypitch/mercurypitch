// ============================================================
// SyncDrivePlaylists — `.mpplay` karaoke playlist sync state
// inside Settings -> Sync -> Google Drive (web only).
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createSignal, For, onMount, Show } from 'solid-js'
import type { KaraokePlaylistRecord } from '@/db'
import type { SyncedPlaylistInfo } from '@/db/services/playlist-drive-sync'
import { refreshSyncedPlaylists, syncedPlaylists, syncedPlaylistsBusy, syncedPlaylistsLoaded, } from '@/db/services/playlist-drive-sync'
import { getPlaylistsReactive, initKaraokePlaylistStore, playlistSongCount, } from '@/stores/karaoke-playlist-store'
import { PlaylistSyncDialog } from './PlaylistSyncDialog'
import styles from './SyncSettings.module.css'

type LocalSyncStatus = 'synced' | 'stale' | 'unsynced'

function playlistStatus(
  pl: KaraokePlaylistRecord,
  synced: SyncedPlaylistInfo | undefined,
  songCount: number,
): LocalSyncStatus {
  if (synced === undefined) return 'unsynced'
  const localUpdated = pl.updatedAt || pl.createdAt || ''
  if (
    (localUpdated !== '' &&
      synced.updatedAt !== '' &&
      localUpdated > synced.updatedAt) ||
    synced.songCount !== songCount
  ) {
    return 'stale'
  }
  return 'synced'
}

function statusCopy(status: LocalSyncStatus): string {
  if (status === 'synced') return 'Synced'
  if (status === 'stale') return 'Updated locally'
  return 'Not synced'
}

function actionCopy(status: LocalSyncStatus): string {
  if (status === 'synced') return 'Re-sync'
  if (status === 'stale') return 'Update'
  return 'Sync'
}

export const SyncDrivePlaylists: Component = () => {
  const [pendingSync, setPendingSync] =
    createSignal<KaraokePlaylistRecord | null>(null)

  onMount(() => {
    if (typeof initKaraokePlaylistStore === 'function') {
      void initKaraokePlaylistStore()
    }
    if (!syncedPlaylistsLoaded()) {
      void refreshSyncedPlaylists()
    }
  })

  const localLists = createMemo(() => getPlaylistsReactive())
  const remoteMap = () => syncedPlaylists()

  const localRows = createMemo(() => {
    const remote = remoteMap()
    return localLists().map((pl) => {
      const count = playlistSongCount(pl)
      const info = remote[pl.id]
      const status = playlistStatus(pl, info, count)
      return { pl, count, status }
    })
  })

  const driveOnlyRows = createMemo(() => {
    const localIds = new Set(localLists().map((p) => p.id))
    return Object.entries(remoteMap())
      .filter(([id]) => !localIds.has(id))
      .map(([id, info]) => ({ id, info }))
  })

  const syncedLocalCount = createMemo(
    () => localRows().filter((r) => r.status !== 'unsynced').length,
  )
  const totalInDrive = createMemo(() => Object.keys(remoteMap()).length)

  return (
    <div class={styles.playlistBlock} data-testid="sync-drive-playlists">
      <p class={styles.stat}>
        <strong>{totalInDrive()}</strong>{' '}
        {totalInDrive() === 1 ? 'playlist' : 'playlists'} in Drive
        <Show when={localRows().length > 0}>
          {' · '}
          <strong>
            {syncedLocalCount()} of {localRows().length}
          </strong>{' '}
          from this device synced
        </Show>
        <Show when={syncedPlaylistsBusy()}>
          {' · '}
          <span class={styles.pickSize}>Checking…</span>
        </Show>
      </p>

      <Show
        when={localRows().length > 0 || driveOnlyRows().length > 0}
        fallback={
          <p class={styles.note}>
            No Karaoke Party playlists (.mpplay) yet. Create one in the{' '}
            <a class={styles.inlineLink} href="#/karaoke?playlists=1">
              Karaoke tab
            </a>{' '}
            and sync it here or from its card to load full sets on TV.
          </p>
        }
      >
        <div
          class={styles.pickList}
          role="list"
          aria-label="Karaoke playlists in Google Drive"
        >
          <For each={localRows()}>
            {({ pl, count, status }) => (
              <div class={styles.playlistRow} role="listitem">
                <div class={styles.playlistMeta}>
                  <span class={styles.pickTitle} title={pl.name}>
                    {pl.name}
                  </span>
                  <span class={styles.pickSize}>
                    {count} {count === 1 ? 'song' : 'songs'} ·{' '}
                    <span
                      class={
                        status === 'synced'
                          ? styles.statusOk
                          : styles.statusPending
                      }
                    >
                      {statusCopy(status)}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  class={styles.playlistSyncBtn}
                  disabled={count === 0}
                  onClick={() => setPendingSync(pl)}
                >
                  {actionCopy(status)}
                </button>
              </div>
            )}
          </For>

          <For each={driveOnlyRows()}>
            {({ info }) => (
              <div class={styles.playlistRow} role="listitem">
                <div class={styles.playlistMeta}>
                  <span class={styles.pickTitle} title={info.name}>
                    {info.name}
                  </span>
                  <span class={styles.pickSize}>
                    {info.songCount} {info.songCount === 1 ? 'song' : 'songs'} ·
                    In Drive only
                  </span>
                </div>
                <span class={styles.driveOnlyTag}>.mpplay</span>
              </div>
            )}
          </For>
        </div>
      </Show>

      <PlaylistSyncDialog
        playlist={pendingSync()}
        onClose={() => setPendingSync(null)}
      />
    </div>
  )
}
