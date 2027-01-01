// @vitest-environment node
// ============================================================
// Collections sync integration — two devices, one account, a bad network
// ============================================================
//
// The page's own vault and sync against the real worker over SQLite. A device
// here is what the page keeps in the browser; killing it throws the page away
// and opens a new one from what was kept.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { dice } from './collections-browser.fixture'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

// The page's types need the DOM, which this program doesn't have: only the part
// used here is written down (as in client-api-integration.test.ts).
interface Doc {
  title: string
  entries: {
    id: string
    done: { statement: string } | null
    typed: { text: { statement?: string } } | null
  }[]
}
interface Kept {
  id: string
  doc: Doc
  at: string | null
  gone: boolean
  touched: number
}
interface Vault {
  ready: Promise<void>
  settled: () => Promise<void>
  all: () => Kept[]
  get: (id: string) => Kept | undefined
  put: (kept: Kept) => Kept
  drop: (id: string) => void
  toBin: (binned: { col: string; doc: Doc; isOwn: boolean }) => string
  fromBin: (id: string) => unknown
  bin: () => {
    id: string
    col: string
    doc: Doc
    entry?: { id: string }
    after?: string | null
  }[]
}
interface Sync {
  state: () => string
  touched: (id: string) => void
  flush: () => void
  leave: () => void
  wake: () => Promise<boolean>
  watch: (id: string | null) => void
  isRefused: (id: string) => boolean
  stop: () => void
}
interface News {
  kind: string
  id: string
  to?: string
}
interface SyncHost {
  vault: Vault
  api: string
  token: () => string
  fetch: (url: string, init: RequestInit) => Promise<Response>
  later: (act: () => void, ms: number) => () => void
  now: () => number
  changed: (id: string, merged: unknown) => void
  news: (news: News) => void
  moved: () => void
}

const { openVault, isUnsent, newKept } = await vi.importActual<{
  openVault: (options: {
    owner: string
    shelf: unknown
    mirror: unknown
    now: () => number
  }) => Vault
  isUnsent: (kept: Kept) => boolean
  newKept: (id: string, doc: Doc, touched: number) => Kept
}>('../../games-worker/client/collections-vault')
const { openSync } = await vi.importActual<{
  openSync: (host: SyncHost) => Sync
}>('../../games-worker/client/collections-sync')
const docs = await vi.importActual<{
  newDoc: (gameId: string, locale: string) => Doc
  setField: (doc: Doc, page: string, field: string, value: string) => Doc
  putEntry: (doc: Doc, page: string, change: unknown) => Doc
  cutEntry: (doc: Doc, page: string, id: string) => Doc
  askedBack: (doc: Doc, page: string) => Doc
  docKey: (doc: Doc) => string
}>('../../games-worker/client/collections-doc')

const API = 'https://api.test'
const ID = '11111111-1111-4111-8111-111111111111'
const LIST = /^GET \/api\/partyCollections$/

let sqlite: DatabaseSync
let env: Env
let token: string
let now: number

type Fault = 'none' | 'lost request' | 'lost answer' | 'error' | 'busy'

/** Time that stands still until somebody moves it. */
class Clock {
  private timers: { at: number; act: () => void }[] = []

  later = (act: () => void, ms: number): (() => void) => {
    const timer = { at: now + ms, act }
    this.timers.push(timer)
    return () => {
      this.timers = this.timers.filter((t) => t !== timer)
    }
  }

  async pass(ms: number): Promise<void> {
    const until = now + ms
    for (;;) {
      await settle()
      const next = this.timers
        .filter((t) => t.at <= until)
        .sort((a, b) => a.at - b.at)[0]
      if (next === undefined) break
      now = Math.max(now, next.at)
      this.timers = this.timers.filter((t) => t !== next)
      next.act()
    }
    now = Math.max(now, until)
    await settle()
  }

  clear(): void {
    this.timers = []
  }
}

