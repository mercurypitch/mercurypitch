// ============================================================
// Karaoke party core — the queue, its fair order and who may do what
// ============================================================
//
// Pure functions over one PartyState object, so the rules test without a
// Durable Object. The room loads the state, calls one of these, then saves
// and broadcasts.
//
// Fair order: every song gets a round. A guest's next song lands one round
// after their latest queued or sung song, but never before the round on
// stage, so a newcomer sings before someone else's third song.
//
// A song from a phone has to reach the TV first. Until it has, it keeps its
// place and the first song behind it that can play goes on. The same goes for
// videos while YouTube plays none.

import type { WithTally } from '../../party-shared/src/play-tally'
import type { PartyThemeId } from '../../party-shared/src/themes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, } from '../../party-shared/src/themes'
import type { AfterState, AfterVoice } from './after-song'
import { revealMs, startAfterState, syncAfterState } from './after-song'
import type { OriginalSinger } from './original'
import type { ErrorCode, Media, SongEnd } from './protocol'
import { PARTY_LIMITS, sameMedia } from './protocol'
import type { SingerTally } from './scoreboard'
import { claimTally, tallySung } from './scoreboard'
import type { StageLayoutState } from './stage-layout'
import type { VideoLyricsState } from './video-lyrics'

export interface Guest {
  id: string
  /** The phone's own random id. Never leaves the server. */
  secret: string
  name: string
  /** Hosts run the party: skip, pause, reorder, remove, end. */
  isHost: boolean
  /** Highest round of this guest's songs that reached the stage; -1 if none. */
  playedRound: number
}

export interface QueueItem {
  id: string
  seq: number
  media: Media
  title: string
  by: string
  guestId: string
  /** Guest who added the song when someone else is assigned to sing it. */
  addedBy?: string
  /** Planned singer name from a playlist before that friend joins the room. */
  singerLabel?: string
  /** True when loaded from a playlist with no singer assigned yet. */
  unassigned?: boolean
  addedAt: number
  round: number
  /** Set by the host's "Play next": boosted songs go first, latest first. */
  boost: number
  /** How often YouTube has refused this one since a video last played. */
  refused?: number
  /** How often it was lent the relay (song-relay.ts). */
  relayed?: number
  /** Taps on "Cheer" (cheers.ts), none so far if absent. */
  cheers?: Record<string, number>
}

export interface PlayedItem extends QueueItem {
  ended: SongEnd
  score: number | null
  voice?: AfterVoice
}

/** `tally` is what the party counts of its own play (party-tally.ts). It stays
 * on the server: toPublicState names every field a screen gets. */
export interface PartyState extends WithTally {
  version: 1
  code: string
  createdAt: number
  lastActiveAt: number
  hostToken: string
  tvToken: string
  status: 'open' | 'ended'
  guests: Guest[]
  queue: QueueItem[]
  current: QueueItem | null
  /** Phone songs the TV has, by id. */
  held: string[]
  /** YouTube plays nothing on the TV for now: its videos wait. */
  noVideos: boolean
  /** It refused, and no video has been sung to its end since. A TV page that is
   * loaded in the middle of a try has to know. */
  wereRefused: boolean
  /** How often a song was lent the relay (song-relay.ts), never if absent. */
  relayed?: number
  /** Songs that left the stage, newest first, each once per singer. */
  history: PlayedItem[]
  /** When one was last sung to its end. */
  sungAt?: number
  currentRound: number
  paused: boolean
  /** The original singer, as first set if absent. `id` is the last change id
   * from a TV, optional in stored state. */
  original?: OriginalSinger & { id?: string }
  /** TV stage layout: party default and optional per-song override. */
  layout?: StageLayoutState
  /** Video lyrics beside/below YouTube: toggle, place, record id and shift only. */
  videoLyrics?: VideoLyricsState
  /** Whether the next song starts by itself after the end card; on if absent. */
  autoAdvance?: boolean
  /** Shared 4-theme stage palette; defaults to Obsidian when absent. */
  theme?: PartyThemeId
  /** State between two songs while an end card stands; absent while playing or idle. */
  after?: AfterState
  /** Each singer's night, by guest id or playlist name (scoreboard.ts). */
  tallies?: Record<string, SingerTally>
  /** The scoreboard stands on the TV; absent while it doesn't. */
  board?: true
  played: number
  seq: number
  boostSeq: number
  notice: { id: number; text: string } | null
}

