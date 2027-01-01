// ============================================================
// Collections browsers — the page without its screen, in several tabs
// ============================================================
//
// Time stands still until a test moves it. The tabs of one browser share its
// localStorage and its second copy, and hear of each other a moment later. The
// account is the real worker over SQLite.

import { webcrypto } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

// The page's types need the DOM, which this program doesn't have: only the part
// used here is written down (as in client-api-integration.test.ts).
interface Typed {
  prompt?: string
  answer?: string
  statement?: string
}
interface Entry {
  id: string
  done: Typed | null
  typed: { text: Typed } | null
  twin?: string
}
export interface Kept {
  id: string
  doc: {
    gameId: string
    title: string
    description: string
    entries: Entry[]
    /** How often each page changed the order, the place to go on at, the rest. */
    edits: { [part: string]: { [page: string]: number } }
  }
  others: OtherWords[]
}
export interface OtherWords {
  field: 'title' | 'description'
  text: string
  isSettled: boolean
}
interface Binned {
  id: string
  /** The collection it was in, or is. */
  col: string
  doc: Kept['doc']
  entry?: Entry
  others?: OtherWords[]
}
interface Work {
  all: () => Kept[]
  open: () => Kept | null
  create: (gameId: string, locale: string) => void
  select: (id: string) => void
  setField: (field: string, value: string) => void
  settleOther: (key: string, isTaken: boolean) => void
  type: (field: string, value: string) => void
  pickKind: (kind: string) => void
  finish: () => { ok: boolean }
  composer: () => { typed: { text: Typed } }
  edit: (id: string) => void
  listed: () => Entry[]
  remove: (id: string) => string | null
  removeCollection: () => string | null
  bring: (bin: string) => boolean
}
interface Desk {
  start: () => Promise<void>
  stop: () => void
  work: () => Work
  vault: () => {
    owner: string
    all: () => Kept[]
    bin: () => Binned[]
    put: (kept: Kept) => Kept
  }
  standing: () => string
  saveNow: () => void
  hide: () => void
  wake: () => void
}
type JoinTexts = (
  key: string,
  mine: string | null,
  theirs: string,
) => string | null

export const { otherKey, undecided } = await vi.importActual<{
  otherKey: (other: OtherWords) => string
  /** What somebody still has to choose from. */
  undecided: (kept: Kept) => OtherWords[]
}>('../../games-worker/client/collections-vault')
const { openDesk } = await vi.importActual<{
  openDesk: (host: unknown) => Desk
}>('../../games-worker/client/collections-desk')
const { docKey, newPageName } = await vi.importActual<{
  docKey: (doc: Kept['doc']) => string
  newPageName: (now: number) => string
}>('../../games-worker/client/collections-doc')
const { mergeDocs } = await vi.importActual<{
  mergeDocs: (mine: Kept['doc'], theirs: Kept['doc']) => { doc: Kept['doc'] }
}>('../../games-worker/client/collections-merge')

/** Whether there is anything in `doc` that somebody with `known` hasn't seen. */
export const hasNews = (doc: Kept['doc'], known: Kept['doc']): boolean =>
  docKey(mergeDocs(known, doc).doc) !== docKey(known)

const API = 'https://api.test'
const LIST = 'GET /api/partyCollections'
/** As many pages as a collection remembers for one thing. */
const MANY_PAGES = 200
/** More than this in one go and something runs in a circle. */
const MAX_TURNS = 20_000

/** The same numbers for the same seed (mulberry32). */
export function dice(seed: number): (sides: number) => number {
  let state = seed
  return (sides) => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % sides
  }
}

/** Time, and the account. */
export class Lab {
  private now = Date.UTC(2027, 0, 1, 12)
  private timers: { id: number; at: number; act: () => void }[] = []
  private ids = 0
  private underway = 0
  readonly sqlite = new DatabaseSync(':memory:')
  private readonly env: Env

  constructor() {
    vi.useFakeTimers({ toFake: ['Date'], now: this.now })
    vi.stubGlobal('window', {
      atob,
      crypto: webcrypto,
      setTimeout: (act: () => void, ms: number) => this.start(act, ms),
      clearTimeout: (id: number) => this.end(id),
    })
    this.sqlite.exec('PRAGMA foreign_keys = ON')
    applyMigrations(this.sqlite)
    this.env = {
      DB: new SqliteD1Database(this.sqlite) as unknown as D1Database,
      JWT_SECRET: 'collections-browser-fixture-secret',
      ALLOWED_ORIGINS: 'http://localhost',
    }
  }