let underway = 0

/** Lets every request and promise that is under way finish. */
async function settle(): Promise<void> {
  let quiet = 0
  while (quiet < 4) {
    await new Promise((resolve) => setImmediate(resolve))
    quiet = underway === 0 ? quiet + 1 : 0
  }
}

const settleTasks = async (): Promise<void> => {
  for (let n = 0; n < 5; n += 1) {
    await new Promise((resolve) => setImmediate(resolve))
  }
}

let pages = 0

class Device {
  readonly map: { [key: string]: string } = {}
  readonly mirrored: { [key: string]: string } = {}
  readonly clock = new Clock()
  readonly news: News[] = []
  readonly calls: { method: string; path: string; status: number }[] = []
  fault: () => Fault = () => 'none'
  /** Runs before a request reaches the worker. */
  overtake: () => Promise<unknown> = async () => {}
  /** The account as it answers this device. */
  reword: (text: string) => string = (text) => text
  /** Holds an answer back. */
  hold: (call: string) => Promise<unknown> = async () => {}
  vault!: Vault
  sync!: Sync
  page = ''

  async open(): Promise<this> {
    pages += 1
    this.page = `p${pages}`
    this.clock.clear()
    const mirrored = this.mirrored
    this.vault = openVault({
      owner: 'writer',
      now: () => now,
      shelf: {
        get: (key: string) => this.map[key] ?? null,
        set: (key: string, value: string) => {
          this.map[key] = value
          return true
        },
        remove: (key: string) => delete this.map[key],
        keys: () => Object.keys(this.map),
        onOutside: () => {},
      },
      mirror: {
        all: async () => ({ ...mirrored }),
        put: async (
          key: string,
          value: string | null,
          join: (key: string, a: string | null, b: string) => string | null,
        ) => {
          const old = mirrored[key]
          const next = old === undefined ? value : join(key, value, old)
          if (next === null) delete mirrored[key]
          else mirrored[key] = next
          return true
        },
      },
    })
    await this.vault.settled()
    const clock = this.clock
    this.sync = openSync({
      vault: this.vault,
      api: API,
      token: () => token,
      fetch: (url, init) => this.fetch(url, init),
      later: (act, ms) => clock.later(act, ms),
      now: () => now,
      changed: () => {},
      news: (news) => this.news.push(news),
      moved: () => {},
    })
    return this
  }

  private async fetch(url: string, init: RequestInit): Promise<Response> {
    underway += 1
    try {
      return await this.answer(url, init)
    } finally {
      underway -= 1
    }
  }

  /** Nobody waits for something that a test holds back. */
  private async untracked(held: Promise<unknown>): Promise<void> {
    underway -= 1
    await held
    underway += 1
  }

  private async answer(url: string, init: RequestInit): Promise<Response> {
    const fault = this.fault()
    const { page } = this
    if (fault === 'lost request') throw new TypeError('Failed to fetch')
    if (fault === 'error') return new Response('{}', { status: 503 })
    if (fault === 'busy') {
      const headers = { 'Retry-After': '7' }
      return new Response('{}', { status: 429, headers })
    }
    await this.untracked(this.overtake())
    const { method = 'GET', headers, body } = init
    const response = await worker.fetch(
      new Request(url, { method, headers, body }),
      env,
      {} as ExecutionContext,
    )
    const path = url.slice(API.length)
    this.calls.push({ method, path, status: response.status })
    await this.untracked(this.hold(`${method} ${path}`))
    if (fault === 'lost answer') throw new TypeError('Failed to fetch')
    // The page that asked is gone: nobody is there to hear the answer.
    if (page !== this.page) throw new TypeError('Nobody listens')
    const text = await response.text()
    return new Response(response.status === 204 ? null : this.reword(text), {
      status: response.status,
      headers: response.headers,
    })
  }