export type Actor = { kind: 'tv' } | { kind: 'guest'; guestId: string }

export type Outcome = { ok: true } | { ok: false; error: ErrorCode }

/** A song as it enters the queue. */
export interface SongMeta {
  media: Media
  title: string
  by: string
}

const OK: Outcome = { ok: true }

function fail(error: ErrorCode): Outcome {
  return { ok: false, error }
}

export function createParty(
  code: string,
  hostToken: string,
  tvToken: string,
  now: number,
  theme?: unknown,
): PartyState {
  return {
    version: 1,
    code,
    createdAt: now,
    lastActiveAt: now,
    hostToken,
    tvToken,
    status: 'open',
    theme: isPartyThemeId(theme) ? theme : DEFAULT_PARTY_THEME,
    guests: [],
    queue: [],
    current: null,
    held: [],
    noVideos: false,
    wereRefused: false,
    history: [],
    currentRound: 0,
    paused: false,
    played: 0,
    seq: 0,
    boostSeq: 0,
    notice: null,
  }
}

export function cleanName(raw: string): string {
  const name = raw
    .replace(/\p{Cc}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, PARTY_LIMITS.maxNameLength)
    .trim()
  return name === '' ? 'Guest' : name
}

export function touch(state: PartyState, now: number): void {
  state.lastActiveAt = now
}

/** A title that leaves a notice two lines on the TV. */
function cut(title: string): string {
  return title.length > 48 ? `${title.slice(0, 47).trim()}…` : title
}

function setNotice(state: PartyState, text: string): void {
  state.notice = { id: (state.notice?.id ?? 0) + 1, text }
}

function sortQueue(state: PartyState): void {
  state.queue.sort(
    (a, b) => b.boost - a.boost || a.round - b.round || a.seq - b.seq,
  )
}

export function isHost(state: PartyState, guestId: string): boolean {
  return state.guests.some((g) => g.id === guestId && g.isHost)
}

export function isHostLike(state: PartyState, actor: Actor): boolean {
  return actor.kind === 'tv' || isHost(state, actor.guestId)
}

function isCurrentSinger(state: PartyState, actor: Actor): boolean {
  return actor.kind === 'guest' && state.current?.guestId === actor.guestId
}

export function canControlPlayback(state: PartyState, actor: Actor): boolean {
  return isHostLike(state, actor) || isCurrentSinger(state, actor)
}

/**
 * A phone joins, or comes back as the guest it was.
 *
 * The first phone in hosts: whoever set the TV up scans it first, so one code
 * on the TV is enough. A phone that scanned the TV's host code hosts as well.
 */
export function joinGuest(
  state: PartyState,
  secret: string,
  rawName: string,
  asHost = false,
): { ok: true; guest: Guest } | { ok: false; error: ErrorCode } {
  if (state.status === 'ended') return { ok: false, error: 'ended' }
  const known = state.guests.find((g) => g.secret === secret)
  if (known !== undefined) {
    if (rawName.trim() !== '') known.name = cleanName(rawName)
    if (asHost) known.isHost = true
    return { ok: true, guest: known }
  }
  if (state.guests.length >= PARTY_LIMITS.maxGuests) {
    return { ok: false, error: 'party_full' }
  }
  const guest: Guest = {
    id: `g${state.guests.length + 1}`,
    secret,
    name: cleanName(rawName),
    isHost: asHost || state.guests.length === 0,
    playedRound: -1,
  }
  state.guests.push(guest)
  claimNamedSongs(state, guest)
  return { ok: true, guest }
}

/** Auto-binds playlist songs whose planned singer name matches a guest who joins. */
function claimNamedSongs(state: PartyState, guest: Guest): void {
  const target = guest.name.trim().toLowerCase()
  if (target === '' || target === 'guest') return
  claimTally(state, guest)
  const live =
    state.current === null ? state.queue : [state.current, ...state.queue]
  for (const item of live) {
    if (
      item.singerLabel !== undefined &&
      item.singerLabel.trim().toLowerCase() === target
    ) {
      const uploader = item.addedBy ?? item.guestId
      item.guestId = guest.id
      if (uploader === guest.id) delete item.addedBy
      else item.addedBy = uploader
      delete item.singerLabel
      delete item.unassigned
    }
  }
}

