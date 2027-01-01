// ============================================================
// Collections desk — signing in, leaving, coming back, and the word for it
// ============================================================

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { Desk, Notice } from './collections-desk'
import { openDesk } from './collections-desk'
import { newDoc, rowFromDoc, setField } from './collections-doc'
import type { Kept, Shelf } from './collections-vault'
import { otherKey, undecided } from './collections-vault'

const API = 'https://api.test'

function tokenOf(sub: string, provider = 'google', sid = '1'): string {
  const body = btoa(JSON.stringify({ sub, provider, sid }))
  return `x.${body.replace(/=+$/, '')}.y`
}
const MAJA = tokenOf('maja')

interface Row {
  id: string
  owner: string
  updatedAt: string
  title: string
  items: { prompt?: string; draft?: { text: { prompt?: string } } }[]
}

/** The account, as far as the page needs one. */
class Account {
  rows: { [id: string]: Row } = {}
  calls: string[] = []
  isDown = false
  isExpired = false
  delay = 50
  private stamps = 0

  private put(id: string, owner: string, body: object): Row {
    this.stamps += 1
    const updatedAt = new Date(Date.now() + this.stamps).toISOString()
    const row = { ...this.rows[id], ...body, id, owner, updatedAt } as Row
    this.rows[id] = row
    return row
  }

  fetch = async (url: string, init: RequestInit): Promise<Response> => {
    const { method = 'GET' } = init
    const headers = init.headers as Record<string, string>
    const path = url.slice(API.length).replace('/api/partyCollections', '')
    this.calls.push(`${method}${init.keepalive === true ? ' last' : ''}`)
    const answer = this.answer(method, path, headers, String(init.body))
    await new Promise((resolve) => setTimeout(resolve, this.delay))
    if (this.isDown) throw new TypeError('Failed to fetch')
    return new Response(answer[1] === null ? null : JSON.stringify(answer[1]), {
      status: this.isExpired ? 401 : answer[0],
    })
  }

  private answer(
    method: string,
    path: string,
    headers: Record<string, string>,
    body: string,
  ): [number, unknown] {
    if (this.isDown || this.isExpired) return [500, {}]
    const payload = (headers.Authorization ?? '').split('.')[1] ?? ''
    const { sub } = JSON.parse(atob(payload)) as { sub: string }
    if (method === 'POST') {
      const row = JSON.parse(body) as { id: string }
      return [201, this.put(row.id, sub, row)]
    }
    if (method === 'GET' && path === '') {
      const all = Object.keys(this.rows).map((id) => this.rows[id] as Row)
      return [200, all.filter((row) => row.owner === sub)]
    }
    if (path.startsWith('/count')) {
      const where = new URLSearchParams(path.split('?')[1])
      const row = this.rows[where.get('where[id]') ?? '']
      const isSame = row?.updatedAt === where.get('where[updatedAt]')
      return [200, { count: isSame ? 1 : 0 }]
    }
    const row = this.rows[path.slice(1)]
    if (row === undefined) return [404, {}]
    if (method === 'GET') return [200, row]
    const from = headers['If-Match']
    if (from !== undefined && from !== `"${row.updatedAt}"`) {
      return [412, { current: row }]
    }
    if (method === 'PATCH') {
      return [200, this.put(row.id, sub, JSON.parse(body) as object)]
    }
    delete this.rows[row.id]
    return [204, null]
  }

  /** What every row says, as the next device would read it. */
  texts(): { [title: string]: string[] } {
    const all: { [title: string]: string[] } = {}
    for (const id of Object.keys(this.rows)) {
      const row = this.rows[id] as Row
      all[row.title] = row.items
        .map((item) => item.draft?.text.prompt ?? item.prompt ?? '')
        .filter((text) => text !== '')
    }
    return all
  }
}

/** A browser: what stays when its page closes. */
class Browser {
  shelf: { [key: string]: string } = {}
  mirrored: { [key: string]: string } = {}
  place: unknown = null
  token = ''
  isBlocked = false
  /** How long the second copy takes to be read. */
  readMs = 0
  /** What another tab does right after the next write. */
  meanwhile: (() => void) | null = null
  notices: Notice[] = []
  desk!: Desk
  private listeners: ((key: string) => void)[] = []

