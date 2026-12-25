// ============================================================
// Relay desk — lends the relay, and ends it before it costs anything
// ============================================================
//
// Every access to Cloudflare's relay comes from here, from one object for the
// whole Worker. While somebody has one, it reads every two minutes how much the
// relay has sent, and takes them back when it is enough (relay-rules.ts), or
// when it can't tell. A relay that rests is no error: rooms and parties go on
// over the direct way.

import { DurableObject } from 'cloudflare:workers'
import type { Env } from './env'
import type { Reading } from './relay-meter'
import { hasMeter, readMeter } from './relay-meter'
import type { Book, Login, Wish } from './relay-rules'
import { emptyBook, enter, follow, refusal, strikeOut, toEnd, turnPage, } from './relay-rules'
import { roomHasActivePeers } from './room-activity-core'
import type { RTCIceServerLike } from './turn'
import { isTurnOn, mintIceServers, revokeLogin } from './turn'

const MINUTE = 60_000
const LOOK_EVERY = 2 * MINUTE
/** Somebody who asks waits for a new count only when the last one is older. */
const FRESH = 5 * MINUTE
/** And no longer than this. An answer that comes later serves the next one. */
const PATIENCE = 2000
/** When Cloudflare gives no count, it is asked again after 20 seconds. If there
 * was none before, nobody gets the relay until then. */
const RETRY = MINUTE / 3
/** Taken back in one go. Each is a call to Cloudflare. */
const AT_ONCE = 40

const pause = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))
const inGB = (bytes: number): number => Number((bytes / 1e9).toPrecision(3))

/** Stands for an address in the book, which keeps none. Nobody can turn it back
 * without the relay's key. */
async function markOf(env: Env, address: string): Promise<string> {
  const bytes = (text: string): Uint8Array => new TextEncoder().encode(text)
  const key = await crypto.subtle.importKey(
    'raw',
    bytes(env.TURN_KEY_API_TOKEN ?? ''),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mark = await crypto.subtle.sign('HMAC', key, bytes(address))
  return btoa(String.fromCharCode(...new Uint8Array(mark, 0, 12)))
}

export class RelayDesk extends DurableObject<Env> {
  private book: Book = emptyBook()
  private reading: Reading | null = null
  private asking = Promise.resolve()
  private askedAt = -Infinity

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    void ctx.blockConcurrencyWhile(async () => {
      this.book = (await ctx.storage.get<Book>('book')) ?? emptyBook()
      this.reading = (await ctx.storage.get<Reading>('reading')) ?? null
    })
  }

  /** The ICE servers with the relay among them, or null when there is none to
   * be had. `user` names the product, here and in Cloudflare's figures. */
  async lend(
    user: string,
    wish: Omit<Wish, 'by'>,
  ): Promise<RTCIceServerLike[] | null> {
    const { seconds, room } = wish
    const home =
      wish.home === undefined ? undefined : await markOf(this.env, wish.home)
    await Promise.race([this.count(FRESH), pause(PATIENCE)])
    const { book, reading } = this
    const now = Date.now()
    turnPage(book, now)
    const why = refusal(book, reading, { seconds, by: user, room, home }, now)
    if (why !== null) {
      console.warn(`[relay] none for ${user}: ${why}`)
      return null
    }
    // In the book before Cloudflare is asked: others ask while this one waits.
    const login: Login = { until: now + seconds * 1000, by: user, room, home }
    const name = crypto.randomUUID()
    enter(book, name, login)
    const { iceServers, source } = await mintIceServers(this.env, fetch, {
      ttl: seconds,
      customIdentifier: user,
    })
    // One without a name can't be taken back, so it isn't given out.
    const { username = '' } =
      iceServers.find((each) => each.username !== undefined) ?? {}
    if (source !== 'turn' || username === '') {
      strikeOut(book, name)
      return null
    }
    delete book.logins[name]
    book.logins[username] = login
    await this.save()
    if ((await this.ctx.storage.getAlarm()) === null)
      await this.ctx.storage.setAlarm(Date.now() + LOOK_EVERY)
    return iceServers
  }

  /** Looks at what is lent, for as long as anything is. */
  override async alarm(): Promise<void> {
    const { book } = this
    turnPage(book, Date.now())
    const lent = Object.keys(book.logins)
    if (lent.length === 0) return this.save()
    // First of all, so that it goes on whatever comes of this look.
    await this.ctx.storage.setAlarm(Date.now() + LOOK_EVERY)
    await this.count(0)
    await this.lookIntoRooms()
    console.info(`[relay] ${lent.length} lent, ${this.sentSoFar()}`)
    const ending = isTurnOn(this.env)
      ? toEnd(book, this.reading, Date.now())
      : lent
    const batch = ending.slice(0, AT_ONCE)
    const isGone = await Promise.all(
      batch.map((username) => revokeLogin(this.env, username)),
    )
    for (const username of batch.filter((_, n) => isGone[n]))
      delete book.logins[username]
    await this.save()
    if (ending.length > batch.length && isGone.includes(true))
      await this.ctx.storage.setAlarm(Date.now() + 1000)
  }

  /** Who has left: an access is no use to an empty room. */
  private async lookIntoRooms(): Promise<void> {
    const logins = Object.values(this.book.logins)
    const rooms = new Set(logins.map(({ room }) => room))
    await Promise.all(
      [...rooms].map(async (room) => {
        if (room === undefined) return
        const isActive = await roomHasActivePeers(this.env, room)
        for (const login of logins)
          if (login.room === room)
            login.empty = isActive ? undefined : (login.empty ?? Date.now())
      }),
    )
  }

  /** The count in the log's words. */
  private sentSoFar(): string {
    const { reading, book } = this
    if (reading === null) return 'no count'
    const { at, today, month, busiest } = reading
    const [, most] = busiest.find(([name]) => name in book.logins) ?? ['', 0]
    const age = Math.round((Date.now() - at) / MINUTE)
    return `${inGB(today)} GB today, ${inGB(month)} GB in 31 days, ${inGB(most)} GB by one of them, counted ${age} min ago`
  }

  /** Asks for a new count, unless the last one is younger than `maxAge`. */
  private async count(maxAge: number): Promise<void> {
    const { reading } = this
    if (reading !== null && Date.now() - reading.at < maxAge) return
    if (Date.now() - this.askedAt >= RETRY && hasMeter(this.env))
      this.asking = this.ask()
    await this.asking
  }

  private async ask(): Promise<void> {
    this.askedAt = Date.now()
    try {
      const next = await readMeter(this.env, this.askedAt)
      this.reading = follow(this.reading, next)
      await this.ctx.storage.put('reading', this.reading)
    } catch (error) {
      console.error(`[relay] no count: ${String(error)}`)
    }
  }

  private save(): Promise<void> {
    return this.ctx.storage.put('book', this.book)
  }
}

/** Asks the desk for the relay. Null when there is none to be had. */
export async function borrowRelay(
  env: Env,
  user: string,
  wish: Omit<Wish, 'by'>,
): Promise<RTCIceServerLike[] | null> {
  if (!isTurnOn(env)) return null
  try {
    const desk = env.RELAY_DESK.get(env.RELAY_DESK.idFromName('relay'))
    return await desk.lend(user, wish)
  } catch (error) {
    // No desk, no relay: nobody would end what is lent past it.
    console.error(`[relay] desk out of reach: ${String(error)}`)
    return null
  }
}