export function renameGuest(
  state: PartyState,
  guestId: string,
  rawName: string,
): Outcome {
  const guest = state.guests.find((g) => g.id === guestId)
  if (guest === undefined) return fail('not_joined')
  guest.name = cleanName(rawName)
  claimNamedSongs(state, guest)
  return OK
}

/** A host shares the job. A phone that has left stays where it was. */
export function makeHost(
  state: PartyState,
  actor: Actor,
  guestId: string,
): Outcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  const guest = state.guests.find((g) => g.id === guestId)
  if (guest !== undefined) guest.isHost = true
  return OK
}

/** The checks that need no network. Run before the title lookup and again after it. */
export function checkCanAdd(
  state: PartyState,
  guestId: string,
  media: Media,
): Outcome {
  if (state.status === 'ended') return fail('ended')
  if (!state.guests.some((g) => g.id === guestId)) return fail('not_joined')
  if (state.queue.length >= PARTY_LIMITS.maxQueue) return fail('queue_full')
  const live = state.current === null ? [] : [state.current]
  if (live.concat(state.queue).some((item) => sameMedia(item.media, media))) {
    return fail('duplicate')
  }
  // Hosts may queue many songs at once (for example, to assign them to guests).
  if (!isHost(state, guestId)) {
    // Videos that can't play for now keep nobody from a song that can.
    const isAside = (item: QueueItem): boolean =>
      state.noVideos &&
      item.media.kind === 'youtube' &&
      media.kind !== 'youtube'
    const waiting = state.queue.filter(
      (item) => item.guestId === guestId && !isAside(item),
    ).length
    if (waiting >= PARTY_LIMITS.maxWaitingPerGuest) return fail('guest_limit')
  }
  return OK
}

export function isReady(state: PartyState, item: QueueItem): boolean {
  if (item.media.kind === 'youtube') return !state.noVideos
  return item.media.kind !== 'phone' || state.held.includes(item.media.id)
}

const isVideo = (item: QueueItem | null): boolean =>
  item?.media.kind === 'youtube'

const timesRefused = (item: QueueItem): number => item.refused ?? 0

/** How often YouTube has refused the video it refused least. */
const leastRefused = (queue: readonly QueueItem[]): number =>
  Math.min(...queue.filter(isVideo).map(timesRefused))

/** The waiting songs in the order they are called up, and so in the order that
 * every screen shows. YouTube may have refused a video for its own sake, so each
 * gets its try before one gets another. Once a video is on stage, the others
 * follow as they stand in the queue. */
export function inTurn(state: PartyState): QueueItem[] {
  const { current, queue } = state
  if (isVideo(current)) return queue
  const least = leastRefused(queue)
  const hadItsTry = (item: QueueItem): boolean => timesRefused(item) > least
  const next = queue.findIndex((item) => isVideo(item) && !hadItsTry(item))
  const before = queue.slice(0, next + 1)
  return [
    ...before.filter((item) => !hadItsTry(item)),
    ...before.filter(hadItsTry),
    ...queue.slice(next + 1),
  ]
}

/** The song leaving the stage goes to the top of the Played list, and one
 * sung to its end to its singer's tally (scoreboard.ts). */
function toHistory(
  state: PartyState,
  leaving: QueueItem,
  ended: SongEnd,
  score: number | null,
  voice?: AfterVoice,
): void {
  if (ended === 'sung') tallySung(state, leaving, score)
  const played: PlayedItem = {
    ...leaving,
    ended,
    score,
    ...(score === null && voice !== undefined ? { voice } : {}),
  }
  state.history = [
    played,
    ...state.history.filter(
      (item) =>
        item.guestId !== leaving.guestId ||
        !sameMedia(item.media, leaving.media),
    ),
  ].slice(0, PARTY_LIMITS.maxHistory)
}