  constructor(
    private readonly account: Account,
    token = '',
  ) {
    this.token = token
  }

  private shelfOf(): Shelf {
    return {
      get: (key) => this.shelf[key] ?? null,
      set: (key, value) => {
        if (this.isBlocked) return false
        this.shelf[key] = value
        const act = this.meanwhile
        this.meanwhile = null
        act?.()
        return true
      },
      remove: (key) => {
        delete this.shelf[key]
      },
      keys: () => Object.keys(this.shelf),
      onOutside: (heard) => {
        this.listeners.push(heard)
      },
    }
  }

  async open(
    shown: 'quiz' | 'debate' | null = null,
    api = API,
    waitMs = 3_000,
  ) {
    this.desk?.stop()
    this.notices = []
    this.desk = openDesk({
      shelf: this.shelfOf(),
      mirror: {
        all: async () => {
          await new Promise((resolve) => setTimeout(resolve, this.readMs))
          return { ...this.mirrored }
        },
        put: async (key, value) => {
          // A full browser still forgets.
          if (value === null) delete this.mirrored[key]
          else if (this.isBlocked) return false
          else this.mirrored[key] = value
          return true
        },
        sweep: async (isOver) => {
          for (const key of Object.keys(this.mirrored)) {
            if (isOver(key, this.mirrored[key] ?? '')) delete this.mirrored[key]
          }
        },
      },
      api,
      token: () => this.token,
      fetch: this.account.fetch,
      later: (act, ms) => {
        const timer = setTimeout(act, ms)
        return () => clearTimeout(timer)
      },
      now: () => Date.now(),
      readPlace: () => this.place,
      writePlace: (place) => {
        this.place = JSON.parse(JSON.stringify(place))
      },
      shown: () => shown,
      paint: () => {},
      tell: (notice) => this.notices.push(notice),
    })
    void this.desk.start()
    await pass(waitMs)
    return this.desk
  }

  get work() {
    return this.desk.work()
  }

  /** Types a question with its answer, key by key. */
  async write(prompt: string, answer = 'Zagreb'): Promise<void> {
    this.work.pickKind('type')
    for (let n = 1; n <= prompt.length; n += 1) {
      this.work.type('prompt', prompt.slice(0, n))
      await pass(20)
    }
    if (answer !== '') this.work.type('answer', answer)
  }

  titles(): string[] {
    return this.work.all().map((kept) => kept.doc.title)
  }

  prompts(): string[] {
    return (this.work.open()?.doc.entries ?? []).map(
      (entry) =>
        entry.typed?.text.prompt ??
        (entry.done !== null && 'prompt' in entry.done
          ? entry.done.prompt
          : ''),
    )
  }
}

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)

let account: Account