  /** The browser goes on without this page, or is gone with `early` on disk. */
  async kill(early?: { [key: string]: string }): Promise<void> {
    this.sync.stop()
    this.page = ''
    await this.vault.settled()
    if (early !== undefined) {
      for (const key of Object.keys(this.map)) delete this.map[key]
      Object.assign(this.map, early)
    }
    await this.open()
  }

  /** Keeps the answers to some requests back, until told otherwise. */
  holdBack(calls: RegExp): () => void {
    let letGo = (): void => {}
    const held = new Promise<void>((resolve) => (letGo = resolve))
    this.hold = (call) => (calls.test(call) ? held : Promise.resolve())
    return letGo
  }

  /** Waits until so many requests were made since `calls` was emptied. */
  async asked(count: number): Promise<void> {
    while (this.calls.length < count) {
      await new Promise((resolve) => setImmediate(resolve))
    }
    await new Promise((resolve) => setTimeout(resolve, 5))
  }

  /** Fetches everything and lets what follows from it finish. */
  async wake(): Promise<void> {
    await this.sync.wake()
    await settle()
  }

  change(edit: (doc: Doc) => Doc, id = ID): void {
    const fresh = newKept(id, docs.newDoc('debate', 'hr'), now)
    const kept = this.vault.get(id) ?? fresh
    this.vault.put({ ...kept, doc: edit(kept.doc), touched: now })
    this.sync.touched(id)
  }

  type(entry: string, statement: string, id = ID): void {
    this.change(
      (doc) =>
        docs.putEntry(doc, this.page, {
          id: entry,
          done: null,
          typed: { kind: 'choice', correct: 0, text: { statement } },
        }),
      id,
    )
  }

  cut(entry: string, id = ID): void {
    this.change((doc) => docs.cutEntry(doc, this.page, entry), id)
  }

  remove(id = ID): void {
    const kept = this.vault.get(id)
    if (kept === undefined) return
    this.vault.toBin({ col: id, doc: kept.doc, isOwn: true })
    const touched = Math.max(now, kept.touched + 1)
    this.vault.put({ ...kept, gone: true, touched })
    this.sync.touched(id)
  }

  /** The way back, before the account has taken the deletion. */
  bring(id = ID): void {
    const binned = this.vault.bin().filter(({ col }) => col === id)[0]
    const there = this.vault.get(id)
    if (binned === undefined || there === undefined) return
    const doc = docs.askedBack(there.doc, this.page)
    const touched = there.touched + 1
    this.vault.put({ ...there, doc, gone: false, touched })
    this.vault.fromBin(binned.id)
    this.sync.touched(id)
  }

  texts(id = ID): string[] | null {
    const kept = this.vault.get(id)
    return kept === undefined || kept.gone ? null : statements(kept.doc)
  }
}

const statements = (doc: Doc): string[] =>
  doc.entries.map((e) => e.typed?.text.statement ?? e.done?.statement ?? '')

/** What the account holds, as the page on another device would read it. */
async function account(id = ID): Promise<string[] | null> {
  const other = new Device()
  await other.open()
  await other.wake()
  const texts = other.texts(id)
  other.sync.stop()
  return texts
}

async function signUp(): Promise<string> {
  const response = await worker.fetch(
    new Request(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'writer@example.com',
        password: 'secret123',
        displayName: 'Writer',
      }),
    }),
    env,
    {} as ExecutionContext,
  )
  return ((await response.json()) as { token: string }).token
}

let phone: Device
let pc: Device

beforeEach(async () => {
  vi.stubGlobal('window', globalThis)
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    JWT_SECRET: 'party-collections-sync-integration-secret',
    ALLOWED_ORIGINS: 'http://localhost',
  }
  now = Date.now()
  token = await signUp()
  phone = await new Device().open()
  pc = await new Device().open()
})

afterEach(() => {
  phone.sync.stop()
  pc.sync.stop()
  vi.unstubAllGlobals()
  sqlite.close()
})

