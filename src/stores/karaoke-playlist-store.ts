// ============================================================
// Karaoke Playlist Store — persisted set lists + playback transport
// ============================================================
//
// A playlist is a saved, reusable set list built from session groups and/or
// individual sessions, with an optional singer per entry and shuffle options.
// At play time the playlist is expanded into a flat queue and stepped through
// by the StemMixer (overlay → countdown → play → score → next → summary).
//
// Songs added on the stage while one plays go to the end of that queue, or
// make one of their own: tonight's list, with no saved playlist behind it.

import { batch, createSignal } from 'solid-js'
import type { KaraokePlaylistItem, KaraokePlaylistRecord } from '@/db'
import { getDb } from '@/db'
import { recordActivity } from '@/db/services/user-activity-service'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { IS_DEV } from '@/lib/defaults'
import { clampKeyShift } from '@/lib/key-shift/key-shift'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { setSongKeyShift } from '@/stores/karaoke-key-store'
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

/** The song on stage, for a list made around it. */
export interface StagedSong {
  sessionId: string
  songTitle: string
}

/**
 * `activePlaylistId` of tonight's list, which no saved playlist is behind.
 * A saved one's id is a uuid.
 */
export const TONIGHT = 'tonight'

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
  // Added on the stage, it is in no saved playlist: the song keeps its key
  // itself, as one picked by hand does.
  if (!isSavedIn(playlistId, itemId)) {
    const song = currentSong()
    if (song?.itemId === itemId) setSongKeyShift(song.sessionId, clamped)
    return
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
const [madeOnStage, setMadeOnStage] = createSignal(false)
const [armed, setArmed] = createSignal(0)

export { activePlaylistId, queue, currentIndex, phase, perSongScores }

/**
 * True while the song that tonight's list was made around is still on. It was
 * put on stage by hand, and it plays or waits as the singer left it: the list
 * doesn't start it, and doesn't mount its mixer again.
 */
export { madeOnStage }

/** Counts the songs that were given their "get ready" card. Each is loaded once,
 *  the same one again too. */
export { armed }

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
  const here = entries.filter(isHere)
  return here.length > 0 ? here : entries
}

const isHere = (entry: QueueEntry): boolean =>
  getUvrSession(entry.sessionId) !== undefined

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
  setPerSongScores(new Array(q.length).fill(null))
  arm(0)
}

/** Makes a place in the queue the current one, with its "get ready" card. */
function arm(index: number): void {
  batch(() => {
    setMadeOnStage(false)
    setCurrentIndex(index)
    setPhase('ready')
    setArmed((count) => count + 1)
  })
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
    // anyone earned. Nor is tonight's list a playlist: it ends whenever
    // nobody adds another song.
    if (queue().length > 0 && activePlaylistId() !== TONIGHT) {
      void recordActivity('playlist_completed', {
        refId: activePlaylistId() ?? undefined,
        meta: { songs: queue().length },
      })
    }
    setMadeOnStage(false)
    setPhase('summary')
    return
  }
  arm(next)
}

export function prev(): void {
  const p = currentIndex() - 1
  if (p < 0) return
  arm(p)
}

/** Jump straight to a queue position (voice control's "random song"):
 *  the same index+phase move advance()/prev() make, bounds-checked. */
export function jumpTo(index: number): void {
  if (index < 0 || index >= queue().length) return
  arm(index)
}

export function restartPlaylist(): void {
  if (queue().length === 0) return
  setPerSongScores(new Array(queue().length).fill(null))
  arm(0)
}

export function stopPlaylist(): void {
  setMadeOnStage(false)
  setActivePlaylistId(null)
  setQueue([])
  setCurrentIndex(0)
  setPerSongScores([])
  setPhase('idle')
}

// ── Tonight's list: songs added on the stage ───────────────────

/** An entry with its singer's name trimmed, or without one. */
function sungBy(entry: QueueEntry, singer: string): QueueEntry {
  const { singerName: _before, ...song } = entry
  const singerName = singer.trim()
  return singerName === '' ? song : { ...song, singerName }
}

