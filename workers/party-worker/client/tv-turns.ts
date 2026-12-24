// ============================================================
// Party TV turns — whose phone the TV asks for its song next
// ============================================================
//
// The TV asks one phone at a time, in the order of the queue, for as long as
// they all answer. A phone that had its turn for nothing lets everyone else go
// first. One with news, whose singer turned a VPN off, say, may go before its
// turn, but only once until somebody had theirs. And each rests on its own. So
// nobody waits for good behind a phone that can't be reached, however often it
// comes back.

import type { PublicItem } from '../src/protocol'

/** So many tries come quickly, one after the other. */
const TRIES = 3
/** After those a phone rests this long before each: it may have joined the
 * Wi-Fi by then, and with nobody else waiting the room sleeps in between. */
const REST_MS = 20000

export interface Turns {
  /** The song whose turn it is, or null while all of them rest. */
  take(songs: readonly PublicItem[]): PublicItem | null
  /** How long until the first of them has rested enough, in milliseconds. */
  restLeft(songs: readonly PublicItem[]): number
  endRest(): void
  /** The turn came to nothing, because of the phone or of this song alone.
   * Returns how often it did since there was last news. */
  failed(itemId: string, guestId: string, isSong: boolean): number
  /** The turn ended early, to make room for a new try. */
  cutShort(guestId: string): void
  /** This phone's last turn did, so the next one gets all its time. */
  wasCutShort(guestId: string): boolean
  /** There may be a way now for this song and its phone. */
  hasNews(itemId: string, guestId: string): void
  /** The phone is there. */
  reached(guestId: string): void
  /** Everybody gets their quick tries back. */
  startAfresh(): void
}

export function createTurns(): Turns {
  // All of these are by song, or by guest when the phone couldn't be reached,
  // which goes for all its songs.
  /** Failed tries since there was last news. */
  let tries: Record<string, number> = {}
  let restsUntil: Record<string, number> = {}
  /** When each last had its turn for nothing, as a running number. */
  const last: Record<string, number> = {}
  let turn = 0
  /** Who went before their turn since somebody had theirs: guests, and songs
   * that broke off. */
  let early: string[] = []
  const isCut: Record<string, boolean> = {}

  const most = (of: Record<string, number>, item: PublicItem): number =>
    Math.max(of[item.id] ?? 0, of[item.guestId] ?? 0)
  const mayGoEarly = (item: PublicItem): boolean =>
    most(tries, item) === 0 &&
    early.indexOf(item.id) === -1 &&
    early.indexOf(item.guestId) === -1
  const isBefore = (one: PublicItem, other: PublicItem): boolean =>
    mayGoEarly(one) === mayGoEarly(other)
      ? most(last, one) < most(last, other)
      : mayGoEarly(one)

  return {
    take(songs) {
      let next: PublicItem | null = null
      /** When the one who waits longest had its turn. */
      let longest = Infinity
      for (const each of songs) {
        if (most(restsUntil, each) > Date.now()) continue
        if (next === null || isBefore(each, next)) next = each
        longest = Math.min(longest, most(last, each))
      }
      if (next !== null)
        early = most(last, next) > longest ? early.concat(next.guestId) : []
      return next
    },
    restLeft(songs) {
      const ends = songs.map((item) => most(restsUntil, item))
      return Math.max(0, Math.min(...ends) - Date.now())
    },
    endRest() {
      restsUntil = {}
    },
    failed(itemId, guestId, isSong) {
      const id = isSong ? itemId : guestId
      const count = (tries[id] ?? 0) + 1
      tries[id] = count
      if (count >= TRIES) restsUntil[id] = Date.now() + REST_MS
      last[id] = turn += 1
      // Its phone was there, and may go early again with another song.
      if (isSong) early = early.concat(itemId)
      delete isCut[guestId]
      return count
    },
    cutShort(guestId) {
      last[guestId] = turn += 1
      isCut[guestId] = true
    },
    wasCutShort: (guestId) => isCut[guestId] === true,
    hasNews(itemId, guestId) {
      for (const id of [itemId, guestId]) {
        delete tries[id]
        delete restsUntil[id]
      }
    },
    reached(guestId) {
      delete tries[guestId]
      delete restsUntil[guestId]
      delete last[guestId]
      delete isCut[guestId]
      early = early.filter((id) => id !== guestId)
    },
    startAfresh() {
      tries = {}
      restsUntil = {}
    },
  }
}
