// ============================================================
// Relay rules — how much of the relay may be used, and by whom
// ============================================================
//
// Cloudflare's relay sends 1,000 GB a month for nothing, for the whole account,
// and bills what comes after. It has no limit to set, so these are ours. They
// end well before that: what is sent shows in the count some minutes later.
//
// All of it is plain data in, plain data out. relay-desk.ts keeps the book.

import type { Reading } from './relay-meter'
import { dayOf } from './relay-meter'

const GB = 1e9
const MINUTE = 60 * 1000

/** Sent in 31 days, and in one, by all of our relays. Then the relay rests. */
export const MONTH_BYTES = 800 * GB
export const DAY_BYTES = 100 * GB
/** Sent by one access in a day. A full room of cameras, 1.75 Mbit/s each at the
 * most, stays below it for as long as an access is good. */
export const LOGIN_BYTES = 40 * GB
/** Accesses that are good at the same time, for everybody and for one home. */
export const MOST_LOGINS = 300
export const HOME_LOGINS = 60
/** Of them, the most for one of our products, where it has a limit of its own.
 * What the parties leave is Jam's. */
export const SHARES = { party: 150 }
/** For one room in a day: twelve people who come back four times. */
export const ROOM_LOGINS = 60
/** A count this old is none to lend by any more. */
export const COUNT_MS = 15 * MINUTE
/** And without a new one for so long, what is lent ends. */
export const BLIND_MS = 30 * MINUTE
/** How long a room is empty before its accesses end. Pages that find back into
 * their room go on with the access they have, so a break has to fit in. */
export const EMPTY_MS = 60 * MINUTE
/** Rooms the book counts for. With more of them in a day it starts over. */
const MOST_ROOMS = 5000

/** An access that somebody has. */
export interface Login {
  /** When it ends by itself. */
  until: number
  /** The product it is for, as Cloudflare's figures name it. */
  by?: string
  /** The Jam room it is for. */
  room?: string
  /** Stands for the address that asked. */
  home?: string
  /** Since when nobody is in that room. */
  empty?: number
}

export interface Book {
  day: string
  /** Accesses for each room today. */
  rooms: Record<string, number>
  /** By username. */
  logins: Record<string, Login>
}

export const emptyBook = (): Book => ({
  day: '',
  rooms: {},
  logins: {},
})

/** Drops what is over: accesses past their end, and yesterday's rooms. */
export function turnPage(book: Book, now: number): void {
  for (const [username, { until }] of Object.entries(book.logins))
    if (until <= now) delete book.logins[username]
  const today = dayOf(now)
  if (book.day === today) return
  book.day = today
  book.rooms = {}
}

/** The new count, as one to go by after the last. Within a day its sums only
 * grow, so one that has lost something makes no room again. An estimate can be
 * a bit too high, but when half of a large sum is gone, it is no count. */
export function follow(last: Reading | null, next: Reading): Reading {
  if (last === null || dayOf(last.at) !== dayOf(next.at)) return next
  if (last.month >= DAY_BYTES && next.month < last.month / 2)
    throw new Error('it has lost half of what was sent')
  const month = Math.max(last.month, next.month)
  const today = Math.max(last.today, next.today)
  return { ...next, month, today }
}

export const isUsedUp = ({ month, today }: Reading): boolean =>
  month >= MONTH_BYTES || today >= DAY_BYTES

/** What somebody asks for. */
export type Wish = Pick<Login, 'by' | 'room' | 'home'> & { seconds: number }

/** Why there is none to be had, or null when there is. */
export function refusal(
  book: Book,
  reading: Reading | null,
  { by, room, home }: Wish,
  now: number,
): string | null {
  if (reading === null) return 'no count'
  // What is used up stays so until a new count says otherwise.
  if (isUsedUp(reading)) return 'used up'
  if (now - reading.at >= COUNT_MS) return 'no count'
  const lent = Object.values(book.logins)
  if (lent.length >= MOST_LOGINS) return 'all lent'
  const share = Object.entries(SHARES).find(([name]) => name === by)?.[1]
  if (
    share !== undefined &&
    lent.filter((login) => login.by === by).length >= share
  )
    return 'its share is lent'
  const ofHome = lent.filter((login) => login.home === home)
  if (home !== undefined && ofHome.length >= HOME_LOGINS)
    return 'enough for this address'
  if (room !== undefined && (book.rooms[room] ?? 0) >= ROOM_LOGINS)
    return 'enough for this room'
  return null
}

/** Enters an access. `name` stands for it until Cloudflare has named it. */
export function enter(book: Book, name: string, login: Login): void {
  book.logins[name] = login
  const { room } = login
  if (Object.keys(book.rooms).length >= MOST_ROOMS) book.rooms = {}
  if (room !== undefined) book.rooms[room] = (book.rooms[room] ?? 0) + 1
}

/** Strikes out an access that Cloudflare never gave. */
export function strikeOut(book: Book, name: string): void {
  const room = book.logins[name]?.room
  if (room !== undefined && book.rooms[room] !== undefined) book.rooms[room]--
  delete book.logins[name]
}

/** The accesses that end now, those that sent the most first. */
export function toEnd(
  book: Book,
  reading: Reading | null,
  now: number,
): string[] {
  const isAll =
    reading === null || isUsedUp(reading) || now - reading.at >= BLIND_MS
  const ending = (reading?.busiest ?? [])
    .filter(([, bytes]) => isAll || bytes >= LOGIN_BYTES)
    .map(([username]) => username)
    .filter((username) => username in book.logins)
  const others = Object.entries(book.logins)
    .filter(([username]) => !ending.includes(username))
    .filter(([, { empty = now }]) => isAll || now - empty >= EMPTY_MS)
    .map(([username]) => username)
  return [...ending, ...others]
}