/** Moves the song on stage into history and clears per-song overrides. */
function leaveStage(
  state: PartyState,
  ended?: SongEnd,
  score: number | null = null,
  voice?: AfterVoice,
): void {
  const leaving = state.current
  if (leaving !== null && ended !== undefined) {
    toHistory(state, leaving, ended, score, voice)
  }
  // A video leaves the stage, so the first in line is next, as the screens say.
  if (isVideo(leaving) && !state.noVideos) {
    if (ended === 'sung') state.wereRefused = false
    for (const item of state.queue) delete item.refused
  }
  state.current = null
  state.paused = false
  if (state.layout !== undefined && state.layout.song !== undefined) {
    state.layout = { party: state.layout.party }
  }
  if (state.videoLyrics !== undefined && state.videoLyrics.song !== undefined) {
    state.videoLyrics = { party: state.videoLyrics.party }
  }
}

export function hasReady(state: PartyState): boolean {
  return state.queue.some((item) => isReady(state, item))
}

function syncAfter(state: PartyState, now: number): void {
  state.after = syncAfterState(
    state.after,
    state.board === true ? false : state.autoAdvance,
    hasReady(state),
    now,
  )
}

/** Puts the next song that can play on stage, or clears the stage when none
 * can. The song leaving the stage goes to the top of the Played list. */
export function advance(
  state: PartyState,
  ended?: SongEnd,
  score: number | null = null,
): void {
  leaveStage(state, ended, score)
  // Nothing goes on stage while the scoreboard stands (party-after.ts).
  if (state.board === true) return
  state.after = undefined
  const canPlay = (item: QueueItem): boolean => isReady(state, item)
  const first = state.queue.find(canPlay)
  const next = inTurn(state).find(canPlay) ?? null
  state.queue = state.queue.filter((item) => item !== next)
  state.current = next
  if (next === null) return
  // One that is tried out of its turn takes the party no further.
  state.currentRound = Math.max(state.currentRound, (first ?? next).round)
  const guest = state.guests.find((g) => g.id === next.guestId)
  if (guest !== undefined && next.round > guest.playedRound) {
    guest.playedRound = next.round
  }
}

export function addItem(
  state: PartyState,
  guestId: string,
  song: SongMeta,
  now: number,
): Outcome {
  const check = checkCanAdd(state, guestId, song.media)
  if (!check.ok) return check
  return enqueue(state, guestId, song, now)
}

/** Queues a song in its fair place. The caller has checked the limits. */
function enqueue(
  state: PartyState,
  guestId: string,
  song: SongMeta,
  now: number,
  addedBy?: string,
): Outcome {
  const guest = state.guests.find((g) => g.id === guestId)
  if (guest === undefined) return fail('not_joined')
  let latest = guest.playedRound
  for (const item of state.queue) {
    if (item.guestId === guestId && item.round > latest) latest = item.round
  }
  state.seq += 1
  const item: QueueItem = {
    id: `i${state.seq}`,
    seq: state.seq,
    media: song.media,
    title: song.title,
    by: song.by,
    guestId,
    ...(addedBy !== undefined && addedBy !== guestId ? { addedBy } : {}),
    addedAt: now,
    round: Math.max(state.currentRound, latest + 1),
    boost: 0,
  }
  // Those that wait were refused. A new video takes its fair turn among them.
  const least = leastRefused(state.queue)
  if (isVideo(item) && least > 0 && least < Infinity) item.refused = least
  state.queue.push(item)
  sortQueue(state)
  if (state.current === null) {
    if (state.after !== undefined) syncAfter(state, now)
    else advance(state)
  }
  return OK
}

/** The TV says which phone songs it has: one arrived, or it was reloaded and
 * has none. */
export function setHeld(
  state: PartyState,
  songIds: readonly string[],
  now = Date.now(),
): void {
  state.held = [...songIds]
  restage(state, now)
}

/** The TV says that YouTube plays nothing there, and which video it refused. A
 * host, or a singer whose video waits, may have it try again. */