beforeAll(() => vi.stubGlobal('window', globalThis))
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2027, 0, 1) })
  account = new Account()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('saving', () => {
  it('stays on this device while nobody is signed in', async () => {
    const pc = new Browser(account)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    expect(desk.standing()).toBe('none')
    await pc.write('Glavni grad?')
    expect(desk.standing()).toBe('device')
    await pass(5_000)
    expect(account.calls).toEqual([])
    await pc.open()
    expect(pc.prompts()).toEqual(['Glavni grad?'])
  })

  it('has everything in the account two seconds after the last key', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni grad?')
    expect(desk.standing()).toBe('saving')
    await pass(2_000)
    expect(desk.standing()).toBe('saved')
    const row = account.rows[Object.keys(account.rows)[0] ?? '']
    // A whole question counts as one, also while it is still in the form.
    expect(row?.items[0]).toMatchObject({ prompt: 'Glavni grad?' })
    expect(row?.items[0]?.draft).toBeUndefined()
  })

  it('sends at once when somebody leaves a field', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    desk.saveNow()
    await pass(60)
    expect(desk.standing()).toBe('saved')
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni gr'] })
  })

  it('sends the last letter of a page that closes', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    account.calls = []
    desk.hide()
    desk.stop()
    expect(account.calls).toEqual(['POST last'])
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni gr'] })
  })

  it('goes on without a network, and after it', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    account.isDown = true
    await pc.write('Glavni grad?')
    await pass(2_500)
    expect(desk.standing()).toBe('offline')
    expect(desk.isLosing()).toBe(false)
    // Closed and opened again in between.
    await pc.open()
    expect(pc.prompts()).toEqual(['Glavni grad?'])
    expect(pc.desk.standing()).toBe('offline')
    account.isDown = false
    pc.desk.wake()
    await pass(500)
    expect(pc.desk.standing()).toBe('saved')
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni grad?'] })
  })

  it('warns only about work that is nowhere', async () => {
    const pc = new Browser(account)
    let desk = await pc.open()
    pc.isBlocked = true
    pc.work.create('quiz', 'hr')
    expect(desk.isLosing()).toBe(false)
    await pc.write('Glavni grad?')
    await pass(500)
    expect(desk.standing()).toBe('lost')
    expect(desk.isLosing()).toBe(true)

    pc.token = MAJA
    desk = await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni grad?')
    expect(desk.isLosing()).toBe(true)
    await pass(2_100)
    expect(desk.standing()).toBe('saved')
    expect(desk.isLosing()).toBe(false)
  })

  it('says so when the account does not take it', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    const { fetch } = account
    account.fetch = async (url, init) =>
      init.method === 'GET'
        ? fetch(url, init)
        : new Response('{}', { status: 400 })
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni grad?')
    await pass(3_000)
    expect(pc.desk.standing()).toBe('refused')
    expect(desk).not.toBe(pc.desk)
  })

  it('stays on this device on the home network', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open(null, '')
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni grad?')
    await pass(3_000)
    expect(desk.standing()).toBe('device')
    expect(desk.who()).toBe('lan')
    expect(account.calls).toEqual([])
  })
})

describe('signing in', () => {
  it('takes along what was written before', async () => {
    const pc = new Browser(account)
    await pc.open()
    pc.work.create('quiz', 'hr')
    pc.work.setField('title', 'Petak')
    await pc.write('Glavni grad?', '')
    const bin = pc.work.cancel()
    await pc.write('Koji je', '')
    await pass(500)
    expect(pc.desk.who()).toBe('out')

    pc.token = MAJA
    await pc.open()
    expect(pc.desk.who()).toBe('in')
    expect(pc.notices).toEqual([{ kind: 'adopted', count: 1 }])
    expect(account.texts()).toEqual({ Petak: ['Koji je'] })
    expect(pc.desk.standing()).toBe('saved')
    // What was taken away before can still come back.
    expect(bin).not.toBeNull()
    expect(pc.desk.vault().bin()).toHaveLength(1)
    await pc.open()
    expect(pc.notices).toEqual([])

    pc.token = ''
    await pc.open()
    expect(pc.titles()).toEqual([])
  })

  it('happens in another tab, and this one goes on', async () => {
    const pc = new Browser(account)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    pc.token = MAJA
    pc.desk.wake()
    await pass(500)
    expect(pc.desk.who()).toBe('in')
    expect(pc.work.composer().typed.text.prompt).toBe('Glavni gr')
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni gr'] })
  })

  it('finds a copy that was taken along halfway', async () => {
    const pc = new Browser(account)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    await pass(500)
    const before = { ...pc.shelf }
    pc.token = MAJA
    await pc.open()
    await pc.write('Glavni grad', '')
    await pass(3_000)
    // The browser died before it had thrown the old copy away.
    Object.assign(pc.shelf, before)
    await pc.open()
    await pass(3_000)
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni grad'] })
  })

  it('leaves it where it was while the browser has no room for more', async () => {
    const pc = new Browser(account)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    await pass(500)
    pc.token = MAJA
    pc.isBlocked = true
    account.isDown = true
    await pc.open()
    pc.desk.stop()
    pc.isBlocked = false
    account.isDown = false
    pc.place = null
    await pc.open()
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni gr'] })
  })

  it('takes along what another tab writes in that very moment', async () => {
    const pc = new Browser(account)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Glavni gr', '')
    await pass(500)
    const tab = new Browser(account)
    tab.shelf = pc.shelf
    tab.mirrored = pc.mirrored
    await tab.open()
    for (const key of Object.keys(pc.shelf)) delete pc.shelf[key]
    pc.token = MAJA
    pc.meanwhile = () => {
      tab.work.type('prompt', 'Glavni grad')
      tab.desk.vault().flush()
    }
    await pc.open()
    expect(account.texts()).toEqual({ 'Moj pub kviz': ['Glavni grad'] })
    tab.desk.stop()
  })

  it('tells apart an account that only exists for this device', async () => {
    const pc = new Browser(account, tokenOf('guest', 'anonymous'))
    await pc.open()
    expect(pc.desk.who()).toBe('out')
    const broken = new Browser(account, 'no token at all')
    await broken.open()
    expect(broken.desk.who()).toBe('out')
  })

  it('keeps two people on one computer apart', async () => {
    const pc = new Browser(account, MAJA)
    await pc.open()
    pc.work.create('quiz', 'hr')
    pc.work.setField('title', 'Majin')
    account.isDown = true
    await pc.write('Nije otišlo', '')
    await pass(3_000)
    account.isDown = false

    pc.token = tokenOf('iva')
    await pc.open()
    expect(pc.titles()).toEqual([])
    expect(account.texts()).toEqual({})

    pc.token = MAJA
    await pc.open()
    expect(account.texts()).toEqual({ Majin: ['Nije otišlo'] })
  })

  it('asks for it again once it ran out, and keeps writing meanwhile', async () => {
    const pc = new Browser(account, MAJA)
    const desk = await pc.open()
    pc.work.create('quiz', 'hr')
    account.isExpired = true
    await pc.write('Glavni gr', '')
    await pass(3_000)
    expect(desk.standing()).toBe('signin')
    expect(desk.who()).toBe('expired')
    account.isExpired = false
    pc.token = tokenOf('maja', 'google', '2')
    desk.wake()
    await pass(500)
    expect(desk.standing()).toBe('saved')
    expect(desk.who()).toBe('in')
  })
})

