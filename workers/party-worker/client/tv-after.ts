// ============================================================
// Party TV after a song — its score, the others' cheers, and the room's wait
// ============================================================
//
// With a room that tracks the state between two songs (party.after), the TV
// draws the end card from the room's state and never decides by itself when
// the card ends. With an older room (no autoAdvance field), the TV falls back
// to its local timed card so a song always follows a song.

import type { AfterVoice, PublicAfter } from '../src/after-song'
import type { Cheers, PublicItem, PublicState, ServerMessage, } from '../src/protocol'
import { cheersOf, sharesOf } from '../src/set-list'
import { scoreMs } from './score-show'

export type { AfterVoice }

/** Two OK presses this close together count as one after a screen or card change. */
export const OK_GUARD_MS = 700

export type ScoreWant = 'toggle' | 'hold' | 'continue' | 'play'
export type ScoreDecision = 'hold' | 'continue' | 'close' | 'noop'

/** Decides what a remote press does on an end card. Pause (`hold`) only holds
 * a counting card and never continues or closes; Play only continues. */
export function scoreCardAction(
  card: AfterCard | null,
  roomOwned: boolean,
  want: ScoreWant,
): ScoreDecision | null {
  if (card === null) return null
  if (!roomOwned) return want === 'hold' ? 'noop' : 'close'
  const room = card.room
  if (room === undefined) return 'noop'
  if (want === 'continue') return 'continue'
  if (want === 'hold') return room.kind === 'counting' ? 'hold' : 'noop'
  if (want === 'play') return room.kind === 'counting' ? 'noop' : 'continue'
  return room.kind === 'counting' ? 'hold' : 'continue'
}

export interface OkGuard {
  isBlocked(now?: number): boolean
  arm(now?: number): void
}

export function createOkGuard(windowMs = OK_GUARD_MS): OkGuard {
  let until = 0
  return {
    isBlocked: (now = Date.now()) => now < until,
    arm: (now = Date.now()) => {
      until = now + windowMs
    },
  }
}

/** True only when the TV should open an intro and prepare a player for `current`. */
export function shouldStageSong(
  current: PublicItem | null,
  showingAfter: boolean,
  pendingOutcomeItemId: string | null,
): boolean {
  if (current === null || showingAfter) return false
  return pendingOutcomeItemId === null || pendingOutcomeItemId !== current.id
}

/** True when Back should stay on /tv (full screen, open slider, or any end card). */
export function needsBackEntry(
  screen: string,
  started: boolean,
  hasCurrent: boolean,
  wide: boolean,
  sliding: boolean,
): boolean {
  return screen === 'score' || (started && hasCurrent && (wide || sliding))
}

/** How long a card for cheers alone stands on an older room. */
export const CHEERS_MS = 7000
/** On an older room: it never goes in the middle of the clapping, */
const CLAP_MS = 2500
/** and doesn't stay for ever either. */
const MOST_MS = 16_000
/** Lights that go up as it comes, and how far apart. */
const VOLLEY = 8
const VOLLEY_MS = 360
/** How often the TV redraws the countdown ring while a card counts down. */
const TICK_MS = 200

export interface AfterCard {
  item: PublicItem
  score: number | null
  voice?: AfterVoice
  cheers: Cheers
  /** Present when the room owns the state between two songs. */
  room?: PublicAfter
  /** Local milliseconds left of the bubble's animation before the wait starts. */
  revealLeftMs?: number
  /** Local milliseconds left until the next song starts by itself. */
  countLeftMs?: number
  /** Next ready song in the queue, if any. */
  next?: PublicItem | null
  /** First unready song waiting in the queue when none is ready yet. */
  waitingSong?: PublicItem | null
  /** Party code for the waiting card. */
  code?: string
}

export interface AfterEvents {
  onChange(): void
  /** Lightweight tick for the countdown ring/number (defaults to onChange). */
  onTick?(): void
  /** The card has gone: the next singer is up. */
  onOver(): void
  /** So many lights of this guest go up. */
  light(guestId: string, n: number): void
}