export function setVideos(
  state: PartyState,
  actor: Actor,
  play: boolean,
  refusedId = '',
  now = Date.now(),
): Outcome {
  const waits = (item: QueueItem): boolean =>
    actor.kind === 'guest' &&
    item.guestId === actor.guestId &&
    item.media.kind === 'youtube'
  const mayAsk = isHostLike(state, actor) || state.queue.some(waits)
  if (play ? !mayAsk : actor.kind !== 'tv') return fail('not_allowed')
  if (state.noVideos === !play) return OK
  state.noVideos = !play
  if (!play) state.wereRefused = true
  const item = state.current
  if (item?.id === refusedId) item.refused = (item.refused ?? 0) + 1
  restage(state, now)
  // With nothing else to play, the TV has a card that says so.
  if (
    state.noVideos &&
    state.current !== null &&
    state.queue.some((item) => item.media.kind === 'youtube')
  )
    setNotice(
      state,
      'YouTube won’t play right now. Its songs wait in the queue.',
    )
  return OK
}

/** What can play has changed. A song on stage that can't any more waits first
 * in line for its return; a video, which YouTube never began, where it was. */
function restage(state: PartyState, now = Date.now()): void {
  const current = state.current
  if (current !== null && !isReady(state, current)) {
    state.current = null
    state.queue.unshift(current)
    if (isVideo(current)) sortQueue(state)
    else pin(state, [current])
  }
  if (state.current === null && state.status === 'open') {
    if (state.after !== undefined) syncAfter(state, now)
    else advance(state)
  }
}

export function removeItem(
  state: PartyState,
  actor: Actor,
  itemId: string,
  now = Date.now(),
): Outcome {
  const current = state.current
  if (current !== null && current.id === itemId) {
    const own = actor.kind === 'guest' && current.guestId === actor.guestId
    if (!own && !isHostLike(state, actor)) return fail('not_allowed')
    advance(state, 'skipped')
    return OK
  }
  const index = state.queue.findIndex((item) => item.id === itemId)
  const item = state.queue[index]
  if (item === undefined) return OK
  const own = actor.kind === 'guest' && item.guestId === actor.guestId
  if (!own && !isHostLike(state, actor)) return fail('not_allowed')
  state.queue.splice(index, 1)
  syncAfter(state, now)
  return OK
}

export function playNext(
  state: PartyState,
  actor: Actor,
  itemId: string,
): Outcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  const item = state.queue.find((candidate) => candidate.id === itemId)
  if (item === undefined) return OK
  state.boostSeq += 1
  item.boost = state.boostSeq
  delete item.refused
  sortQueue(state)
  return OK
}

/** A skip names its song, so a tap that lands after the song changed does
 * nothing. While the stage is free (and no end card stands), it can be one
 * that waits for its phone. */
export function skip(state: PartyState, actor: Actor, itemId: string): Outcome {
  if (state.after !== undefined) return OK
  const { current, queue } = state
  const item = current ?? queue.find((each) => each.id === itemId)
  if (item === undefined || item.id !== itemId) return OK
  const isOwn = actor.kind === 'guest' && item.guestId === actor.guestId
  if (!isOwn && !isHostLike(state, actor)) return fail('not_allowed')
  state.current = item
  state.queue = queue.filter((each) => each !== item)
  advance(state, 'skipped')
  return OK
}

/** The host moves a waiting song one place. The songs down to it keep the
 * host's order when later songs arrive. */
export function moveItem(
  state: PartyState,
  actor: Actor,
  itemId: string,
  by: number,
): Outcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  const queue = inTurn(state)
  const from = queue.findIndex((item) => item.id === itemId)
  const step = by < 0 ? -1 : by > 0 ? 1 : 0
  const to = from + step
  if (from === -1 || to === from || to < 0 || to >= queue.length) return OK
  const [item] = queue.splice(from, 1)
  if (item === undefined) return OK
  queue.splice(to, 0, item)
  state.queue = queue
  // The one on stage came before them all, should it have to wait again.
  const { current } = state
  const songs = queue.slice(0, Math.max(from, to) + 1)
  pin(state, current === null ? songs : [current, ...songs])
  return OK
}

/** Boosts these songs in this order, above every boost so far, so a later sort
 * keeps them where the host put them. That goes before whatever YouTube did
 * with them. */
function pin(state: PartyState, songs: readonly QueueItem[]): void {
  songs.forEach((item, index) => {
    item.boost = state.boostSeq + songs.length - index
    delete item.refused
  })
  state.boostSeq += songs.length
}

/** Puts a played song back in the queue as a new song by the same singer.
 * The host may go past that singer's limit of waiting songs. */