  close(): void {
    this.timers = []
    this.sqlite.close()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }

  /** Whatever is still due belongs to a history that is over. */
  forget(): void {
    this.timers = []
  }

  start(act: () => void, ms: number): number {
    this.ids += 1
    this.timers.push({ id: this.ids, at: this.now + Math.max(0, ms), act })
    return this.ids
  }

  end(id: number): void {
    this.timers = this.timers.filter((timer) => timer.id !== id)
  }

  readonly wait = (ms: number): Promise<void> =>
    new Promise((resolve) => void this.start(resolve, ms))

  /** Lets everything happen that is due within this time. */
  async pass(ms: number): Promise<void> {
    const until = this.now + ms
    for (let turn = 0; ; turn += 1) {
      if (turn > MAX_TURNS) throw new Error('It never comes to rest')
      await this.settle()
      const next = this.timers
        .filter((timer) => timer.at <= until)
        .sort((a, b) => a.at - b.at || a.id - b.id)[0]
      if (next === undefined) break
      this.goTo(Math.max(this.now, next.at))
      this.end(next.id)
      next.act()
    }
    this.goTo(until)
    await this.settle()
  }

  private goTo(time: number): void {
    this.now = time
    vi.setSystemTime(time)
  }

  /** The worker's own promises take no time here, but they take turns. */
  private async settle(): Promise<void> {
    let quiet = 0
    while (quiet < 3) {
      await new Promise((resolve) => setImmediate(resolve))
      quiet = this.underway === 0 ? quiet + 1 : 0
    }
  }

  async fetch(url: string, init: RequestInit): Promise<Response> {
    this.underway += 1
    try {
      // Its limit for one person is a minute, and here minutes pass quickly.
      this.sqlite.exec('DELETE FROM auth_ratelimit')
      const { method, headers, body } = init
      const response = await worker.fetch(
        new Request(url, { method, headers, body }),
        this.env,
        {} as ExecutionContext,
      )
      const text = await response.text()
      return new Response(response.status === 204 ? null : text, {
        status: response.status,
        headers: response.headers,
      })
    } finally {
      this.underway -= 1
    }
  }

  async signUp(name: string): Promise<string> {
    const response = await this.fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `${name}@example.com`,
        password: 'secret123',
        displayName: name,
      }),
    })
    const { token, error } = (await response.json()) as {
      token?: string
      error?: string
    }
    if (token === undefined) throw new Error(`${name}: ${error ?? ''}`)
    return token
  }

  /**
   * What a tab does that still has the page before this one: it saves all it
   * has, over whatever is there. Gives the row's id, or null when it is gone.
   */
  async saveAsBefore(token: string, row: RowBefore): Promise<string | null> {
    const { id, title, prompts } = row
    const items = prompts.map(([item, prompt]) => ({
      id: item,
      kind: 'type',
      prompt,
      answerText: 'da',
      hint: '',
      explanation: '',
    }))
    const response = await this.fetch(`${API}/api/partyCollections${id}`, {
      method: id === '' ? 'POST' : 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gameId: 'quiz',
        title,
        description: '',
        locale: 'hr',
        items,
      }),
    })
    if (!response.ok) return null
    return `/${((await response.json()) as { id: string }).id}`
  }

  /** What the account has, without its empty questions. */
  async rows(token: string): Promise<Written[]> {
    const response = await this.fetch(`${API}/api/partyCollections`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const rows = (await response.json()) as {
      id: string
      title: string
      description: string
      items: {
        id: string
        prompt?: string
        statement?: string
        draft?: { text: Typed }
        twin?: string
      }[]
    }[]
    const text = ({ draft, ...done }: (typeof rows)[0]['items'][0]): string =>
      says(draft?.text) ?? says(done) ?? ''
    return rows.map(({ id, title, description, items }) => ({
      id,
      title,
      description,
      texts: items.map(text).filter((t) => t !== ''),
      twins: versions(items).map(text),
      uncounted: items.flatMap((item) => missed(item.draft?.text, item)),
    }))
  }

  /** The same, as the questions by the name of their collection. */
  async texts(token: string): Promise<{ [title: string]: string[] }> {
    const all: { [title: string]: string[] } = {}
    for (const { title, texts } of await this.rows(token)) all[title] = texts
    return all
  }
}

