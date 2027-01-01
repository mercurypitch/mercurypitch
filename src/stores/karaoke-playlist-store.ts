// ============================================================
// Karaoke Playlist Store — persisted set lists + playback transport
// ============================================================
//
// A playlist is a saved, reusable set list built from session groups and/or
// individual sessions, with an optional singer per entry and shuffle options.
// At play time the playlist is expanded into a flat queue and stepped through
// by the StemMixer (overlay → countdown → play → score → next → summary).

import { createSignal } from 'solid-js'
import type { KaraokePlaylistItem, KaraokePlaylistRecord } from '@/db'
import { getDb } from '@/db'
import { recordActivity } from '@/db/services/user-activity-service'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { IS_DEV } from '@/lib/defaults'
import { clampKeyShift } from '@/lib/key-shift/key-shift'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessions, getAllUvrSessionsReactive, getGroupsReactive, getUvrSession, } from '@/stores/uvr-store'

// ── Types ──────────────────────────────────────────────────────

/** One resolved, playable song in the flattened playback queue. */
export interface QueueEntry {
  sessionId: string
  songTitle: string
  groupName?: string
  singerName?: string
  /** The entry's preferred vocal-stem level (0–1), applied at song start. */
  vocalVolume?: number
  /** The entry's key in semitones; unset = the song's own remembered key. */
  keyShift?: number
  /** The playlist entry this song came from, so a key change can go back to it. */
  itemId: string
  itemKind: KaraokePlaylistItem['kind']
}

export type KaraokePhase =
  | 'idle'
  | 'ready'
  | 'countdown'
  | 'playing'
  | 'scoring'
  | 'summary'

/** Mirrors the StemMixer MicScore shape (structurally assignable). */
export interface KaraokeSongScore {
  totalNotes: number
  matchedNotes: number
  accuracyPct: number
  avgCentsOff: number
  grade: 'S' | 'A' | 'B' | 'C' | 'D'
}

interface BuildQueueDeps {
  groupSessionIds: (groupId: string) => string[]
  groupName: (groupId: string) => string | undefined
  sessionTitle: (sessionId: string) => string | undefined
}

// ── Pure queue builder (unit-tested) ───────────────────────────

/** Fisher–Yates shuffle, returns a new array. */
function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Expand one playlist item into its ordered list of playable songs (a "player"
 * in round-robin terms). Groups expand to their members (shuffled within when
 * flagged); a standalone session is a single-song player.
 */
function expandItem(
  item: KaraokePlaylistItem,
  deps: BuildQueueDeps,
): QueueEntry[] {
  if (item.kind === 'session') {
    return [
      {
        sessionId: item.refId,
        songTitle: deps.sessionTitle(item.refId) ?? 'Unknown',
        singerName: item.singerName,
        vocalVolume: item.vocalVolume,
        keyShift: item.keyShift,
        itemId: item.id,
        itemKind: item.kind,
      },
    ]
  }
  const ids =
    item.shuffleWithinGroup === true
      ? shuffle(deps.groupSessionIds(item.refId))
      : deps.groupSessionIds(item.refId)
  const groupName = deps.groupName(item.refId)
  return ids.map((sid) => ({
    sessionId: sid,
    songTitle: deps.sessionTitle(sid) ?? 'Unknown',
    groupName,
    singerName: item.singerName,
    vocalVolume: item.vocalVolume,
    keyShift: item.keyShift,
    itemId: item.id,
    itemKind: item.kind,
  }))
}

/**
 * Expand a playlist into a flat, ordered queue of playable songs.
 *
 * - 'sequential' (default): each group/song plays fully, in (optionally
 *   shuffled) item order.
 * - 'roundRobin': turn-based — one song per group per round, looping until
 *   every song is played (a standalone session is a one-song group). When
 *   `shuffleOrder` is on, the group turn order is re-shuffled each round; when a
 *   group's `shuffleWithinGroup` is on, its songs are taken in random order
 *   (already-played ones are naturally skipped since the order is fixed here).
 */
export function buildQueue(
  playlist: KaraokePlaylistRecord,
  deps: BuildQueueDeps,
): QueueEntry[] {
  if ((playlist.playMode ?? 'sequential') === 'roundRobin') {
    const players = playlist.items
      .map((item) => ({ entries: expandItem(item, deps), idx: 0 }))
      .filter((p) => p.entries.length > 0)
    const out: QueueEntry[] = []
    // Each round: every player with songs left contributes one, in (optionally
    // re-shuffled) order, until all are exhausted.
    while (players.some((p) => p.idx < p.entries.length)) {
      const active = players.filter((p) => p.idx < p.entries.length)
      const order = playlist.shuffleOrder === true ? shuffle(active) : active
      for (const p of order) {
        out.push(p.entries[p.idx])
        p.idx += 1
      }
    }
    return out
  }

  const items =
    playlist.shuffleOrder === true ? shuffle(playlist.items) : playlist.items
  const out: QueueEntry[] = []
  for (const item of items) out.push(...expandItem(item, deps))
  return out
}

