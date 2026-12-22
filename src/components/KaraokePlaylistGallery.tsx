// ============================================================
// KaraokePlaylistGallery — collapsible cards of saved playlists
// shown above the session list in the Karaoke upload view.
// ============================================================

import type { Component } from 'solid-js'
import { createMemo, createSignal, For, Show } from 'solid-js'
import type { KaraokePlaylistRecord } from '@/db'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { karaokeNightPlaylistUrl } from '@/lib/karaoke-night-link'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { createPersistedSignal } from '@/lib/storage'
import { createPlaylist, deletePlaylist, getPlaylistsReactive, renamePlaylist, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { getGroupsReactive } from '@/stores/uvr-store'
import { ConfirmDialog } from './ConfirmDialog'
import { CheckSmall, ChevronDown, ChevronUp, Download, Loader2, Pencil, Play, Playlist, Plus, SlidersHorizontal, StageCurtains, Trash2, X, } from './icons'
import { KARAOKE_NIGHT_PLAYLIST_TITLE, startPlaylistTitle, } from './karaoke-playlist-titles'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'
import { KaraokePlaylistEditor } from './KaraokePlaylistEditor'
import styles from './KaraokePlaylistGallery.module.css'
import { createPlaylistExportController } from './playlist-export-controller'
import { PlaylistExportDialog } from './PlaylistExportDialog'

export const KaraokePlaylistGallery: Component = () => {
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

  const confirmDelete = () => {
    const pl = pendingDelete()
    if (pl) void deletePlaylist(pl.id)
    setPendingDelete(null)
  }

  const groupSize = (gid: string) =>
    getGroupsReactive().find((g) => g.id === gid)?.sessionIds.length ?? 0

  // Total playable songs (groups expand to their members).
  const songCount = (pl: KaraokePlaylistRecord) =>
    pl.items.reduce(
      (n, it) => n + (it.kind === 'group' ? groupSize(it.refId) : 1),
      0,
    )

  const handleExport = (playlist: KaraokePlaylistRecord) => {
    void playlistExport.start({
      playlistId: playlist.id,
      playlistName: playlist.name,
      songCount: songCount(playlist),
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
    <div class={styles.gallery}>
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
                            KARAOKE_PLAYLISTS.songs(songCount(pl), slots('n')),
                            { n: () => songCount(pl) },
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
                              disabled={pl.items.length === 0}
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
                                disabled={pl.items.length === 0}
                                onClick={() =>
                                  window.location.assign(
                                    karaokeNightPlaylistUrl(pl.id),
                                  )
                                }
                              >
                                <StageCurtains size={13} />
                              </button>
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
                                  pl.items.length === 0 || exportTask() !== null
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
        <PlaylistExportDialog
          open={exportTask() !== null}
          playlistName={exportTask()?.playlistName ?? ''}
          songCount={exportTask()?.songCount ?? 0}
          progress={exportTask()?.progress ?? 0}
          status={exportTask()?.status ?? 'running'}
          onClose={playlistExport.close}
        />
      )}
    </div>
  )
}
