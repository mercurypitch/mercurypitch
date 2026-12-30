// ============================================================
// Karaoke party playlist batch queueing (`.mpplay`)
// ============================================================
//
// Keeps playlist load rules (append/replace, host permissions, singer matching,
// order preservation) cleanly modular outside party-core.ts and party-room.ts.

import type { ValidPlaylistTrack } from './messages'
import { parsePlaylistTracks, text } from './messages'
import type { PartyState, QueueItem } from './party-core'
import { advance, cleanName, isHost } from './party-core'
import type { ClientMessage, ErrorCode } from './protocol'
import { PARTY_LIMITS, sameMedia } from './protocol'

export interface PlaylistAddInput {
  name: string
  mode: 'append' | 'replace'
  tracks: readonly ValidPlaylistTrack[]
}

export type PlaylistAddResult =
  | { ok: true; added: number; skipped: number; title: string }
  | { ok: false; error: ErrorCode }

function matchGuestByName(
  state: PartyState,
  singerName: string,
): string | null {
  const wanted = singerName.trim().toLowerCase()
  if (wanted === '') return null
  const found = state.guests.find((g) => g.name.trim().toLowerCase() === wanted)
  return found === undefined ? null : found.id
}

function nextBaseRound(state: PartyState): number {
  let maxRound = state.currentRound
  for (const item of state.queue) {
    if (item.round > maxRound) maxRound = item.round
  }
  return maxRound + 1
}

function resolveSinger(
  state: PartyState,
  uploaderId: string,
  track: ValidPlaylistTrack,
): { guestId: string; singerLabel?: string; unassigned?: boolean } {
  if (track.singerName !== undefined && track.singerName !== '') {
    const matched = matchGuestByName(state, track.singerName)
    if (matched !== null) return { guestId: matched }
    return {
      guestId: uploaderId,
      singerLabel: cleanName(track.singerName),
    }
  }
  if (track.unassigned === true) {
    return { guestId: uploaderId, unassigned: true }
  }
  return { guestId: uploaderId }
}

function checkPlaylistPermission(
  state: PartyState,
  guestId: string,
  input: PlaylistAddInput,
): ErrorCode | null {
  if (state.status === 'ended') return 'ended'
  if (!state.guests.some((g) => g.id === guestId)) return 'not_joined'
  const host = isHost(state, guestId)
  if (input.mode === 'replace' && !host) return 'not_allowed'
  if (!host) {
    const waiting = state.queue.filter(
      (item) => item.guestId === guestId,
    ).length
    if (waiting + input.tracks.length > PARTY_LIMITS.maxWaitingPerGuest) {
      return 'guest_limit'
    }
  }
  return null
}

function isDuplicateIn(
  current: QueueItem | null,
  queue: readonly QueueItem[],
  track: ValidPlaylistTrack,
): boolean {
  if (current !== null && sameMedia(current.media, track.song.media)) {
    return true
  }
  return queue.some((item) => sameMedia(item.media, track.song.media))
}

function buildPlaylistQueueItem(
  state: PartyState,
  uploaderId: string,
  track: ValidPlaylistTrack,
  seq: number,
  round: number,
  now: number,
): QueueItem {
  const who = resolveSinger(state, uploaderId, track)
  return {
    id: `i${seq}`,
    seq,
    media: track.song.media,
    title: track.song.title,
    by: track.song.by,
    guestId: who.guestId,
    ...(who.guestId !== uploaderId ? { addedBy: uploaderId } : {}),
    ...(who.singerLabel !== undefined ? { singerLabel: who.singerLabel } : {}),
    ...(who.unassigned === true ? { unassigned: true } : {}),
    addedAt: now,
    round,
    boost: 0,
  }
}

/**
 * Adds a batch of tracks from a `.mpplay` playlist in one atomic step.
 * - `mode: 'replace'` (host-only) clears waiting songs while leaving `current`.
 * - Preserves exact playlist track order without fair-order scrambling.
 * - Skips duplicates already on stage or in the queue; caps at `maxQueue`.
 * - Never mutates `state.queue` or `state.seq` if zero tracks can be added.
 */
export function addPlaylistItems(
  state: PartyState,
  uploaderId: string,
  input: PlaylistAddInput,
  now: number,
): PlaylistAddResult {
  const denied = checkPlaylistPermission(state, uploaderId, input)
  if (denied !== null) return { ok: false, error: denied }
  if (input.tracks.length === 0) return { ok: false, error: 'bad_message' }

  const nextQueue = input.mode === 'replace' ? [] : [...state.queue]
  let baseRound = nextBaseRound(state)
  let nextSeq = state.seq
  let added = 0
  let skipped = 0

  for (const track of input.tracks) {
    const blocked =
      nextQueue.length >= PARTY_LIMITS.maxQueue ||
      isDuplicateIn(state.current, nextQueue, track)
    if (blocked) {
      skipped += 1
      continue
    }
    nextSeq += 1
    nextQueue.push(
      buildPlaylistQueueItem(state, uploaderId, track, nextSeq, baseRound, now),
    )
    baseRound += 1
    added += 1
  }

  if (added === 0) {
    const error: ErrorCode =
      nextQueue.length >= PARTY_LIMITS.maxQueue ? 'queue_full' : 'duplicate'
    return { ok: false, error }
  }

  state.seq = nextSeq
  state.queue = nextQueue

  if (state.current === null && state.after === undefined) {
    advance(state)
  }

  const label = input.name.trim() || 'Playlist'
  return {
    ok: true,
    added,
    skipped,
    title: `${label} (${added} ${added === 1 ? 'song' : 'songs'})`,
  }
}

export type AddPlaylistMsg = Extract<ClientMessage, { t: 'addPlaylist' }>

export function applyPlaylistMessage(
  state: PartyState,
  guestId: string,
  msg: AddPlaylistMsg,
  tvReceives: boolean,
  now: number,
): PlaylistAddResult {
  if (!tvReceives) return { ok: false, error: 'no_receiver' }
  const mode = msg.mode === 'replace' ? 'replace' : 'append'
  const tracks = parsePlaylistTracks(msg.tracks)
  if (typeof tracks === 'string') return { ok: false, error: tracks }
  return addPlaylistItems(
    state,
    guestId,
    { name: text(msg.name, 80), mode, tracks },
    now,
  )
}