describe('writing', () => {
  it('is in the account two seconds after the last key', async () => {
    phone.type('a', 'Lje')
    await phone.clock.pass(1_500)
    phone.type('a', 'Ljeto')
    await phone.clock.pass(1_900)
    expect(await account()).toBeNull()
    expect(phone.sync.state()).toBe('idle')
    await phone.clock.pass(200)
    expect(await account()).toEqual(['Ljeto'])
    expect(isUnsent(phone.vault.get(ID) as Kept)).toBe(false)
    expect(phone.calls.map((c) => c.method)).toEqual(['POST'])
  })

  it('gets there while somebody types without a pause', async () => {
    for (let n = 1; n <= 30; n += 1) {
      phone.type('a', 'x'.repeat(n))
      await phone.clock.pass(1_000)
    }
    expect(phone.calls.length).toBeGreaterThanOrEqual(2)
    expect(phone.calls.length).toBeLessThanOrEqual(3)
    expect((await account())?.[0]?.length).toBeGreaterThan(20)
  })

  it('goes at once when the field is left or the page closes', async () => {
    phone.type('a', 'Ljeto')
    phone.sync.flush()
    await settle()
    expect(await account()).toEqual(['Ljeto'])
    phone.type('a', 'Ljeto je')
    phone.sync.leave()
    await settle()
    expect(await account()).toEqual(['Ljeto je'])
  })

  it('goes on without a network, and arrives as soon as there is one', async () => {
    phone.fault = () => 'lost request'
    phone.type('a', 'Bez mreže')
    await phone.clock.pass(10_000)
    expect(phone.sync.state()).toBe('offline')
    phone.type('b', 'I dalje bez nje')
    await phone.kill()
    expect(phone.texts()).toEqual(['Bez mreže', 'I dalje bez nje'])
    await phone.clock.pass(120_000)
    expect(await account()).toBeNull()
    phone.fault = () => 'none'
    await phone.wake()
    expect(await account()).toEqual(['Bez mreže', 'I dalje bez nje'])
    expect(phone.sync.state()).toBe('idle')
  })

  it('tries again by itself, later and later, and as the server asks', async () => {
    phone.fault = () => 'busy'
    phone.type('a', 'Gužva')
    await phone.clock.pass(2_100)
    expect(phone.sync.state()).toBe('waiting')
    phone.fault = () => 'none'
    await phone.clock.pass(6_000)
    expect(await account()).toBeNull()
    await phone.clock.pass(1_000)
    expect(await account()).toEqual(['Gužva'])
    // The page is on another origin: it reads only what it is told it may.
    const { headers } = await worker.fetch(
      new Request(`${API}/api/partyCollections`),
      env,
      {} as ExecutionContext,
    )
    expect(headers.get('Access-Control-Expose-Headers')).toContain(
      'Retry-After',
    )
  })

  it('makes one collection out of a create whose answer got lost', async () => {
    phone.fault = () => 'lost answer'
    phone.type('a', 'Jednom')
    await phone.clock.pass(2_100)
    phone.fault = () => 'none'
    phone.type('a', 'Jednom i dalje')
    await phone.clock.pass(5_000)
    expect(await account()).toEqual(['Jednom i dalje'])
    expect(
      sqlite.prepare('SELECT COUNT(*) AS n FROM partyCollections').get(),
    ).toEqual({ n: 1 })
  })

  it('keeps what the account refuses, and tries again after a change', async () => {
    const long = Array.from({ length: 110 }, (_, n) => `e${n}`)
    for (const entry of long) phone.type(entry, 'Predugačak popis')
    await phone.clock.pass(5_000)
    expect(phone.sync.isRefused(ID)).toBe(true)
    const calls = phone.calls.length
    await phone.clock.pass(50_000)
    expect(phone.calls.length).toBe(calls)
    for (const entry of long.slice(50)) phone.cut(entry)
    await phone.clock.pass(5_000)
    expect(phone.sync.isRefused(ID)).toBe(false)
    expect(await account()).toHaveLength(50)
  })

  it('sends a text once, however the account reads it back', async () => {
    phone.reword = (text) => text.split('Ljeto').join('Leto')
    phone.type('a', 'Ljeto')
    await phone.clock.pass(3_000)
    phone.type('a', 'Ljeto je')
    await phone.clock.pass(60_000)
    expect(phone.calls.map((c) => c.method)).toEqual(['POST', 'PATCH'])
    expect(phone.texts()).toEqual(['Ljeto je'])
  })

  it('stops at a dead sign-in and goes on after the next one', async () => {
    const good = token
    token = 'dead'
    phone.type('a', 'Odjavljen')
    await phone.clock.pass(60_000)
    expect(phone.sync.state()).toBe('signin')
    expect(phone.calls).toHaveLength(1)
    token = good
    await phone.wake()
    expect(await account()).toEqual(['Odjavljen'])
  })
})