export function singAgain(
  state: PartyState,
  actor: Actor,
  itemId: string,
  now: number,
): Outcome {
  if (state.status === 'ended') return fail('ended')
  const played = state.history.find((item) => item.id === itemId)
  if (played === undefined) return OK
  const own = actor.kind === 'guest' && played.guestId === actor.guestId
  if (!own && !isHostLike(state, actor)) return fail('not_allowed')
  const check = checkCanAdd(state, played.guestId, played.media)
  if (
    !check.ok &&
    !(check.error === 'guest_limit' && isHostLike(state, actor))
  ) {
    return check
  }
  const { media, title, by } = played
  return enqueue(
    state,
    played.guestId,
    { media, title, by },
    now,
    played.addedBy,
  )
}

/** Host or TV: assigns a song on stage or in the queue to another guest.
 * Preserves `addedBy` so phone-song transfer stays tied to the uploading phone. */
export function assignSinger(
  state: PartyState,
  actor: Actor,
  itemId: string,
  guestId: string,
): Outcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.status === 'ended') return fail('ended')
  const guest = state.guests.find((g) => g.id === guestId)
  if (guest === undefined) return OK
  const item =
    state.current?.id === itemId
      ? state.current
      : state.queue.find((each) => each.id === itemId)
  if (item === undefined) return OK
  if (
    item.guestId === guestId &&
    item.unassigned !== true &&
    item.singerLabel === undefined
  ) {
    return OK
  }
  const uploader = item.addedBy ?? item.guestId
  item.guestId = guestId
  delete item.unassigned
  delete item.singerLabel
  if (uploader === guestId) delete item.addedBy
  else item.addedBy = uploader
  if (item === state.current) {
    if (item.cheers?.[guestId] !== undefined) {
      delete item.cheers[guestId]
      if (Object.keys(item.cheers).length === 0) delete item.cheers
    }
    guest.playedRound = Math.max(guest.playedRound, item.round)
  }
  return OK
}

/** A press that names another song than the one on stage came too late. */
export function setPaused(
  state: PartyState,
  actor: Actor,
  paused: boolean,
  itemId = state.current?.id,
): Outcome {
  if (state.current === null || state.current.id !== itemId) return OK
  if (!canControlPlayback(state, actor)) return fail('not_allowed')
  state.paused = paused
  return OK
}

/** Only the TV knows a song finished. A repeat (two TV tabs) is ignored. */
export function songEnded(
  state: PartyState,
  actor: Actor,
  itemId: string,
  score: number | null = null,
  now = Date.now(),
  voice?: AfterVoice,
): Outcome {
  if (actor.kind !== 'tv') return fail('not_allowed')
  if (state.current === null || state.current.id !== itemId) return OK
  state.played += 1
  state.sungAt = now
  const reason = score === null ? voice : undefined
  leaveStage(state, 'sung', score, reason)
  state.after = startAfterState(
    itemId,
    now + revealMs(score, reason),
    state.autoAdvance,
    hasReady(state),
    now,
  )
  return OK
}

/** 0 stands for a song whose lyrics or stage never came (client/tv-song.ts). */
function whyFailed(kind: QueueItem['media']['kind'], code: number): string {
  // Not "the owner blocks it": YouTube also answers 150 because of the page's
  // address. Stingray and VEVO uploads that it refused on the home network play
  // on dev.mercurypitch.com (measured 23 Dec 2026).
  if (kind === 'youtube') return 'YouTube wouldn’t play it here'
  if (code === 0) return 'its lyrics didn’t load'
  return kind === 'phone'
    ? 'this TV can’t play its sound'
    : 'its sound didn’t load'
}

export function songFailed(
  state: PartyState,
  actor: Actor,
  itemId: string,
  code: number,
): Outcome {
  if (actor.kind !== 'tv') return fail('not_allowed')
  const item = state.current
  if (item === null || item.id !== itemId) return OK
  const why = whyFailed(item.media.kind, code)
  setNotice(state, `Skipped “${cut(item.title)}”: ${why} (error ${code}).`)
  advance(state, 'failed')
  return OK
}

export function endParty(state: PartyState, actor: Actor): Outcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  // The last song belongs on the set list everyone sees now.
  state.after = undefined
  delete state.board
  state.queue = []
  advance(state, 'sung')
  state.status = 'ended'
  return OK
}
