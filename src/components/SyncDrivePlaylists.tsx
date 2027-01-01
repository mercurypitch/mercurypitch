// ============================================================
// SyncDrivePlaylists — `.mpplay` karaoke playlist sync state
// inside Settings -> Sync -> Google Drive (web only).
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createSignal, For, onMount, Show } from 'solid-js'
import type { KaraokePlaylistRecord } from '@/db'
import type { SyncedPlaylistInfo } from '@/db/services/playlist-drive-sync'
import { refreshSyncedPlaylists, syncedPlaylists, syncedPlaylistsBusy, syncedPlaylistsLoaded, } from '@/db/services/playlist-drive-sync'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { getPlaylistsReactive, initKaraokePlaylistStore, playlistSongCount, } from '@/stores/karaoke-playlist-store'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'
import { PlaylistSyncDialog } from './PlaylistSyncDialog'
import { SETTINGS_SYNC } from './settings-sync.messages'
import { countInBold } from './settings-sync-lines'
import styles from './SyncSettings.module.css'

type LocalSyncStatus = 'synced' | 'stale' | 'unsynced'

/** What a playlist's file is called where its name holds no letter that a file
 *  can (playlistFileSlug): data in the singer's Drive, in English for good. */
const UNNAMED = 'Karaoke playlist'

const shownPlaylist = (name: string): string =>
  name === UNNAMED ? SETTINGS_SYNC.unnamedPlaylist : name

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
        {countInBold(SETTINGS_SYNC.playlists, totalInDrive())}
        <Show when={localRows().length > 0}>
          {' · '}
          {withSlots(SETTINGS_SYNC.playlistsSynced(slots('count')), {
            count: () => (
              <strong>
                {SETTINGS_SYNC.playlistsCount(syncedLocalCount(), {
                  total: localRows().length,
                })}
              </strong>
            ),
          })}
        </Show>
        <Show when={syncedPlaylistsBusy()}>
          {' · '}
          <span class={styles.pickSize}>{SETTINGS_SYNC.checking}</span>
        </Show>
      </p>

      <Show
        when={localRows().length > 0 || driveOnlyRows().length > 0}
        fallback={
          <p class={styles.note}>
            {withSlots(SETTINGS_SYNC.noPlaylists(slots('karaoke')), {
              karaoke: () => (
                <a class={styles.inlineLink} href="#/karaoke?playlists=1">
                  {SETTINGS_SYNC.karaokeTab}
                </a>
              ),
            })}
          </p>
        }
      >
        <div
          class={styles.pickList}
          role="list"
          aria-label={SETTINGS_SYNC.playlistsInDrive}
        >
          <For each={localRows()}>
            {({ pl, count, status }) => (
              <div class={styles.playlistRow} role="listitem">
                <div class={styles.playlistMeta}>
                  <span class={styles.pickTitle} title={pl.name}>
                    {pl.name}
                  </span>
                  <span class={styles.pickSize}>
                    {`${KARAOKE_PLAYLISTS.songs(count)} · `}
                    <span
                      class={
                        status === 'synced'
                          ? styles.statusOk
                          : styles.statusPending
                      }
                    >
                      {SETTINGS_SYNC.playlistIs(status)}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  class={styles.playlistSyncBtn}
                  disabled={count === 0}
                  onClick={() => setPendingSync(pl)}
                >
                  {SETTINGS_SYNC.syncPlaylist(status)}
                </button>
              </div>
            )}
          </For>

          <For each={driveOnlyRows()}>
            {({ info }) => (
              <div class={styles.playlistRow} role="listitem">
                <div class={styles.playlistMeta}>
                  <span
                    class={styles.pickTitle}
                    title={shownPlaylist(info.name)}
                  >
                    {shownPlaylist(info.name)}
                  </span>
                  <span class={styles.pickSize}>
                    {`${KARAOKE_PLAYLISTS.songs(info.songCount)} · ${SETTINGS_SYNC.playlistIs('remote')}`}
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