/** A collection in a tab that still has the page before this one. */
export interface RowBefore {
  /** Empty before it is saved for the first time. */
  id: string
  title: string
  /** The id of each question, and what it says. */
  prompts: [string, string][]
}

/** One collection, as somebody would read it. */
export interface Written {
  id: string
  title: string
  description: string
  texts: string[]
  /** Those the page shows as two versions of one question. */
  twins: string[]
  /** Those with all they need that a game would not get. */
  uncounted: string[]
}

/** A question, or what a debate is about. */
const says = (text: Typed | null | undefined): string | undefined =>
  text?.prompt ?? text?.statement

/** The text of an entry, unless the game has it or an answer is missing. */
function missed(typed: Typed | undefined, inGame: Typed | null): string[] {
  const text = says(typed)?.trim() ?? ''
  const isWhole =
    text !== '' && (typed?.statement ?? typed?.answer ?? '') !== ''
  return isWhole && says(inGame) !== text ? [text] : []
}

/** Both of each pair. */
function versions<T extends { id: string; twin?: string }>(all: T[]): T[] {
  const pairs = all.map(({ twin }) => twin)
  return all.filter(({ id, twin }) => twin !== undefined || pairs.includes(id))
}

export const textOf = ({ typed, done }: Entry): string =>
  says(typed?.text) ?? says(done) ?? ''

/** What stays on a device when its pages close. */
export class Browser {
  shelf: { [key: string]: string } = {}
  mirrored: { [key: string]: string } = {}
  tabs: Tab[] = []
  /** localStorage takes nothing more. */
  isFull = false
  isOffline = false
  /** The next list lacks its last collection, by mistake. */
  isShort = false
  /** Until another tab hears of a write. */
  eventMs = 1
  /** How long the second copy takes for anything. */
  copyMs: () => number = () => 3
  /** How long a request takes to the account, and its answer back. */
  delay: (method: string, path: string) => [number, number] = () => [20, 20]
  /** Writes into localStorage so far. */
  writes = 0
  calls: string[] = []

  constructor(
    readonly lab: Lab,
    public token: string,
  ) {}

  open(place: unknown = null): Tab {
    const tab = new Tab(this, place)
    this.tabs.push(tab)
    void tab.desk.start()
    return tab
  }

  /** Everything its tabs know of, each as often as there are tabs. */
  kept(): Kept[] {
    return this.tabs.flatMap((tab) => tab.desk.vault().all())
  }

  tell(key: string, from: Tab): void {
    for (const tab of this.tabs) {
      if (tab !== from) this.lab.start(() => tab.hear(key), this.eventMs)
    }
  }

  async fetch(url: string, init: RequestInit, tab: Tab): Promise<Response> {
    const { method = 'GET' } = init
    const path = url.slice(API.length)
    const [there, back] = this.delay(method, path)
    const call = `${method} ${path.split('?')[0]}`
    this.calls.push(call)
    const isLost = this.isOffline
    await this.lab.wait(there)
    if (isLost) throw new TypeError('Failed to fetch')
    const response = await this.lab.fetch(url, init)
    const isShort = this.isShort && call === LIST
    if (isShort) this.isShort = false
    await this.lab.wait(back)
    if (!this.tabs.includes(tab)) throw new TypeError('Nobody listens')
    if (!isShort) return response
    const rows = (await response.json()) as unknown[]
    return new Response(JSON.stringify(rows.slice(0, -1)))
  }
}

export class Tab {
  readonly desk: Desk
  readonly since = Date.now()
  /** What the page has told whoever looks at it. */
  readonly told: string[] = []
  private listeners: ((key: string) => void)[] = []

  constructor(
    private readonly browser: Browser,
    public place: unknown,
  ) {
    const { lab } = browser
    this.desk = openDesk({
      shelf: this.shelf(),
      mirror: this.mirror(),
      api: API,
      token: () => browser.token,
      fetch: (url: string, init: RequestInit) => browser.fetch(url, init, this),
      later: (act: () => void, ms: number) => {
        const timer = lab.start(act, ms)
        return () => lab.end(timer)
      },
      now: () => Date.now(),
      readPlace: () => this.place,
      writePlace: (next: unknown) => {
        this.place = JSON.parse(JSON.stringify(next)) as unknown
      },
      shown: () => null,
      paint: () => {},
      tell: ({ kind }: { kind: string }) => this.told.push(kind),
    })
  }