describe('two devices', () => {
  beforeEach(async () => {
    phone.type('a', 'Prva')
    phone.type('b', 'Druga')
    await phone.clock.pass(3_000)
    await pc.wake()
  })

  it('continue where the other one stopped, half a word included', async () => {
    phone.type('c', 'Treća, nedovr')
    await phone.clock.pass(3_000)
    await pc.wake()
    expect(pc.texts()).toEqual(['Prva', 'Druga', 'Treća, nedovr'])
  })

  it('both open: each hears of the other, and nobody is overwritten', async () => {
    pc.sync.watch(ID)
    phone.type('a', 'Prva, s mobitela')
    await phone.clock.pass(3_000)
    pc.type('b', 'Druga, s računala')
    await pc.clock.pass(3_000)
    const both = ['Prva, s mobitela', 'Druga, s računala']
    expect(pc.texts()).toEqual(both)
    phone.sync.watch(ID)
    await phone.clock.pass(21_000)
    expect(phone.texts()).toEqual(both)
  })

  it('asks for a few bytes while nothing changes', async () => {
    pc.calls.length = 0
    pc.sync.watch(ID)
    await pc.clock.pass(61_000)
    expect(pc.calls.length).toBe(3)
    expect(pc.calls.every((c) => c.path.includes('/count?'))).toBe(true)
    pc.sync.watch(null)
    await pc.clock.pass(61_000)
    expect(pc.calls.length).toBe(3)
  })

  it('a collection taken away is gone on the other one, and in its bin', async () => {
    phone.remove()
    await phone.clock.pass(3_000)
    expect(await account()).toBeNull()
    expect(phone.vault.all()).toEqual([])
    await pc.wake()
    expect(pc.texts()).toBeNull()
    expect(pc.news).toEqual([{ kind: 'deleted', id: ID }])
    expect(pc.vault.bin().map((b) => b.col)).toEqual([ID])
  })

  it('a collection the account lacked for a while comes back, and nobody deletes it', async () => {
    pc.reword = () => '[]'
    await pc.wake()
    expect(pc.texts()).toBeNull()
    pc.reword = (text) => text
    await pc.wake()
    expect(pc.texts()).toEqual(['Prva', 'Druga'])
    await pc.clock.pass(5_000)
    expect(await account()).toEqual(['Prva', 'Druga'])
  })

  it('a question taken away waits in the bin of both', async () => {
    phone.cut('a')
    await phone.clock.pass(3_000)
    await pc.wake()
    expect(pc.texts()).toEqual(['Druga'])
    expect(pc.vault.bin().map((b) => [b.entry?.id, b.after])).toEqual([
      ['a', null],
    ])
    // Two versions of one question are no deletion.
    phone.type('b', 'Druga, s mobitela')
    pc.type('b', 'Druga, s računala')
    await phone.clock.pass(3_000)
    await pc.clock.pass(3_000)
    expect(pc.texts()).toHaveLength(2)
    expect(pc.vault.bin()).toHaveLength(1)
  })

  it('a collection somebody went on writing comes back', async () => {
    phone.fault = () => 'lost request'
    phone.remove()
    await phone.clock.pass(3_000)
    pc.type('c', 'Treća')
    await pc.clock.pass(3_000)
    phone.fault = () => 'none'
    await phone.wake()
    expect(phone.texts()).toEqual(['Prva', 'Druga', 'Treća'])
    expect(phone.news).toEqual([{ kind: 'revived', id: ID }])
  })

  it('unsent writing brings back a collection taken away elsewhere', async () => {
    pc.fault = () => 'lost request'
    pc.type('c', 'Treća')
    await pc.clock.pass(3_000)
    phone.remove()
    await phone.clock.pass(3_000)
    pc.fault = () => 'none'
    await pc.wake()
    expect(await account()).toEqual(['Prva', 'Druga', 'Treća'])
    expect(pc.news).toEqual([{ kind: 'revived', id: ID }])
  })

  it('a list asked for before a collection came back takes nothing away', async () => {
    pc.remove()
    await pc.clock.pass(3_000)
    phone.type('c', 'Treća')
    const letGo = phone.holdBack(LIST)
    phone.calls.length = 0
    const woken = phone.sync.wake()
    await phone.asked(1)
    phone.sync.leave()
    await phone.asked(2)
    phone.sync.leave()
    await phone.asked(3)
    expect(phone.calls.map((c) => c.status)).toEqual([200, 404, 201])
    letGo()
    await woken
    expect(phone.texts()).toEqual(['Prva', 'Druga', 'Treća'])
    expect(await account()).toEqual(['Prva', 'Druga', 'Treća'])
  })

  it('a list that is late does not bring back what was deleted since', async () => {
    const letGo = phone.holdBack(LIST)
    phone.calls.length = 0
    const woken = phone.sync.wake()
    await phone.asked(1)
    phone.remove()
    phone.sync.flush()
    await phone.asked(2)
    expect(phone.calls.map((c) => c.status)).toEqual([200, 204])
    letGo()
    await woken
    expect(phone.texts()).toBeNull()
    await phone.clock.pass(1_000)
    expect(phone.vault.all()).toEqual([])
    expect(phone.news).toEqual([])
    expect(await account()).toBeNull()
  })

  it('a first save that lands after the page closed is taken back, when it was deleted', async () => {
    const other = '22222222-2222-4222-8222-222222222222'
    let goThrough = (): void => {}
    const held = new Promise<void>((resolve) => (goThrough = resolve))
    phone.overtake = () => held
    phone.type('a', 'Nova zbirka', other)
    phone.sync.flush()
    await settleTasks()
    phone.overtake = async () => {}
    phone.sync.stop()
    await phone.open()
    phone.remove(other)
    await phone.clock.pass(3_000)
    expect(phone.vault.get(other)).toBeUndefined()
    goThrough()
    await settle()
    expect(await account(other)).toEqual(['Nova zbirka'])
    await phone.wake()
    expect(phone.texts(other)).toBeNull()
    await phone.clock.pass(3_000)
    expect(await account(other)).toBeNull()
  })

  it('a list that is late does not bring back what was made and deleted since', async () => {
    const other = '22222222-2222-4222-8222-222222222222'
    const letGo = phone.holdBack(LIST)
    // The account gets to the list only after the new collection has arrived.
    let goThrough = (): void => {}
    const held = new Promise<void>((resolve) => (goThrough = resolve))
    phone.overtake = () => held
    const woken = phone.sync.wake()
    await settleTasks()
    phone.overtake = async () => {}
    phone.calls.length = 0
    phone.type('a', 'Nova zbirka', other)
    phone.sync.flush()
    await phone.asked(1)
    goThrough()
    await phone.asked(2)
    phone.remove(other)
    phone.sync.flush()
    await phone.asked(3)
    expect(phone.calls.map((c) => [c.method, c.status])).toEqual([
      ['POST', 201],
      ['GET', 200],
      ['DELETE', 204],
    ])
    letGo()
    await woken
    expect(phone.texts(other)).toBeNull()
    expect(await account(other)).toBeNull()
  })

  it('a deletion spares what another device wrote, also before the first save was heard of', async () => {
    const other = '22222222-2222-4222-8222-222222222222'
    // The page closes before the answer to its first save is there.
    phone.fault = () => 'lost answer'
    phone.type('a', 'Prvo pitanje', other)
    await phone.clock.pass(2_100)
    await pc.wake()
    pc.type('b', 'Drugo pitanje', other)
    await pc.clock.pass(3_000)
    phone.fault = () => 'none'
    phone.remove(other)
    await phone.clock.pass(10_000)
    expect(await account(other)).toEqual(['Prvo pitanje', 'Drugo pitanje'])
    expect(phone.texts(other)).toEqual(['Prvo pitanje', 'Drugo pitanje'])
    expect(phone.news).toEqual([{ kind: 'revived', id: other }])
  })

  it('a list asked for before a write leaves it written', async () => {
    const letGo = phone.holdBack(LIST)
    phone.calls.length = 0
    const woken = phone.sync.wake()
    await phone.asked(1)
    phone.type('a', 'Prva, nova')
    phone.sync.leave()
    await phone.asked(2)
    letGo()
    await woken
    expect(isUnsent(phone.vault.get(ID) as Kept)).toBe(false)
    await phone.clock.pass(5_000)
    expect(phone.calls.map((c) => c.method)).toEqual(['GET', 'PATCH'])
  })

  it('an answer that comes after newer news is old', async () => {
    const letGo = phone.holdBack(/^PATCH /)
    phone.calls.length = 0
    phone.type('a', 'Prva, s mobitela')
    phone.sync.leave()
    await phone.asked(1)
    await pc.wake()
    pc.type('b', 'Druga, s računala')
    await pc.clock.pass(3_000)
    await phone.sync.wake()
    letGo()
    await phone.clock.pass(5_000)
    expect(phone.texts()).toEqual(['Prva, s mobitela', 'Druga, s računala'])
    expect(isUnsent(phone.vault.get(ID) as Kept)).toBe(false)
    expect(phone.calls.map((c) => c.method)).toEqual(['PATCH', 'GET'])
  })

  it('a deletion right after writing takes its own text with it', async () => {
    phone.fault = () => 'lost answer'
    phone.type('a', 'Zadnja izmjena')
    await phone.clock.pass(2_100)
    phone.fault = () => 'none'
    phone.remove()
    await phone.clock.pass(10_000)
    expect(await account()).toBeNull()
    expect(phone.news).toEqual([])
  })

  it('a collection brought back while its deletion is on the way stays', async () => {
    const letGo = phone.holdBack(/^DELETE /)
    phone.calls.length = 0
    phone.remove()
    phone.sync.flush()
    await phone.asked(1)
    phone.bring()
    letGo()
    await phone.clock.pass(5_000)
    expect(phone.texts()).toEqual(['Prva', 'Druga'])
    expect(await account()).toEqual(['Prva', 'Druga'])
  })

  it('a deletion of a collection that may have arrived leaves nothing', async () => {
    const other = '22222222-2222-4222-8222-222222222222'
    phone.fault = () => 'lost answer'
    phone.type('a', 'Nova zbirka', other)
    await phone.clock.pass(2_100)
    expect(await account(other)).toEqual(['Nova zbirka'])
    phone.fault = () => 'none'
    phone.remove(other)
    await phone.clock.pass(10_000)
    expect(await account(other)).toBeNull()
    expect(phone.vault.get(other)).toBeUndefined()
  })

  it('an id somebody else has already becomes another one', async () => {
    const other = '33333333-3333-4333-8333-333333333333'
    sqlite
      .prepare(
        `INSERT INTO partyCollections (id, createdAt, updatedAt, userId, gameId, title, items)
         VALUES (?, '2026-01-01', '2026-01-01', 'stranger', 'quiz', 'Tuđa', '[]')`,
      )
      .run(other)
    phone.type('a', 'Moja', other)
    await phone.clock.pass(5_000)
    expect(phone.vault.get(other)).toBeUndefined()
    const [news] = phone.news
    expect(news).toMatchObject({ kind: 'renamed', id: other })
    expect(await account(news?.to)).toEqual(['Moja'])
  })
})