// ── Persistence ────────────────────────────────────────────────

const REPO = 'karaokePlaylists'

const [_playlists, _setPlaylists] = createSignal<KaraokePlaylistRecord[]>([])
const [playlistsVersion, setPlaylistsVersion] = createSignal(0)
const bump = () => setPlaylistsVersion((v) => v + 1)

/** All playlists, reactively (tracks playlistsVersion). */
export function getPlaylistsReactive(): KaraokePlaylistRecord[] {
  playlistsVersion()
  return _playlists()
}

export function getPlaylist(id: string): KaraokePlaylistRecord | undefined {
  return _playlists().find((p) => p.id === id)
}

let _ready = false

/** Load playlists from IndexedDB into the in-memory cache. Call once at startup. */
export async function initKaraokePlaylistStore(): Promise<void> {
  if (_ready) return
  try {
    const db = await getDb()
    const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
    _setPlaylists(await repo.findAll({}))
  } catch (err) {
    if (IS_DEV) console.warn('[KaraokePlaylistStore] init failed:', err)
  }
  _ready = true
}

export async function createPlaylist(
  name: string,
): Promise<KaraokePlaylistRecord> {
  const db = await getDb()
  const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
  const pl = await repo.create({
    name,
    items: [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
  _setPlaylists((prev) => [...prev, pl])
  bump()
  void recordActivity('playlist_created', { refId: pl.id, meta: { songs: 0 } })
  return pl
}

/** Create a playlist with a full set of items at once (used by import). New
 *  item ids are generated; original singer/shuffle/play-mode metadata is kept. */
export async function createPlaylistWithItems(
  name: string,
  items: Omit<KaraokePlaylistItem, 'id'>[],
  opts?: { shuffleOrder?: boolean; playMode?: 'sequential' | 'roundRobin' },
): Promise<KaraokePlaylistRecord> {
  const db = await getDb()
  const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
  const pl = await repo.create({
    name,
    items: items.map((it) => ({ ...it, id: globalThis.crypto.randomUUID() })),
    ...(opts?.shuffleOrder !== undefined
      ? { shuffleOrder: opts.shuffleOrder }
      : {}),
    ...(opts?.playMode !== undefined ? { playMode: opts.playMode } : {}),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
  _setPlaylists((prev) => [...prev, pl])
  bump()
  void recordActivity('playlist_created', {
    refId: pl.id,
    meta: { songs: pl.items.length },
  })
  return pl
}

async function patchPlaylist(
  id: string,
  changes: Partial<KaraokePlaylistRecord>,
): Promise<void> {
  const db = await getDb()
  const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
  const updated = await repo.update(
    id,
    changes as Partial<KaraokePlaylistRecord>,
  )
  _setPlaylists((prev) => prev.map((p) => (p.id === id ? updated : p)))
  bump()
}

export async function renamePlaylist(id: string, name: string): Promise<void> {
  await patchPlaylist(id, { name })
}

export async function deletePlaylist(id: string): Promise<void> {
  const db = await getDb()
  const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
  await repo.delete(id)
  _setPlaylists((prev) => prev.filter((p) => p.id !== id))
  bump()
  if (activePlaylistId() === id) stopPlaylist()
}

/** Delete every saved playlist (cache + DB). Used by the karaoke data reset. */
export async function deleteAllPlaylists(): Promise<void> {
  const existing = _playlists()
  _setPlaylists([])
  bump()
  stopPlaylist()
  try {
    const db = await getDb()
    const repo = db.getRepository<KaraokePlaylistRecord>(REPO)
    for (const pl of existing) {
      await repo.delete(pl.id)
    }
  } catch (err) {
    if (IS_DEV) console.warn('[KaraokePlaylistStore] deleteAll failed:', err)
  }
}

function mutateItems(
  id: string,
  fn: (items: KaraokePlaylistItem[]) => KaraokePlaylistItem[],
): Promise<void> {
  const pl = getPlaylist(id)
  if (!pl) return Promise.resolve()
  return patchPlaylist(id, { items: fn(pl.items) })
}

export async function addItem(
  playlistId: string,
  item: Omit<KaraokePlaylistItem, 'id'>,
): Promise<void> {
  await mutateItems(playlistId, (items) => [
    ...items,
    { ...item, id: globalThis.crypto.randomUUID() },
  ])
}

export async function removeItem(
  playlistId: string,
  itemId: string,
): Promise<void> {
  await mutateItems(playlistId, (items) =>
    items.filter((it) => it.id !== itemId),
  )
}

/** Move an item to a new index within the playlist. */
export async function reorderItems(
  playlistId: string,
  fromIndex: number,
  toIndex: number,
): Promise<void> {
  await mutateItems(playlistId, (items) => {
    if (
      fromIndex < 0 ||
      fromIndex >= items.length ||
      toIndex < 0 ||
      toIndex >= items.length
    )
      return items
    const next = [...items]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    return next
  })
}

export async function setItemSinger(
  playlistId: string,
  itemId: string,
  singerName: string,
): Promise<void> {
  const trimmed = singerName.trim()
  await mutateItems(playlistId, (items) =>
    items.map((it) =>
      it.id === itemId ? { ...it, singerName: trimmed || undefined } : it,
    ),
  )
}

/** Set (or clear, with undefined) an entry's preferred vocal-stem level. */
export async function setItemVocalVolume(
  playlistId: string,
  itemId: string,
  vocalVolume: number | undefined,
): Promise<void> {
  const clamped =
    vocalVolume === undefined
      ? undefined
      : Math.max(0, Math.min(1, vocalVolume))
  await mutateItems(playlistId, (items) =>
    items.map((it) =>
      it.id === itemId ? { ...it, vocalVolume: clamped } : it,
    ),
  )
}

/**
 * Set (or clear, with undefined) an entry's key. The songs of that entry
 * already in the running queue move with it, so the next song of a group
 * plays in the key the singer just picked.
 */
export async function setItemKeyShift(
  playlistId: string,
  itemId: string,
  keyShift: number | undefined,
): Promise<void> {
  const clamped = keyShift === undefined ? undefined : clampKeyShift(keyShift)
  // The queue first and synchronously: the stage reads the key from it, and
  // two quick presses must not bounce back while the first write lands.
  if (activePlaylistId() === playlistId) {
    setQueue((entries) =>
      entries.map((entry) =>
        entry.itemId === itemId ? { ...entry, keyShift: clamped } : entry,
      ),
    )
  }
  await mutateItems(playlistId, (items) =>
    items.map((it) => {
      if (it.id !== itemId) return it
      const next = { ...it, keyShift: clamped }
      // Cleared means gone from the record, not stored as undefined.
      if (clamped === undefined) delete next.keyShift
      return next
    }),
  )
}

export async function setItemShuffleWithinGroup(
  playlistId: string,
  itemId: string,
  shuffle: boolean,
): Promise<void> {
  await mutateItems(playlistId, (items) =>
    items.map((it) =>
      it.id === itemId ? { ...it, shuffleWithinGroup: shuffle } : it,
    ),
  )
}

export async function setPlaylistShuffleOrder(
  playlistId: string,
  shuffleOrder: boolean,
): Promise<void> {
  await patchPlaylist(playlistId, { shuffleOrder })
}

export async function setPlaylistPlayMode(
  playlistId: string,
  playMode: 'sequential' | 'roundRobin',
): Promise<void> {
  await patchPlaylist(playlistId, { playMode })
}

// ── Playback transport ─────────────────────────────────────────

const [activePlaylistId, setActivePlaylistId] = createSignal<string | null>(
  null,
)
const [queue, setQueue] = createSignal<QueueEntry[]>([])
const [currentIndex, setCurrentIndex] = createSignal(0)
const [phase, setPhase] = createSignal<KaraokePhase>('idle')
const [perSongScores, setPerSongScores] = createSignal<
  (KaraokeSongScore | null)[]
>([])

export { activePlaylistId, queue, currentIndex, phase, perSongScores }

/** True whenever a playlist run is in progress (overlay/playback/summary). */
export function isPlaylistActive(): boolean {
  return phase() !== 'idle'
}

export function currentSong(): QueueEntry | null {
  return queue()[currentIndex()] ?? null
}

export function nextSong(): QueueEntry | null {
  return queue()[currentIndex() + 1] ?? null
}

// Resolve a group's songs to *existing* sessions only, merging the group's
// ordered `sessionIds` with any session assigned via `session.groupId` (the
// two can drift). This keeps stale/deleted ids out of the queue so playback
// doesn't silently skip straight to the summary.
function groupSongs(gid: string, all: readonly UvrSession[]): string[] {
  const exists = (sid: string) => all.some((s) => s.sessionId === sid)
  const ordered =
    getGroupsReactive().find((g) => g.id === gid)?.sessionIds ?? []
  const fromGroup = ordered.filter(exists)
  const extra = all
    .filter((s) => s.groupId === gid && !ordered.includes(s.sessionId))
    .map((s) => s.sessionId)
  return [...fromGroup, ...extra]
}

const runtimeDeps: BuildQueueDeps = {
  groupSessionIds: (gid) => groupSongs(gid, getAllUvrSessions()),
  groupName: (gid) => getGroupsReactive().find((g) => g.id === gid)?.name,
  // A song is named after the file it came from: the name alone is its title.
  sessionTitle: (sid) => {
    const name = getUvrSession(sid)?.originalFile?.name
    return name === undefined ? undefined : stripAudioExtension(name)
  },
}

/**
 * How many songs of a playlist are here to sing: its groups' songs, and the
 * ones added alone, less those deleted since. Reactive.
 */
export function playlistSongCount(playlist: KaraokePlaylistRecord): number {
  const all = getAllUvrSessionsReactive()
  const here = new Set(all.map((s) => s.sessionId))
  return playlist.items.reduce(
    (count, { kind, refId }) =>
      count +
      (kind === 'group'
        ? groupSongs(refId, all).length
        : Number(here.has(refId))),
    0,
  )
}

/**
 * A queue without the songs deleted since they were added, as a group's are
 * left out already: a playlist starts with a song that can be sung. With none
 * left it stays whole, and the runner says that they are gone.
 */
function songsHere(entries: QueueEntry[]): QueueEntry[] {
  const here = entries.filter((e) => getUvrSession(e.sessionId) !== undefined)
  return here.length > 0 ? here : entries
}

/**
 * The playlist as its list reads, with no shuffle. A native build sings a
 * playlist's first song in the Karaoke room and ends the playlist there
 * (UvrPanel.tsx, the block under useKaraokePlaylistRunner), and its editor
 * draws no shuffle to turn off (KaraokePlaylistEditor.tsx). So a shuffle
 * that an earlier build stored must not pick the song there.
 */
function asListed(playlist: KaraokePlaylistRecord): KaraokePlaylistRecord {
  return {
    ...playlist,
    shuffleOrder: false,
    items: playlist.items.map((item) => ({
      ...item,
      shuffleWithinGroup: false,
    })),
  }
}

/** Build the queue and arm the first song's "get ready" overlay. */
export function startPlaylist(id: string): void {
  const pl = getPlaylist(id)
  if (!pl) return
  const q = songsHere(
    buildQueue(IS_NATIVE_BUILD ? asListed(pl) : pl, runtimeDeps),
  )
  if (q.length === 0) return
  setActivePlaylistId(id)
  setQueue(q)
  setCurrentIndex(0)
  setPerSongScores(new Array(q.length).fill(null))
  setPhase('ready')
}

export function beginCountdown(): void {
  if (phase() === 'ready') setPhase('countdown')
}

/** Called when the countdown finishes — playback should start now. */
export function beginCurrentSong(): void {
  setPhase('playing')
}

/** Record the score for the current song (mic was active). */
export function reportSongScore(score: KaraokeSongScore | null): void {
  if (score) {
    setPerSongScores((prev) => {
      const next = [...prev]
      next[currentIndex()] = score
      return next
    })
  }
  // Reaching the end of a song IS having sung it — recorded whether or not
  // the mic was on, because "sang a karaoke song" is about getting through
  // it, and a score only exists when the singer chose to be measured.
  // Karaoke leaves no sessionRecord behind, so nothing else knows this
  // happened.
  const song = currentSong()
  if (song) {
    void recordActivity('song_completed', {
      refId: song.sessionId,
      meta: score
        ? { accuracyPct: score.accuracyPct, grade: score.grade }
        : undefined,
    })
  }
  setPhase('scoring')
}

/** Advance to the next song's overlay, or the final summary if exhausted. */
export function advance(): void {
  const next = currentIndex() + 1
  if (next >= queue().length) {
    // Reaching the summary IS "start to finish" — the singer got through
    // every song in the queue. Recorded here rather than on the summary
    // screen so closing it early still counts what they did.
    //
    // Guarded on a non-empty queue: advancing past a cleared one lands
    // here too, and "finished a playlist of no songs" is not something
    // anyone earned.
    if (queue().length > 0) {
      void recordActivity('playlist_completed', {
        refId: activePlaylistId() ?? undefined,
        meta: { songs: queue().length },
      })
    }
    setPhase('summary')
    return
  }
  setCurrentIndex(next)
  setPhase('ready')
}

export function prev(): void {
  const p = currentIndex() - 1
  if (p < 0) return
  setCurrentIndex(p)
  setPhase('ready')
}

/** Jump straight to a queue position (voice control's "random song"):
 *  the same index+phase move advance()/prev() make, bounds-checked. */
export function jumpTo(index: number): void {
  if (index < 0 || index >= queue().length) return
  setCurrentIndex(index)
  setPhase('ready')
}

export function restartPlaylist(): void {
  if (queue().length === 0) return
  setCurrentIndex(0)
  setPerSongScores(new Array(queue().length).fill(null))
  setPhase('ready')
}

export function stopPlaylist(): void {
  setActivePlaylistId(null)
  setQueue([])
  setCurrentIndex(0)
  setPerSongScores([])
  setPhase('idle')
}