/** One song, in no saved playlist. */
const loneEntry = (song: StagedSong): QueueEntry => ({
  ...song,
  itemId: globalThis.crypto.randomUUID(),
  itemKind: 'session',
})

/**
 * Puts songs behind everything that waits, and returns the first one's place
 * in the queue, or -1 for none. The song on stage plays on: with no list
 * running, one is made around it, already `playing`. With the last song of
 * the night over, the first new one is next.
 */
function append(entries: QueueEntry[], onStage: StagedSong): number {
  if (entries.length === 0) return -1
  return batch(() => {
    if (!isPlaylistActive()) {
      setActivePlaylistId(TONIGHT)
      setQueue([loneEntry(onStage)])
      setCurrentIndex(0)
      setPerSongScores([null])
      setMadeOnStage(true)
      setPhase('playing')
    }
    const first = queue().length
    setQueue((before) => [...before, ...entries])
    setPerSongScores((before) => [...before, ...entries.map(() => null)])
    if (phase() === 'summary') arm(first)
    return first
  })
}

/** Adds a song to the end of the list, for whoever sings it ('' for nobody
 *  in particular). Its place, or -1 for one that is no longer on the device. */
export function enqueueSong(
  sessionId: string,
  singer: string,
  onStage: StagedSong,
): number {
  const songTitle = runtimeDeps.sessionTitle(sessionId) ?? 'Unknown'
  const entry = sungBy(loneEntry({ sessionId, songTitle }), singer)
  return append([entry].filter(isHere), onStage)
}

/** Adds a saved playlist's songs, each with its singer, level and key. The
 *  first one's place, or -1 with none of them on the device. */
export function enqueuePlaylist(id: string, onStage: StagedSong): number {
  const saved = getPlaylist(id)
  if (!saved) return -1
  return append(buildQueue(saved, runtimeDeps).filter(isHere), onStage)
}

/** Whether an entry of the queue is one of a saved playlist's own. */
const isSavedIn = (playlistId: string | null, itemId: string): boolean =>
  playlistId !== null &&
  getPlaylist(playlistId)?.items.some(({ id }) => id === itemId) === true

/** How many songs wait behind the current one. */
export const waitingSongs = (): number =>
  Math.max(0, queue().length - currentIndex() - 1)

/** How many of them were added on the stage. They are in no saved playlist that
 *  could bring them back once the list has ended. */
export const waitingOnlyHere = (): number =>
  queue()
    .slice(currentIndex() + 1)
    .filter(({ itemId }) => !isSavedIn(activePlaylistId(), itemId)).length

/** A list that was made on the stage, or has songs from there waiting, ends and
 *  comes back with its stage. A saved playlist runs on behind the page. */
export const goesWithStage = (): boolean =>
  activePlaylistId() === TONIGHT || waitingOnlyHere() > 0

/** Only what waits behind the current song can be changed. */
const isWaiting = (index: number): boolean =>
  index > currentIndex() && index < queue().length

/**
 * Takes a waiting song off the list. Tonight's list with none left, and its
 * first song still on, goes with it: that song ends as it would have with no
 * song added.
 */
export function removeQueued(index: number): void {
  if (!isWaiting(index)) return
  if (madeOnStage() && queue().length === 2) {
    stopPlaylist()
    return
  }
  batch(() => {
    setQueue((before) => before.filter((_, i) => i !== index))
    setPerSongScores((before) => before.filter((_, i) => i !== index))
  })
}

/** Moves a waiting song to another waiting place. Where it is then. */
export function moveQueued(from: number, to: number): number {
  if (!isWaiting(from) || !isWaiting(to)) return from
  setQueue((before) => {
    const next = before.filter((_, i) => i !== from)
    next.splice(to, 0, before[from])
    return next
  })
  return to
}

/** Changes who sings a song that waits, or the one that has just come on; ''
 *  for nobody in particular. */
export function setQueuedSinger(index: number, singer: string): void {
  if (!isWaiting(index) && index !== currentIndex()) return
  setQueue((before) =>
    before.map((entry, i) => (i === index ? sungBy(entry, singer) : entry)),
  )
}
