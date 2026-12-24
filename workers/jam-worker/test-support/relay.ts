// The relay's desk with a storage of its own, and Cloudflare's side of the
// relay to go with it: it lends, takes back and counts, for tests.

import type { Env } from '../src/env'
import { RelayDesk } from '../src/relay-desk'

export const RELAY_KEYS = { TURN_KEY_ID: 'k', TURN_KEY_API_TOKEN: 't' }
export const METER_KEYS = {
  RELAY_USAGE_TOKEN: 'may-read',
  RELAY_ACCOUNT_ID: '0123456789abcdef0123456789abcdef',
}

/** What the analytics say the relay sent, in bytes. */
export interface Sent {
  month: number
  today: number
  busiest: [username: string, bytes: number][]
}

export class FakeCloudflare {
  /** Null when the analytics don't answer. */
  sent: Sent | null = { month: 0, today: 0, busiest: [] }
  canLend = true
  canRevoke = true
  readonly lent: {
    username: string
    ttl: number
    customIdentifier?: string
  }[] = []
  readonly revoked: string[] = []
  /** How often the analytics were asked. */
  asked = 0
  /** A question it had before gets the answer from then, as with the real one. */
  private readonly answers = new Map<string, Sent>()

  readonly fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = String(input)
    if (url.endsWith('/graphql')) return this.count(String(init?.body))
    if (url.endsWith('/generate-ice-servers'))
      return this.lend(JSON.parse(String(init?.body)))
    const username = /\/credentials\/([^/]+)\/revoke$/.exec(url)?.[1]
    if (username === undefined) throw new Error(`Nobody answers at ${url}`)
    return this.revoke(decodeURIComponent(username))
  }

  private count(question: string): Response {
    this.asked++
    if (this.sent === null) return new Response('no', { status: 503 })
    const answer = this.answers.get(question) ?? this.sent
    this.answers.set(question, answer)
    const { month, today, busiest } = answer
    const all = (bytes: number): unknown[] =>
      bytes === 0 ? [] : [{ sum: { egressBytes: bytes } }]
    const account = {
      month: all(month),
      today: all(today),
      busiest: busiest.map(([username, egressBytes]) => ({
        dimensions: { username },
        sum: { egressBytes },
      })),
    }
    return Response.json({
      data: { viewer: { accounts: [account] } },
      errors: null,
    })
  }

  private lend(wish: { ttl: number; customIdentifier?: string }): Response {
    if (!this.canLend) return new Response('no', { status: 500 })
    const username = `user-${this.lent.length + 1}`
    this.lent.push({ username, ...wish })
    const iceServers = [
      { urls: ['stun:x'] },
      { urls: ['turn:y'], username, credential: 'c' },
    ]
    return Response.json({ iceServers }, { status: 201 })
  }

  private revoke(username: string): Response {
    if (!this.canRevoke) return new Response('no', { status: 500 })
    this.revoked.push(username)
    return new Response(null, { status: 204 })
  }
}

/** Cloudflare with nothing sent so far, and `mint` for all but the count. */
export const countedBy =
  (mint: (...asked: Parameters<typeof fetch>) => Promise<Response>) =>
  (...asked: Parameters<typeof fetch>): Promise<Response> =>
    String(asked[0]).endsWith('/graphql')
      ? new FakeCloudflare().fetch(...asked)
      : mint(...asked)

/** Copies what it is given, as the real one does. */
export class FakeStorage {
  alarm: number | null = null
  private readonly values = new Map<string, unknown>()

  async get<T>(key: string): Promise<T | undefined> {
    return structuredClone(this.values.get(key)) as T | undefined
  }
  async put(key: string, value: unknown): Promise<void> {
    this.values.set(key, structuredClone(value))
  }
  async getAlarm(): Promise<number | null> {
    return this.alarm
  }
  async setAlarm(time: number): Promise<void> {
    this.alarm = time
  }
}

/** A desk that has read its storage. */
export async function openDesk(
  env: Partial<Env>,
  storage = new FakeStorage(),
): Promise<RelayDesk> {
  let ready: Promise<unknown> = Promise.resolve()
  const ctx = {
    storage,
    blockConcurrencyWhile: (work: () => Promise<unknown>) => {
      ready = work()
      return ready
    },
  }
  const desk = new RelayDesk(ctx as unknown as DurableObjectState, env as Env)
  await ready
  return desk
}

/** The binding that finds it. */
export function deskBinding(env: Partial<Env>): Env['RELAY_DESK'] {
  let desk: Promise<RelayDesk> | undefined
  return {
    idFromName: (name: string) => ({ name }),
    get: () => ({
      lend: async (...wish: Parameters<RelayDesk['lend']>) =>
        (await (desk ??= openDesk(env))).lend(...wish),
    }),
  } as unknown as Env['RELAY_DESK']
}
