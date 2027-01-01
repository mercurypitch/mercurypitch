// ============================================================
// KaraokePlaylistEditor — edit one playlist (items, singers, add controls)
// ============================================================
//
// Extracted from KaraokePlaylistSidebar so the same editor can be reused both
// in the Stem Mixer left sidebar and inline in the Karaoke upload-view gallery.
//
// How a playlist runs is the web's alone: the play mode, the shuffles, and
// each singer's vocal level and key. A native build sings a playlist's first
// song in the Karaoke room and ends the playlist there (UvrPanel.tsx, the
// block under useKaraokePlaylistRunner), so none of them reaches a song. Each
// sits behind a plain conditional on the build constant, which folds it and
// its store calls out of a native bundle (a Show would keep them). What a
// phone can use stays: the order, the singers, what is in the list, and a
// start button that says what it starts (karaoke-playlist-titles.ts).

import type { Component } from 'solid-js'
import { createEffect, createSignal, For, Index, Show } from 'solid-js'
import { EntryKeyStepper } from '@/components/key-shift/EntryKeyStepper'
import type { KaraokePlaylistItem, KaraokePlaylistRecord } from '@/db'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { shownGroupName, shownSongName } from '@/lib/saved-names'
import { createPersistedSignal } from '@/lib/storage'
import { addItem, getPlaylistsReactive, playlistSongCount, removeItem, reorderItems, setItemKeyShift, setItemShuffleWithinGroup, setItemSinger, setItemVocalVolume, setPlaylistPlayMode, setPlaylistShuffleOrder, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
import { addSessionToGroup, getAllUvrSessionsReactive, getGroupsReactive, removeSessionFromGroup, } from '@/stores/uvr-store'
import { CheckSmall, ChevronDown, ChevronUp, Play, X } from './icons'
import { startPlaylistLabel } from './karaoke-playlist-titles'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'
import styles from './KaraokePlaylistSidebar.module.css'
import { askToEndList } from './tonight/tonight-stage'

interface KaraokePlaylistEditorProps {
  playlistId: string
}

export const KaraokePlaylistEditor: Component<KaraokePlaylistEditorProps> = (
  props,
) => {
  const groups = () => getGroupsReactive()
  const sessions = () => getAllUvrSessionsReactive()
  const playlist = () =>
    getPlaylistsReactive().find((p) => p.id === props.playlistId)

  // 'pills' (click-to-toggle badges) or 'list' (dropdowns). Persisted.
  const [addView, setAddView] = createPersistedSignal<'pills' | 'list'>(
    'km-add-view',
    'pills',
  )
  const [groupSelectVal, setGroupSelectVal] = createSignal('')
  const [songSelectVal, setSongSelectVal] = createSignal('')
  const [compactItems, setCompactItems] = createPersistedSignal(
    'km-compact-items',
    false,
  )
  const [addOpen, setAddOpen] = createPersistedSignal('km-add-open', true)
  // When set, clicking a song pill adds/removes that song to/from this group
  // (a group already in the playlist) instead of adding it as a standalone item.
  const [targetGroupId, setTargetGroupId] = createSignal<string | null>(null)

  // An entry outlives its song: a deleted one leaves the entry behind.
  const sessionTitle = (sid: string) => {
    const name = sessions().find((s) => s.sessionId === sid)?.originalFile?.name
    return name === undefined
      ? KARAOKE_PLAYLISTS.unknownSong
      : shownSongName(name)
  }
  const groupInfo = (gid: string) => groups().find((g) => g.id === gid)

  const itemLabel = (item: KaraokePlaylistItem): string => {
    if (item.kind === 'session') return sessionTitle(item.refId)
    const g = groupInfo(item.refId)
    return g
      ? `${shownGroupName(g.name)} (${g.sessionIds.length})`
      : KARAOKE_PLAYLISTS.unknownGroup
  }

  const handleAddGroup = (gid: string) => {
    if (gid === '') return
    void addItem(props.playlistId, {
      kind: 'group',
      refId: gid,
      singerName: groupInfo(gid)?.name,
    })
  }
  const handleAddSession = (sid: string) => {
    if (sid === '') return
    void addItem(props.playlistId, { kind: 'session', refId: sid })
  }

  const groupItem = (pl: KaraokePlaylistRecord, gid: string) =>
    pl.items.find((it) => it.kind === 'group' && it.refId === gid)
  const sessionItem = (pl: KaraokePlaylistRecord, sid: string) =>
    pl.items.find((it) => it.kind === 'session' && it.refId === sid)

  const toggleGroup = (pl: KaraokePlaylistRecord, gid: string) => {
    const existing = groupItem(pl, gid)
    if (existing) void removeItem(pl.id, existing.id)
    else
      void addItem(pl.id, {
        kind: 'group',
        refId: gid,
        singerName: groupInfo(gid)?.name,
      })
  }
  const toggleSession = (pl: KaraokePlaylistRecord, sid: string) => {
    const existing = sessionItem(pl, sid)
    if (existing) void removeItem(pl.id, existing.id)
    else void addItem(pl.id, { kind: 'session', refId: sid })
  }

  // Groups currently in the playlist (valid "add songs into" targets).
  const playlistGroups = (pl: KaraokePlaylistRecord) =>
    pl.items
      .filter((it) => it.kind === 'group')
      .map((it) => groupInfo(it.refId))
      .filter((g): g is NonNullable<typeof g> => g !== undefined)

  const sessionInGroup = (gid: string, sid: string) =>
    groupInfo(gid)?.sessionIds.includes(sid) ?? false

  const toggleSessionInGroup = (gid: string, sid: string) => {
    const change = sessionInGroup(gid, sid)
      ? removeSessionFromGroup(sid)
      : addSessionToGroup(sid, gid)
    void change.catch(() =>
      showNotification(KARAOKE_PLAYLISTS.groupNotUpdated, 'error'),
    )
  }

  // Resolve the active song-target, ignoring a stale group no longer present.
  const effectiveTarget = (pl: KaraokePlaylistRecord): string | null => {
    const tg = targetGroupId()
    if (tg === null) return null
    return pl.items.some((it) => it.kind === 'group' && it.refId === tg)
      ? tg
      : null
  }
  const songPillActive = (pl: KaraokePlaylistRecord, sid: string) => {
    const tg = effectiveTarget(pl)
    return tg !== null
      ? sessionInGroup(tg, sid)
      : sessionItem(pl, sid) !== undefined
  }
  const onSongPillClick = (pl: KaraokePlaylistRecord, sid: string) => {
    const tg = effectiveTarget(pl)
    if (tg !== null) toggleSessionInGroup(tg, sid)
    else toggleSession(pl, sid)
  }

  return (
    <Show when={playlist()}>
      {(pl) => (
        <div class={styles.section}>
          {/* The web's alone: see the header. */}
          {IS_NATIVE_BUILD ? null : (
            <>
              <label class={styles.shuffleRow}>
                <input
                  type="checkbox"
                  checked={pl().playMode === 'roundRobin'}
                  onChange={(e) =>
                    void setPlaylistPlayMode(
                      pl().id,
                      e.currentTarget.checked ? 'roundRobin' : 'sequential',
                    )
                  }
                />
                Round-robin turns
                <span class={styles.shuffleHint}>
                  (one song per group/turn)
                </span>
              </label>
              <label class={styles.shuffleRow}>
                <input
                  type="checkbox"
                  checked={pl().shuffleOrder ?? false}
                  onChange={(e) =>
                    void setPlaylistShuffleOrder(
                      pl().id,
                      e.currentTarget.checked,
                    )
                  }
                />
                {pl().playMode === 'roundRobin'
                  ? 'Shuffle turn order each round'
                  : 'Shuffle song order'}
              </label>
            </>
          )}

          {/* Items */}
          <Show when={pl().items.length > 0}>
            <div class={styles.itemsHeader}>
              {/* Every change here commits to the store as it happens; say
                  so once, instead of leaving people hunting for a Save
                  button that does not exist (owner testing). */}
              <span class={styles.autoSaveHint}>
                {KARAOKE_PLAYLISTS.autoSave}
              </span>
              <span class={styles.itemsHeaderLabel}>
                {withSlots(KARAOKE_PLAYLISTS.inPlaylist(slots('n')), {
                  n: () => pl().items.length,
                })}
              </span>
              <button
                class={styles.viewToggle}
                title={
                  compactItems()
                    ? IS_NATIVE_BUILD
                      ? KARAOKE_PLAYLISTS.detailedTip
                      : 'Show reorder & shuffle controls'
                    : KARAOKE_PLAYLISTS.compactTip
                }
                onClick={() => setCompactItems(!compactItems())}
              >
                {compactItems()
                  ? KARAOKE_PLAYLISTS.detailed
                  : KARAOKE_PLAYLISTS.compact}
              </button>
            </div>
          </Show>
          <div class={styles.itemsList}>
            <Index
              each={pl().items}
              fallback={<p class={styles.empty}>{KARAOKE_PLAYLISTS.empty}</p>}
            >
              {(item, i) => {
                // <Index>, not <For>: a store commit replaces item objects,
                // and <For> (reference-keyed) then recreates EVERY row —
                // which tore the DOM out from under a pointer mid-gesture
                // (owner: touching a second singer's slider relaid the
                // cards out and dropped the thumb). Index keeps rows
                // position-stable and streams value changes through the
                // `item()` accessor instead.
                //
                // The vocal slider still must not commit per input event —
                // store churn per pixel is waste — so the drag is tracked
                // locally and persisted once on release, same
                // commit-on-done idea as the singer input's onChange.
                const [vocalDrag, setVocalDrag] = createSignal<number | null>(
                  null,
                )
                // A position-stable row outlives its item: clear the local
                // drag when another item slides under this row (reorder or
                // removal), and once the committed value round-trips from
                // the store — clearing at commit time would snap the thumb
                // to the stale stored value for the async beat (#346).
                createEffect(() => {
                  void item().id
                  setVocalDrag(null)
                })
                createEffect(() => {
                  const stored = Math.round((item().vocalVolume ?? 0) * 100)
                  if (vocalDrag() !== null && stored === vocalDrag()) {
                    setVocalDrag(null)
                  }
                })
                const vocalPct = (): number =>
                  vocalDrag() ?? Math.round((item().vocalVolume ?? 0) * 100)
                return (
                  <div
                    class={styles.itemRow}
                    classList={{
                      [styles.itemRowCompact]: compactItems(),
                      [styles.itemRowTarget]:
                        item().kind === 'group' &&
                        targetGroupId() === item().refId,
                    }}
                  >
                    <Show when={!compactItems()}>
                      <div class={styles.itemReorder}>
                        <button
                          class={styles.iconBtn}
                          title={KARAOKE_PLAYLISTS.moveUp}
                          disabled={i === 0}
                          onClick={() => void reorderItems(pl().id, i, i - 1)}
                        >
                          <ChevronUp />
                        </button>
                        <button
                          class={styles.iconBtn}
                          title={KARAOKE_PLAYLISTS.moveDown}
                          disabled={i === pl().items.length - 1}
                          onClick={() => void reorderItems(pl().id, i, i + 1)}
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                    </Show>

                    <div class={styles.itemMain}>
                      <Show
                        when={item().kind === 'group'}
                        fallback={
                          <div class={styles.itemLabel}>
                            <span class={styles.itemKind}>
                              {KARAOKE_PLAYLISTS.songTag}
                            </span>
                            {itemLabel(item())}
                          </div>
                        }
                      >
                        <button
                          class={styles.itemLabelBtn}
                          classList={{
                            [styles.itemLabelBtnActive]:
                              targetGroupId() === item().refId,
                          }}
                          title={
                            targetGroupId() === item().refId
                              ? KARAOKE_PLAYLISTS.groupPicked
                              : KARAOKE_PLAYLISTS.pickGroup
                          }
                          onClick={() =>
                            setTargetGroupId(
                              targetGroupId() === item().refId
                                ? null
                                : item().refId,
                            )
                          }
                        >
                          <span
                            class={`${styles.itemKind} ${styles.kindGroup}`}
                          >
                            {KARAOKE_PLAYLISTS.groupTag}
                          </span>
                          {itemLabel(item())}
                        </button>
                      </Show>
                      <input
                        class={styles.singerInput}
                        placeholder={
                          item().kind === 'group'
                            ? KARAOKE_PLAYLISTS.groupSinger
                            : KARAOKE_PLAYLISTS.singer
                        }
                        value={item().singerName ?? ''}
                        onChange={(e) =>
                          void setItemSinger(
                            pl().id,
                            item().id,
                            e.currentTarget.value,
                          )
                        }
                      />
                      {/* The web's alone: see the header. */}
                      {IS_NATIVE_BUILD ? null : (
                        <>
                          <Show
                            when={item().kind === 'group' && !compactItems()}
                          >
                            <label class={styles.shuffleWithin}>
                              <input
                                type="checkbox"
                                checked={item().shuffleWithinGroup ?? false}
                                onChange={(e) =>
                                  void setItemShuffleWithinGroup(
                                    pl().id,
                                    item().id,
                                    e.currentTarget.checked,
                                  )
                                }
                              />
                              Shuffle within group
                            </label>
                          </Show>
                          <Show when={!compactItems()}>
                            <div
                              class={styles.vocalPref}
                              title="This singer's backing-vocal level, pre-applied to every song of this entry before it starts"
                            >
                              <span class={styles.vocalPrefLabel}>Vocals</span>
                              <input
                                data-testid="vocal-pref-slider"
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                value={vocalPct()}
                                onInput={(e) =>
                                  setVocalDrag(Number(e.currentTarget.value))
                                }
                                onChange={(e) => {
                                  // Read BEFORE any state change: resetting the
                                  // drag signal re-asserts the value binding from
                                  // the (stale) stored item synchronously, which
                                  // would clobber currentTarget.value to the old
                                  // level — the #346 snap-back-and-commit-old bug.
                                  const pct = Number(e.currentTarget.value)
                                  setVocalDrag(pct)
                                  void setItemVocalVolume(
                                    pl().id,
                                    item().id,
                                    pct / 100,
                                  )
                                  // The drag clears itself once the committed
                                  // value round-trips (effect above) — clearing
                                  // now would snap the thumb for the async beat.
                                }}
                              />
                              <span class={styles.vocalPrefValue}>
                                {vocalDrag() !== null
                                  ? `${vocalDrag()}%`
                                  : item().vocalVolume !== undefined
                                    ? `${Math.round((item().vocalVolume ?? 0) * 100)}%`
                                    : 'default'}
                              </span>
                              <Show when={item().vocalVolume !== undefined}>
                                <button
                                  class={styles.vocalPrefClear}
                                  title="Use the stage's default vocal mix"
                                  onClick={() =>
                                    void setItemVocalVolume(
                                      pl().id,
                                      item().id,
                                      undefined,
                                    )
                                  }
                                >
                                  <X />
                                </button>
                              </Show>
                            </div>
                            <EntryKeyStepper
                              value={item().keyShift}
                              onChange={(keyShift) =>
                                void setItemKeyShift(
                                  pl().id,
                                  item().id,
                                  keyShift,
                                )
                              }
                            />
                          </Show>
                        </>
                      )}
                    </div>

                    <button
                      class={styles.iconBtn}
                      title={KARAOKE_PLAYLISTS.remove}
                      onClick={() => void removeItem(pl().id, item().id)}
                    >
                      <X />
                    </button>
                  </div>
                )
              }}
            </Index>
          </div>

          {/* Add controls */}
          <div class={styles.addControls}>
            <div class={styles.addHeader}>
              <button
                class={styles.addHeaderTitle}
                onClick={() => setAddOpen(!addOpen())}
              >
                <Show when={addOpen()} fallback={<ChevronDown size={16} />}>
                  <ChevronUp />
                </Show>
                {KARAOKE_PLAYLISTS.addTitle}
              </button>
              <Show when={addOpen()}>
                <button
                  class={styles.viewToggle}
                  title={
                    addView() === 'pills'
                      ? KARAOKE_PLAYLISTS.dropdownsTip
                      : KARAOKE_PLAYLISTS.pillsTip
                  }
                  onClick={() =>
                    setAddView(addView() === 'pills' ? 'list' : 'pills')
                  }
                >
                  {addView() === 'pills'
                    ? KARAOKE_PLAYLISTS.dropdowns
                    : KARAOKE_PLAYLISTS.pills}
                </button>
              </Show>
            </div>

            <Show when={addOpen()}>
              <Show
                when={addView() === 'pills'}
                fallback={
                  <>
                    <Show when={groups().length > 0}>
                      <select
                        class={styles.select}
                        value={groupSelectVal()}
                        onChange={(e) => {
                          handleAddGroup(e.currentTarget.value)
                          setGroupSelectVal('')
                        }}
                      >
                        <option value="">{KARAOKE_PLAYLISTS.addGroup}</option>
                        <For each={groups()}>
                          {(g) => (
                            <option value={g.id}>
                              {shownGroupName(g.name)} ({g.sessionIds.length})
                            </option>
                          )}
                        </For>
                      </select>
                    </Show>

                    <select
                      class={styles.select}
                      value={songSelectVal()}
                      onChange={(e) => {
                        handleAddSession(e.currentTarget.value)
                        setSongSelectVal('')
                      }}
                    >
                      <option value="">{KARAOKE_PLAYLISTS.addSong}</option>
                      <For each={sessions()}>
                        {(s) => (
                          <option value={s.sessionId}>
                            {shownSongName(s.originalFile?.name)}
                          </option>
                        )}
                      </For>
                    </select>
                  </>
                }
              >
                {/* Pill view — click to add, click again to remove */}
                <Show when={groups().length > 0}>
                  <div class={styles.pillSection}>
                    <span class={styles.pillSectionLabel}>
                      {KARAOKE_PLAYLISTS.groupsHeading}
                    </span>
                    <div class={styles.pills}>
                      <For each={groups()}>
                        {(g) => (
                          <button
                            class={styles.pill}
                            classList={{
                              [styles.pillActive]:
                                groupItem(pl(), g.id) !== undefined,
                            }}
                            title={`${shownGroupName(g.name)} (${g.sessionIds.length})`}
                            onClick={() => toggleGroup(pl(), g.id)}
                          >
                            <Show when={groupItem(pl(), g.id)}>
                              <CheckSmall size={13} />
                            </Show>
                            <span class={styles.pillName}>
                              {shownGroupName(g.name)}
                            </span>
                            <span class={styles.pillCount}>
                              {g.sessionIds.length}
                            </span>
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </Show>

                <Show
                  when={sessions().length > 0}
                  fallback={
                    <p class={styles.empty}>{KARAOKE_PLAYLISTS.noSongs}</p>
                  }
                >
                  <div class={styles.pillSection}>
                    <div class={styles.pillSectionHead}>
                      <span class={styles.pillSectionLabel}>
                        {KARAOKE_PLAYLISTS.songsHeading}
                      </span>
                      <Show
                        when={effectiveTarget(pl()) !== null}
                        fallback={
                          <Show when={playlistGroups(pl()).length > 0}>
                            <span class={styles.targetHint}>
                              {KARAOKE_PLAYLISTS.pickHint}
                            </span>
                          </Show>
                        }
                      >
                        <span class={styles.targetHintActive}>
                          {withSlots(
                            KARAOKE_PLAYLISTS.addingInto(slots('group')),
                            {
                              group: () =>
                                shownGroupName(
                                  groupInfo(effectiveTarget(pl())!)?.name ?? '',
                                ),
                            },
                          )}
                        </span>
                      </Show>
                    </div>
                    <div class={styles.pills}>
                      <For each={sessions()}>
                        {(s) => (
                          <button
                            class={styles.pill}
                            classList={{
                              [styles.pillActive]: songPillActive(
                                pl(),
                                s.sessionId,
                              ),
                            }}
                            title={shownSongName(s.originalFile?.name)}
                            onClick={() => onSongPillClick(pl(), s.sessionId)}
                          >
                            <Show when={songPillActive(pl(), s.sessionId)}>
                              <CheckSmall size={13} />
                            </Show>
                            <span class={styles.pillName}>
                              {shownSongName(s.originalFile?.name)}
                            </span>
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </Show>
              </Show>
            </Show>
          </div>

          <button
            class={styles.startBtn}
            disabled={playlistSongCount(pl()) === 0}
            onClick={() => askToEndList(() => startPlaylist(pl().id))}
          >
            <Play /> {startPlaylistLabel()}
          </button>
        </div>
      )}
    </Show>
  )
}