// ── At random ────────────────────────────────────────────────

const FAULTS: readonly Fault[] = [
  'lost request',
  'lost answer',
  'lost answer',
  'error',
  'busy',
]

const SEEDS = 40
const STEPS = 30

describe('two devices on a bad network, killed again and again', () => {
  it('lose no text, bring none back, and end with the same collection', async () => {
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      const roll = dice(seed)
      // The worker's clock is the real one: many histories in one minute.
      sqlite.exec('DELETE FROM partyCollections; DELETE FROM auth_ratelimit')
      const devices = [await new Device().open(), await new Device().open()]
      const alive = new Set<string>()
      let isBad = true
      devices.forEach((device, at) => {
        const other = devices[1 - at] as Device
        device.fault = () =>
          isBad && roll(3) === 0
            ? (FAULTS[roll(FAULTS.length)] as Fault)
            : 'none'
        let isOvertaking = false
        device.overtake = async () => {
          if (!isBad || isOvertaking || roll(8) !== 0) return
          isOvertaking = true
          const { overtake } = other
          other.overtake = async () => {}
          await other.sync.wake()
          other.overtake = overtake
          isOvertaking = false
        }
      })
      let count = 0
      let early: { [key: string]: string } | null = null

      for (let step = 0; step < STEPS; step += 1) {
        const device = devices[roll(2)] as Device
        const entries = device.vault.get(ID)?.doc.entries ?? []
        const entry = entries[roll(Math.max(1, entries.length))]
        const before = device.texts() ?? []
        count += 1
        const text = `Tvrdnja ${count}`
        const dot = roll(16)
        if (dot < 3 || (entry === undefined && dot < 9)) {
          device.type(`${device.page}-${count}`, text)
          alive.add(text)
        } else if (dot < 7 && entry !== undefined) {
          alive.delete(before[entries.indexOf(entry)] ?? '')
          device.type(entry.id, text)
          alive.add(text)
        } else if (dot < 8 && entry !== undefined) {
          alive.delete(before[entries.indexOf(entry)] ?? '')
          device.cut(entry.id)
        } else if (dot < 9) {
          early = { ...device.map }
        } else if (dot < 10) {
          await device.kill()
        } else if (dot < 11) {
          // localStorage as it was a while ago; the mirror has everything.
          await device.kill(early !== null && roll(2) === 0 ? {} : undefined)
        } else if (dot < 12) {
          device.sync.leave()
          if (roll(2) === 0) await device.kill()
        } else if (dot < 13) {
          void device.sync.wake()
          await settle()
        } else {
          await device.clock.pass(500 * (1 + roll(12)))
        }
      }

      isBad = false
      for (let round = 0; round < 3; round += 1) {
        for (const device of devices) {
          await device.wake()
          await device.clock.pass(70_000)
        }
      }
      const final = (await account()) ?? []
      const lost = [...alive].filter((text) => !final.includes(text))
      const revived = final.filter((text) => !alive.has(text))
      expect({ lost, revived }, `seed ${seed}`).toEqual({
        lost: [],
        revived: [],
      })
      for (const device of devices) {
        expect(device.texts() ?? [], `seed ${seed}`).toEqual(final)
        device.sync.stop()
      }
    }
  }, 60_000)
})
