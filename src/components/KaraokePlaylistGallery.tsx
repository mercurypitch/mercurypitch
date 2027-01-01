// ============================================================
// KaraokePlaylistGallery — collapsible cards of saved playlists
// shown above the session list in the Karaoke upload view.
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createSignal, For, onMount, Show } from 'solid-js'
import type { KaraokePlaylistRecord } from '@/db'
import { driveConnectFailureMessage, finishPendingDriveConnect, refreshSyncedPlaylists, syncedPlaylists, takePendingPlaylistSync, } from '@/db/services/playlist-drive-sync'
import { getAuthToken } from '@/db/services/user-service'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { karaokeNightPlaylistUrl } from '@/lib/karaoke-night-link'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { leaveFor } from '@/lib/page-leave'
import { createPersistedSignal } from '@/lib/storage'
import { driveState } from '@/stores/drive-sync-store'
import { createPlaylist, deletePlaylist, getPlaylistsReactive, initKaraokePlaylistStore, playlistSongCount, renamePlaylist, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { ConfirmDialog } from './ConfirmDialog'
import { CheckSmall, ChevronDown, ChevronUp, CloudCheck, CloudUpload, Download, Loader2, Pencil, Play, Playlist, Plus, SlidersHorizontal, StageCurtains, Trash2, X, } from './icons'
import { KARAOKE_NIGHT_PLAYLIST_TITLE, startPlaylistTitle, } from './karaoke-playlist-titles'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'
import { KaraokePlaylistEditor } from './KaraokePlaylistEditor'
import styles from './KaraokePlaylistGallery.module.css'
import { createPlaylistExportController } from './playlist-export-controller'
import { PlaylistExportDialog } from './PlaylistExportDialog'
import { PlaylistSyncDialog } from './PlaylistSyncDialog'

export interface KaraokePlaylistGalleryProps {
  onOpenSession?: (sessionId: string) => void
}

const PartySyncButton: Component<{
  playlist: KaraokePlaylistRecord
  synced: boolean
  disabled: boolean
  onClick: () => void
}> = (p) => (
  <button
    type="button"
    class={styles.syncPill}
    classList={{ [styles.syncPillSynced]: p.synced }}
    title={
      p.synced
        ? 'Synced to Google Drive for Karaoke Party TV. Click to update or check readiness.'
        : 'Sync this playlist to Google Drive for Karaoke Party TV'
    }
    aria-label={
      p.synced
        ? `Synced ${p.playlist.name} for Party TV`
        : `Sync ${p.playlist.name} to Drive for Party TV`
    }
    disabled={p.disabled}
    onClick={() => p.onClick()}
    data-testid={`playlist-party-sync-${p.playlist.id}`}
  >
    <Show when={p.synced} fallback={<CloudUpload size={14} />}>
      <CloudCheck size={14} />
    </Show>
    <span class={styles.syncPillLabel}>
      {p.synced ? 'Synced' : 'Party sync'}
    </span>
  </button>
)

export const KaraokePlaylistGallery: Component<KaraokePlaylistGalleryProps> = (
  props,
) => {
  let galleryRef: HTMLDivElement | undefined
  const playlists = () => getPlaylistsReactive()
  const [open, setOpen] = createPersistedSignal(
    'uvr-playlist-gallery-open',
    true,
  )
  const [editingId, setEditingId] = createSignal<string | null>(null)
  const [editName, setEditName] = createSignal('')
  const playlistExport = createPlaylistExportController()
  const exportTask = playlistExport.task
  // Which card has the full editor expanded below it.
  const [expandedId, setExpandedId] = createSignal<string | null>(null)
  // Playlist queued for deletion (drives the confirm modal).
  const [pendingDelete, setPendingDelete] =
    createSignal<KaraokePlaylistRecord | null>(null)
  // Playlist open in the Party TV Drive sync dialog (web only).
  const [pendingSync, setPendingSync] = createSignal<{
    playlist: KaraokePlaylistRecord
    autoSync?: boolean
    /** Why Google sent the singer back without a Drive, by its code. */
    refused?: string | null
  } | null>(null)
  /** The sentence for it, in the language of the moment. */
  const refusal = (): string | null => {
    const code = pendingSync()?.refused ?? null
    return code === null ? null : driveConnectFailureMessage(code)
  }

  onMount(() => {
    if (IS_NATIVE_BUILD) return
    const hash = window.location?.hash ?? ''
    const search = window.location?.search ?? ''
    const wantsPlaylists =
      hash.includes('playlists=1') || search.includes('playlists=1')
    if (wantsPlaylists) {
      setOpen(true)
      requestAnimationFrame(() => {
        galleryRef?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
    void (async () => {
      const connectResult = await finishPendingDriveConnect()
      // Only the page that Google has answered goes on. One that never came
      // back leaves its playlist behind, and a later visit, or a second tab,
      // must not start an upload nobody pressed for.
      const resumedId =
        connectResult === null ? null : takePendingPlaylistSync()
      if (resumedId !== null) {
        if (typeof initKaraokePlaylistStore === 'function') {
          await initKaraokePlaylistStore()
        }
        const match = getPlaylistsReactive().find((p) => p.id === resumedId)
        if (match !== undefined) {
          setOpen(true)
          const refused =
            connectResult !== null && 'ok' in connectResult && !connectResult.ok
              ? connectResult.error
              : null
          setPendingSync({
            playlist: match,
            autoSync: refused === null && driveState() === 'connected',
            refused,
          })
        }
      }
      if (getAuthToken() !== null) {
        void refreshSyncedPlaylists()
      }
    })()
  })

  const confirmDelete = () => {
    const pl = pendingDelete()
    if (pl) void deletePlaylist(pl.id)
    setPendingDelete(null)
  }

  const handleExport = (playlist: KaraokePlaylistRecord) => {
    void playlistExport.start({
      playlistId: playlist.id,
      playlistName: playlist.name,
      songCount: playlistSongCount(playlist),
    })
  }

  const singerNames = (pl: KaraokePlaylistRecord) => {
    const names = new Set<string>()
    for (const it of pl.items) {
      const n = it.singerName?.trim()
      if (n !== undefined && n !== '') names.add(n)
    }
    return [...names]
  }

  const handleRename = (id: string) => {
    const name = editName().trim()
    if (name !== '') void renamePlaylist(id, name)
    setEditingId(null)
  }

  const handleCreate = () => {
    void createPlaylist(KARAOKE_PLAYLISTS.newName).then((pl) => {
      // Drop straight into inline rename so the user names it immediately.
      setEditingId(pl.id)
      setEditName(pl.name)
    })
  }

  const hasPlaylists = createMemo(() => playlists().length > 0)

  return (
    <div ref={galleryRef} class={styles.gallery}>
      <div class={styles.sectionHeader}>
        <button
          type="button"
          class={styles.sectionToggle}
          aria-expanded={open()}
          onClick={() => setOpen(!open())}
        >
          <span class={styles.sectionTitle}>
            {KARAOKE_PLAYLISTS.title}
            <span class={styles.badge}>{playlists().length}</span>
          </span>
          <Show when={open()} fallback={<ChevronDown size={18} />}>
            <ChevronUp />
          </Show>
        </button>
        <Show when={hasPlaylists()}>
          <button
            type="button"
            class={styles.createPlaylistBtn}
            aria-label={KARAOKE_PLAYLISTS.addTip}
            title={KARAOKE_PLAYLISTS.addTip}
            onClick={handleCreate}
          >
            <Plus size={14} />
            <span>{KARAOKE_PLAYLISTS.add}</span>
          </button>
        </Show>
      </div>

      <Show when={open()}>
        <Show
          when={hasPlaylists()}
          fallback={
            <div class="empty-state empty-state-compact">
              <span class="empty-icon">
                <Playlist />
              </span>
              <h3>{KARAOKE_PLAYLISTS.none}</h3>
              <p>{KARAOKE_PLAYLISTS.noneText}</p>
              <button class="primary-btn" onClick={handleCreate}>
                <Plus /> {KARAOKE_PLAYLISTS.create}
              </button>
            </div>
          }
        >
          <div class={styles.cards}>
            <For each={playlists()}>
              {(pl) => (
                <div class={styles.cardWrap}>
                  <div
                    class={styles.card}
                    classList={{
                      [styles.cardExpanded]: expandedId() === pl.id,
                    }}
                  >
                    <div class={styles.cardMain}>
                      <Show
                        when={editingId() === pl.id}
                        fallback={
                          <div class={styles.cardName} title={pl.name}>
                            {pl.name}
                          </div>
                        }
                      >
                        <input
                          class={styles.editInput}
                          value={editName()}
                          onInput={(e) => setEditName(e.currentTarget.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRename(pl.id)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          ref={(el) => setTimeout(() => el.focus(), 0)}
                        />
                      </Show>
                      <div class={styles.cardMeta}>
                        <span>
                          {withSlots(
                            KARAOKE_PLAYLISTS.songs(
                              playlistSongCount(pl),
                              slots('n'),
                            ),
                            { n: () => playlistSongCount(pl) },
                          )}
                        </span>
                        <Show when={singerNames(pl).length > 0}>
                          <span class={styles.metaDot}>·</span>
                          <span
                            class={styles.singers}
                            title={singerNames(pl).join(', ')}
                          >
                            {singerNames(pl).join(', ')}
                          </span>
                        </Show>
                      </div>
                    </div>

                    <div class={styles.cardActions}>
                      <Show
                        when={editingId() === pl.id}
                        fallback={
                          <>
                            <button
                              class={`${styles.iconBtn} ${styles.playBtn}`}
                              title={startPlaylistTitle()}
                              disabled={playlistSongCount(pl) === 0}
                              onClick={() => startPlaylist(pl.id)}
                            >
                              <Play />
                            </button>
                            {/* The web's alone. A plain conditional on the
                                constant, so a native build folds the button
                                and its navigation away (a Show would keep
                                them): karaoke-playlist-titles.ts. */}
                            {IS_NATIVE_BUILD ? null : (
                              <button
                                class={`${styles.iconBtn} ${styles.playBtn}`}
                                title={KARAOKE_NIGHT_PLAYLIST_TITLE}
                                disabled={playlistSongCount(pl) === 0}
                                onClick={() =>
                                  leaveFor(karaokeNightPlaylistUrl(pl.id))
                                }
                              >
                                <StageCurtains size={13} />
                              </button>
                            )}
                            {IS_NATIVE_BUILD ? null : (
                              <PartySyncButton
                                playlist={pl}
                                synced={syncedPlaylists()[pl.id] !== undefined}
                                disabled={playlistSongCount(pl) === 0}
                                onClick={() => setPendingSync({ playlist: pl })}
                              />
                            )}
                            {/* The web's alone too. The export ends in a
                                download link on a blob URL, and no native
                                WebView saves one: iOS cancels the navigation
                                and Android has no download listener, so the
                                ZIP would be built and go nowhere. The app
                                exports nothing else in V1 either (plan S8,
                                "Out of V1"). */}
                            {IS_NATIVE_BUILD ? null : (
                              <button
                                class={styles.iconBtn}
                                title={
                                  exportTask()?.playlistId === pl.id
                                    ? 'Exporting playlist…'
                                    : 'Export this playlist + its songs (singers, groups) to a ZIP'
                                }
                                aria-label={
                                  exportTask()?.playlistId === pl.id
                                    ? `Exporting ${pl.name}`
                                    : `Export ${pl.name}`
                                }
                                aria-busy={
                                  exportTask()?.playlistId === pl.id &&
                                  exportTask()?.status === 'running'
                                    ? true
                                    : undefined
                                }
                                disabled={
                                  playlistSongCount(pl) === 0 ||
                                  exportTask() !== null
                                }
                                onClick={() => handleExport(pl)}
                              >
                                <Show
                                  when={exportTask()?.playlistId === pl.id}
                                  fallback={<Download />}
                                >
                                  <Loader2 />
                                </Show>
                              </button>
                            )}
                            <button
                              class={styles.iconBtn}
                              classList={{
                                [styles.iconBtnActive]: expandedId() === pl.id,
                              }}
                              title={KARAOKE_PLAYLISTS.edit}
                              onClick={() =>
                                setExpandedId(
                                  expandedId() === pl.id ? null : pl.id,
                                )
                              }
                            >
                              <SlidersHorizontal />
                            </button>
                            <button
                              class={styles.iconBtn}
                              title={KARAOKE_PLAYLISTS.rename}
                              onClick={() => {
                                setEditingId(pl.id)
                                setEditName(pl.name)
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              class={styles.iconBtn}
                              title={KARAOKE_PLAYLISTS.delete}
                              onClick={() => setPendingDelete(pl)}
                            >
                              <Trash2 />
                            </button>
                          </>
                        }
                      >
                        <button
                          class={styles.iconBtn}
                          title={KARAOKE_PLAYLISTS.save}
                          onClick={() => handleRename(pl.id)}
                        >
                          <CheckSmall size={16} />
                        </button>
                        <button
                          class={styles.iconBtn}
                          title={KARAOKE_PLAYLISTS.cancel}
                          onClick={() => setEditingId(null)}
                        >
                          <X />
                        </button>
                      </Show>
                    </div>
                  </div>

                  <Show when={expandedId() === pl.id}>
                    <div class={styles.editorWrap}>
                      <KaraokePlaylistEditor playlistId={pl.id} />
                    </div>
                  </Show>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>

      <ConfirmDialog
        open={pendingDelete() !== null}
        title={KARAOKE_PLAYLISTS.deleteTitle}
        message={withSlots(KARAOKE_PLAYLISTS.deleteText(slots('playlist')), {
          playlist: () => <strong>{pendingDelete()?.name}</strong>,
        })}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
      {IS_NATIVE_BUILD ? null : (
        <>
          <PlaylistExportDialog
            open={exportTask() !== null}
            playlistName={exportTask()?.playlistName ?? ''}
            songCount={exportTask()?.songCount ?? 0}
            progress={exportTask()?.progress ?? 0}
            status={exportTask()?.status ?? 'running'}
            onClose={playlistExport.close}
          />
          <PlaylistSyncDialog
            playlist={pendingSync()?.playlist ?? null}
            autoSyncOnOpen={pendingSync()?.autoSync === true}
            initialError={refusal()}
            onClose={() => setPendingSync(null)}
            onOpenSession={props.onOpenSession}
          />
        </>
      )}
    </div>
  )
}