export interface AfterSong {
  card(): AfterCard | null
  /** True once the room has reported `autoAdvance` and owns between-songs state. */
  isRoomOwned(): boolean
  /** Follows the room's between-songs state. */
  sync(party: PublicState | null, now?: number): void
  onCheer(cheer: Extract<ServerMessage, { t: 'cheer' }>): void
  /** A song was sung to its end. */
  sung(item: PublicItem, score: number | null, voice?: AfterVoice | null): void
  /** The next song plays: from now on cheers are for that. */
  next(): void
  /** Takes the card down before its time (older rooms, or tab moved). */
  close(): void
}

interface LocalCard {
  item: PublicItem
  score: number | null
  voice?: AfterVoice
}

export function createAfterSong(events: AfterEvents): AfterSong {
  /** Cheers since this page was loaded, by song and guest. */
  const heard: Record<string, Record<string, number> | undefined> = {}
  let roomOwned = false
  /** Optimistic card between TV onEnded() and the room's next state broadcast. */
  let pending: LocalCard | null = null
  /** Active room-driven card derived from party.after. */
  let synced: {
    item: PublicItem
    score: number | null
    voice?: AfterVoice
    room: PublicAfter
    next: PublicItem | null
    waitingSong: PublicItem | null
    code: string
  } | null = null
  let revealEndsAt = 0
  let countEndsAt: number | null = null
  let tickTimer = 0
  let lastWasRevealing = false
  let volleyedId = ''

  // Legacy (older room) state.
  let last: LocalCard | null = null
  let isUp = false
  let endsAt = 0
  let latest = 0
  let timer = 0

  /** The room tells everybody's a little later than each of them. */
  function cheersFor(item: PublicItem): Cheers {
    const all: Record<string, number> = { ...item.cheers }
    const here = heard[item.id] ?? {}
    for (const guestId of Object.keys(here))
      all[guestId] = Math.max(all[guestId] ?? 0, here[guestId])
    return all
  }

  function fireVolley(itemId: string, cheers: Cheers): void {
    if (volleyedId === itemId || cheersOf({ cheers }) === 0) return
    volleyedId = itemId
    const fans = Object.keys(cheers)
      .map((guestId) => ({ guestId, count: cheers[guestId] }))
      .sort((one, other) => other.count - one.count)
    sharesOf(fans, VOLLEY).forEach((guestId, n) => {
      window.setTimeout(() => events.light(guestId, 1), n * VOLLEY_MS)
    })
  }

  function stopTick(): void {
    window.clearInterval(tickTimer)
    tickTimer = 0
  }

  function ensureTick(): void {
    const now = Date.now()
    const needsTick =
      synced !== null &&
      (revealEndsAt > now || (countEndsAt !== null && countEndsAt > now))
    if (!needsTick) {
      stopTick()
      return
    }
    if (tickTimer !== 0) return
    lastWasRevealing = revealEndsAt > now
    tickTimer = window.setInterval(() => {
      if (synced === null) {
        stopTick()
        return
      }
      const at = Date.now()
      const revealing = revealEndsAt > at
      const done = !revealing && (countEndsAt === null || countEndsAt <= at)
      if (done) stopTick()
      if (lastWasRevealing && !revealing) {
        lastWasRevealing = false
        events.onChange()
        return
      }
      if (events.onTick !== undefined) events.onTick()
      else events.onChange()
    }, TICK_MS)
  }

  function standUntil(at: number): void {
    endsAt = at
    window.clearTimeout(timer)
    timer = window.setTimeout(close, endsAt - Date.now())
  }

  function openLegacy(score: number | null): void {
    isUp = true
    const long = score === null ? CHEERS_MS : scoreMs(score)
    latest = Date.now() + Math.max(long, MOST_MS)
    standUntil(Date.now() + long)
  }

  function close(): void {
    window.clearTimeout(timer)
    stopTick()
    pending = null
    synced = null
    countEndsAt = null
    revealEndsAt = 0
    last = null
    if (!isUp) return
    isUp = false
    events.onOver()
  }

  function currentCard(): AfterCard | null {
    if (roomOwned) {
      if (synced !== null) {
        const now = Date.now()
        const revealLeftMs = Math.max(0, revealEndsAt - now)
        const countLeftMs =
          countEndsAt === null ? undefined : Math.max(0, countEndsAt - now)
        return {
          item: synced.item,
          score: synced.score,
          ...(synced.voice === undefined ? {} : { voice: synced.voice }),
          cheers: cheersFor(synced.item),
          room: synced.room,
          revealLeftMs,
          ...(countLeftMs === undefined ? {} : { countLeftMs }),
          next: synced.next,
          waitingSong: synced.waitingSong,
          code: synced.code,
        }
      }
      if (pending !== null) {
        return {
          ...pending,
          cheers: cheersFor(pending.item),
        }
      }
      return null
    }
    return last !== null && isUp
      ? { ...last, cheers: cheersFor(last.item) }
      : null
  }

  return {
    card: currentCard,
    isRoomOwned: () => roomOwned,
    sync(party, now = Date.now()) {
      if (party === null) {
        const wasShowing = synced !== null || pending !== null
        stopTick()
        pending = null
        synced = null
        countEndsAt = null
        revealEndsAt = 0
        if (wasShowing) events.onOver()
        return
      }
      if (party.autoAdvance === undefined) return
      roomOwned = true
      window.clearTimeout(timer)
      isUp = false
      last = null

      const after = party.after
      if (after === undefined) {
        // Keep optimistic card only while our ended frame is still in flight.
        if (pending !== null && party.current?.id === pending.item.id) return
        const wasShowing = synced !== null || pending !== null
        stopTick()
        pending = null
        synced = null
        countEndsAt = null
        revealEndsAt = 0
        if (wasShowing) events.onOver()
        return
      }

      pending = null
      const found = party.history.find((item) => item.id === after.itemId)
      if (found === undefined) {
        stopTick()
        synced = null
        countEndsAt = null
        revealEndsAt = 0
        return
      }
      const nextReady =
        party.queue.find((item) => item.arrival === 'here') ?? null
      const waitingSong = nextReady === null ? (party.queue[0] ?? null) : null
      synced = {
        item: found,
        score: found.score,
        ...(found.voice === undefined ? {} : { voice: found.voice }),
        room: after,
        next: nextReady,
        waitingSong,
        code: party.code,
      }
      revealEndsAt = now + after.revealMs
      countEndsAt =
        after.kind === 'counting' && after.inMs !== undefined
          ? now + after.inMs
          : null
      const hasOrb = found.score !== null || found.voice !== undefined
      if (!hasOrb) fireVolley(found.id, cheersFor(found))
      ensureTick()
    },
    onCheer({ itemId, guestId, n, total }) {
      heard[itemId] = { ...heard[itemId], [guestId]: total }
      events.light(guestId, n)
      if (roomOwned) {
        if (synced?.item.id === itemId || pending?.item.id === itemId) {
          events.onChange()
        }
        return
      }
      // During a song nothing on the page tells the count.
      if (last?.item.id !== itemId) return
      if (!isUp) openLegacy(null)
      const clapping = Math.min(latest, Date.now() + CLAP_MS)
      if (clapping > endsAt) standUntil(clapping)
      events.onChange()
    },
    sung(item, score, voice) {
      const card: LocalCard =
        voice == null ? { item, score } : { item, score, voice }
      const cheers = cheersFor(item)
      const hasOrb = score !== null || voice != null
      if (roomOwned) {
        pending = card
        if (!hasOrb) fireVolley(item.id, cheers)
        events.onChange()
        return
      }
      last = card
      if (!hasOrb && cheersOf({ cheers }) === 0) return
      openLegacy(score)
      // A score or voice card has fireworks of its own.
      if (!hasOrb) fireVolley(item.id, cheers)
      events.onChange()
    },
    next() {
      pending = null
      last = null
    },
    close,
  }
}