describe('opening', () => {
  let phone: Browser
  let pc: Browser

  beforeEach(async () => {
    phone = new Browser(account, MAJA)
    pc = new Browser(account, MAJA)
    await pc.open()
    pc.work.create('quiz', 'hr')
    pc.work.setField('title', 'Petak')
    await pc.write('Prvo pitanje')
    pc.desk.saveNow()
    await pass(3_000)
    await phone.open()
    phone.work.create('debate', 'hr')
    phone.work.setField('title', 'Subota')
    phone.work.type('statement', 'Ljeto')
    await pass(3_000)
    phone.desk.stop()
    pc.place = null
  })

  const openTitle = () => pc.work.open()?.doc.title

  it('continues where the other device stopped', async () => {
    await pc.open()
    expect(openTitle()).toBe('Subota')
    expect(pc.work.composer()).toMatchObject({
      isNew: true,
      typed: { text: { statement: 'Ljeto' } },
    })
  })

  it('continues there also after a slow answer, unless somebody began', async () => {
    account.delay = 2_500
    await pc.open()
    expect(openTitle()).toBe('Subota')

    delete account.rows[pc.work.open()?.id ?? '']
    await pc.open()
    expect(openTitle()).toBe('Petak')
    phone.desk.stop()
    await phone.open()
    phone.work.create('quiz', 'hr')
    phone.work.setField('title', 'Nedjelja')
    await pass(9_000)
    pc.place = null
    await pc.open(null, API, 1_500)
    expect(openTitle()).toBe('Petak')
    pc.work.type('prompt', 'Pišem')
    await pass(9_000)
    expect(openTitle()).toBe('Petak')
    expect(pc.titles().sort()).toEqual(['Nedjelja', 'Petak'])
  })

  it.each(['', MAJA])(
    'waits for the second copy before it says that there is nothing',
    async (token) => {
      if (token === '') pc = new Browser(account)
      await pc.open()
      pc.work.create('quiz', 'hr')
      pc.work.setField('title', 'Četvrtak')
      pc.desk.hide()
      // The whole browser died, and only the second copy was on the disk.
      pc.shelf = {}
      pc.place = null
      pc.readMs = 2_000
      account.isDown = true
      await pc.open(null, API, 1_900)
      expect(pc.desk.isOpening()).toBe(true)
      await pass(200)
      expect(pc.desk.isOpening()).toBe(false)
      expect(openTitle()).toBe('Četvrtak')
    },
  )

  it('does not wait for ever, and opens what still comes', async () => {
    pc.shelf = {}
    pc.readMs = 20_000
    account.isDown = true
    await pc.open(null, API, 5_000)
    expect(pc.desk.isOpening()).toBe(false)
    expect(openTitle()).toBeUndefined()
    await pass(16_000)
    expect(openTitle()).toBe('Petak')
  })

  it('goes back to the very place in the same tab', async () => {
    await pc.open()
    const friday = pc.work.all().filter((k) => k.doc.title === 'Petak')[0]
    pc.work.select(friday?.id ?? '')
    pc.work.edit(pc.work.listed()[0]?.id ?? '')
    pc.work.type('prompt', 'Prvo pit')
    pc.desk.hide()
    await pc.open()
    expect(openTitle()).toBe('Petak')
    expect(pc.work.composer()).toMatchObject({
      isNew: false,
      typed: { text: { prompt: 'Prvo pit' } },
    })
  })

  it('opens the game somebody asked for', async () => {
    await pc.open('quiz')
    expect(openTitle()).toBe('Petak')
    const place = pc.place
    await pc.open('debate')
    pc.place = place
    await pc.open('debate')
    expect(openTitle()).toBe('Subota')
  })

  it('says what went away on the other device, and can bring it back', async () => {
    await pc.open()
    delete account.rows[pc.work.open()?.id ?? '']
    pc.desk.wake()
    await pass(500)
    expect(openTitle()).toBe('Petak')
    expect(pc.notices).toMatchObject([{ kind: 'deleted', title: 'Subota' }])
    const notice = pc.notices[0]
    pc.work.bring(notice?.kind === 'deleted' ? notice.bin : '')
    await pass(3_000)
    expect(account.texts()).toMatchObject({ Subota: [] })
  })

  it('offers the other name when both renamed the collection', async () => {
    await pc.open()
    const id = pc.work.open()?.id ?? ''
    account.isDown = true
    pc.work.setField('title', 'Moj naziv')
    await pass(3_000)
    account.isDown = false
    const row = account.rows[id] as Row
    const other = setField(newDoc('debate', 'hr'), 'pz', 'title', 'Njihov')
    const updatedAt = new Date(Date.now()).toISOString()
    account.rows[id] = { ...row, ...rowFromDoc(other), updatedAt } as Row
    pc.desk.wake()
    await pass(3_000)
    expect(openTitle()).toBe('Moj naziv')
    const [choice] = undecided(pc.work.open() as Kept)
    expect(choice).toMatchObject({ field: 'title', text: 'Njihov' })
    if (choice !== undefined) pc.work.settleOther(otherKey(choice), true)
    await pass(3_000)
    expect(openTitle()).toBe('Njihov')
    expect(undecided(pc.work.open() as Kept)).toEqual([])
    expect(account.rows[id]?.title).toBe('Njihov')
  })
})

describe('a page that stays open', () => {
  it('hears within half a minute what another device wrote, while it is used', async () => {
    const pc = new Browser(account, MAJA)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Prvo pitanje')
    pc.desk.saveNow()
    await pass(1_000)
    const phone = new Browser(account, MAJA)
    await phone.open()
    await phone.write('Drugo pitanje')
    await pass(25_000)
    expect(pc.prompts()).toEqual(['Prvo pitanje', 'Drugo pitanje'])
    phone.desk.stop()

    // Left alone it stops asking, and asks again at the first touch.
    await pass(11 * 60_000)
    account.calls = []
    await pass(5 * 60_000)
    expect(account.calls).toEqual([])
    pc.desk.used()
    await pass(500)
    expect(account.calls).toEqual(['GET'])
  })

  it('asks nothing while nobody sees it', async () => {
    const pc = new Browser(account, MAJA)
    await pc.open()
    pc.work.create('quiz', 'hr')
    await pc.write('Prvo pitanje')
    pc.desk.hide()
    await pass(1_000)
    account.calls = []
    await pass(5 * 60_000)
    expect(account.calls).toEqual([])
  })
})