  private shelf(): object {
    const { browser } = this
    return {
      get: (key: string) => browser.shelf[key] ?? null,
      set: (key: string, value: string) => {
        if (browser.isFull) return false
        const isSame = browser.shelf[key] === value
        browser.writes += 1
        browser.shelf[key] = value
        if (!isSame) browser.tell(key, this)
        return true
      },
      remove: (key: string) => {
        if (browser.shelf[key] === undefined) return
        delete browser.shelf[key]
        browser.tell(key, this)
      },
      keys: () => Object.keys(browser.shelf),
      onOutside: (heard: (key: string) => void) => this.listeners.push(heard),
    }
  }

  private mirror(): object {
    const { browser } = this
    const { wait } = browser.lab
    return {
      all: async () => {
        await wait(browser.copyMs())
        return { ...browser.mirrored }
      },
      put: async (key: string, value: string | null, join: JoinTexts) => {
        await wait(browser.copyMs())
        // What is under way goes down with the page.
        if (!browser.tabs.includes(this)) return false
        const old = browser.mirrored[key]
        const isOther = old !== undefined && old !== value
        const next = isOther ? join(key, value, old) : value
        if (next === null) delete browser.mirrored[key]
        else browser.mirrored[key] = next
        return true
      },
      sweep: async (isOver: (key: string, text: string) => boolean) => {
        await wait(browser.copyMs())
        for (const key of Object.keys(browser.mirrored)) {
          if (isOver(key, browser.mirrored[key] ?? '')) {
            delete browser.mirrored[key]
          }
        }
      },
    }
  }

  hear(key: string): void {
    if (!this.browser.tabs.includes(this)) return
    for (const heard of this.listeners) heard(key)
  }

  /** The tab closes; what it sent is on its way. */
  close(): void {
    this.desk.hide()
    this.kill()
  }

  /** The tab is gone without another word. */
  kill(): void {
    this.desk.stop()
    this.browser.tabs = this.browser.tabs.filter((tab) => tab !== this)
  }

  get work(): Work {
    return this.desk.work()
  }

  /** Whose collections it shows. */
  get owner(): string {
    return this.desk.vault().owner
  }

  get title(): string | undefined {
    return this.work.open()?.doc.title
  }

  texts(): string[] {
    return (this.work.open()?.doc.entries ?? []).map(textOf)
  }

  /** All its collections, in the order the account lists them in. */
  rows(): Written[] {
    return this.work.all().map(({ id, doc }) => ({
      id,
      title: doc.title,
      description: doc.description,
      texts: doc.entries.map(textOf).filter((text) => text !== ''),
      twins: versions(doc.entries).map(textOf),
      uncounted: doc.entries.flatMap(({ typed, done }) =>
        missed(typed?.text, done),
      ),
    }))
  }

  /** Many pages moved questions in what is open now, `since` or later. */
  havePast(since: number): void {
    const kept = this.work.open()
    if (kept === null) return
    const pages: { [page: string]: number } = {}
    for (let n = 0; n < MANY_PAGES; n += 1) {
      pages[newPageName(since + n * 60_000)] = 1
    }
    const edits = { ...kept.doc.edits, order: pages, place: { ...pages } }
    this.desk.vault().put({ ...kept, doc: { ...kept.doc, edits } })
  }

  /** A whole collection with these questions. */
  write(title: string, ...prompts: string[]): void {
    this.work.create('quiz', 'hr')
    this.work.setField('title', title)
    this.add(...prompts)
  }

  /** These questions, in the collection that is open. */
  add(...prompts: string[]): void {
    for (const prompt of prompts) {
      this.work.pickKind('type')
      this.work.type('prompt', prompt)
      this.work.type('answer', 'da')
      this.work.finish()
    }
    this.desk.saveNow()
  }

  /** Opens the collection with this name. */
  go(title: string): void {
    const kept = this.work.all().find(({ doc }) => doc.title === title)
    this.work.select(kept?.id ?? '')
  }
}
