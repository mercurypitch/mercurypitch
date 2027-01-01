// @vitest-environment node
// ============================================================
// Collections at random — two browsers, several tabs, two people
// ============================================================
//
// Each history writes, renames, takes away and brings back in tabs that open,
// close and die, while requests come late or never, the storage is full at
// times, and somebody else signs in. In the end everything anybody wrote has to
// be in their own account, and the same in every tab.
//
// HISTORIES=500 FIRST_HISTORY=1000 runs others, and more of them.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Kept, RowBefore, Tab, Written, } from './collections-browser.fixture'
import { Browser, dice, hasNews, Lab, otherKey, textOf, undecided, } from './collections-browser.fixture'

const { signedInAs } = await vi.importActual<{
  signedInAs: (token: string) => string
}>('../../games-worker/client/collections-desk')

const HISTORIES = Number(process.env.HISTORIES ?? 24)
const FIRST = Number(process.env.FIRST_HISTORY ?? 1)
const STEPS = 60
/** A text younger than this may die with its tab. */
const TYPING_MS = 300
/** The second copy takes this long, at the most. */
const SLOW_COPY_MS = 150
const YEAR_MS = 365 * 86_400_000
/** A new tab has read both copies by then. */
const OPENING_MS = 500
/** From one key to the next, and to another tab, on a slow device. */
const KEY_MS = 60
const TURN_MS = 400

let lab: Lab

beforeEach(() => {
  lab = new Lab()
})

afterEach(() => {
  lab.close()
})

type Person = 'mara' | 'iva'
const PEOPLE: readonly Person[] = ['mara', 'iva']

/** Everything somebody wrote and nobody took away, by who wrote it. */
class Words {
  private readonly alive: { [text: string]: string } = {}
  /** The collection each was written in. */
  private readonly cols: { [text: string]: string } = {}
  /** Nobody can say whether these are still there. */
  private readonly perhaps = new Set<string>()
  /** Taken away with their collection, and not replaced before or since. */
  private readonly withAll = new Set<string>()
  private recent: { tab: Tab; at: number; text: string }[] = []
  /** Collections that were in the bin at some time. */
  private readonly thrown = new Set<string>()
  /** Questions somebody brought back, each on its own, and where. */
  private readonly wanted = new Map<string, Tab>()
  /** Collections the page before this one has saved all it had over. */
  private readonly savedOver = new Set<string>()
  private count = 0

  /** The account of each person. */
  constructor(private readonly ids: { [person in Person]: string }) {}

  next(what: string): string {
    this.count += 1
    return `${what} ${this.count}`
  }

  /** A name, or a note. */
  isName(text: string): boolean {
    return !text.startsWith('Pitanje')
  }

  /**
   * Whether it may be there although somebody took it away: their collection
   * went as well, and came back from a device that knew it as it was before.
   */
  mayReturn(text: string): boolean {
    return this.thrown.has(this.cols[text] ?? '')
  }

  /**
   * Whether it may be in the bin although nobody took it away: the page before
   * this one saved over it, and then somebody threw its collection away.
   */
  mayBeBinned(text: string): boolean {
    return this.savedOver.has(this.cols[text] ?? '')
  }

  /** `tab` has `text` instead of `before` now. */
  wrote(tab: Tab, text: string, before = ''): void {
    const { owner } = tab
    this.cols[text] = tab.work.open()?.id ?? ''
    this.alive[text] = PEOPLE.find((who) => this.ids[who] === owner) ?? 'device'
    this.recent.push({ tab, at: Date.now(), text })
    this.gone(tab, before)
  }

  gone(tab: Tab, text: string): void {
    if (text === '') return
    // Written before signing in, somebody may have taken it along already.
    if (this.alive[text] === 'device') this.perhaps.add(text)
    // Brought back elsewhere it stays, if this tab has not heard of that yet.
    if ((this.wanted.get(text) ?? tab) !== tab) this.perhaps.add(text)
    delete this.alive[text]
    this.withAll.delete(text)
    this.recent.push({ tab, at: Date.now(), text })
  }

  threwAway(tab: Tab, id: string, texts: string[]): void {
    this.thrown.add(id)
    for (const text of texts) {
      const wasThere = this.alive[text] !== undefined
      this.gone(tab, text)
      if (wasThere) this.withAll.add(text)
    }
  }

  /** With its collection: what somebody replaced elsewhere stays replaced. */
  backWithAll(tab: Tab, col: string, texts: string[]): void {
    this.thrown.add(col)
    for (const text of texts) if (this.withAll.has(text)) this.wrote(tab, text)
  }

  back(tab: Tab, text: string): void {
    this.wanted.set(text, tab)
    this.wrote(tab, text)
  }

  /** The same in a tab with the page before this one, in this collection. */
  savedBefore(col: string, text: string, before = ''): void {
    this.savedOver.add(col)
    this.cols[text] = col
    this.alive[text] = 'mara'
    // That page can't say whether it has seen somebody bring it back.
    if (this.wanted.has(before)) this.perhaps.add(before)
    delete this.alive[before]
    this.withAll.delete(before)
  }

  /** The page is gone, and with it what it had under way into a full browser. */
  died(tab: Tab, isFull: boolean): void {
    const writing = TYPING_MS + (isFull ? SLOW_COPY_MS : 0)
    for (const last of this.recent) {
      const isYoung = Date.now() - last.at <= writing
      if (last.tab === tab && isYoung) this.perhaps.add(last.text)
    }
  }

  /** Who wrote it. Undefined when it was taken away, null for perhaps. */
  ownerOf(text: string): string | null | undefined {
    return this.perhaps.has(text) ? null : this.alive[text]
  }

  of(owner: string): string[] {
    return Object.keys(this.alive).filter(
      (text) => this.alive[text] === owner && !this.perhaps.has(text),
    )
  }
}

/** A collection somebody threw away, and nobody wanted back since. */
interface Thrown {
  id: string
  /** As they knew it. */
  doc: Kept['doc']
  browser: Browser
  /** The browser's other tabs: they may hear of it late. */
  behind: Tab[]
  at: number
}

interface History {
  roll: (sides: number) => number
  words: Words
  browsers: Browser[]
  tokens: { [person in Person]: string }
  thrown: Thrown[]
  /** What mara's tab with the page before this one has open. */
  before: RowBefore[]
  /** Storages and tabs answer late here, and people are no quicker than people. */
  slow: Browser[]
  /** Where somebody did something last. */
  last: Tab | null
  /** What happened, for whoever has to find out why it failed. */
  log: string[]
}

function pick<T>(roll: History['roll'], from: readonly T[]): T | undefined {
  return from[roll(Math.max(1, from.length))]
}

// ── What people do ───────────────────────────────────────────

type Deed = (history: History, tab: Tab) => void

const begin: Deed = ({ roll, words }, tab) => {
  tab.work.create(roll(4) === 0 ? 'debate' : 'quiz', 'hr')
  const name = words.next('Zbirka')
  tab.work.setField('title', name)
  words.wrote(tab, name)
  // Many pages wrote in some of them, and a clock may be behind all of theirs.
  const dot = roll(6)
  if (dot < 2) tab.havePast(Date.now() + (dot === 0 ? -YEAR_MS : YEAR_MS / 2))
}

const isDebate = (tab: Tab): boolean => tab.work.open()?.doc.gameId === 'debate'

const type: Deed = (history, tab) => {
  const { words } = history
  if (tab.work.open() === null) begin(history, tab)
  const { prompt, statement } = tab.work.composer().typed.text
  const text = words.next('Pitanje')
  if (isDebate(tab)) {
    tab.work.type('statement', text)
  } else {
    tab.work.pickKind('type')
    tab.work.type('prompt', text)
  }
  words.wrote(tab, text, prompt ?? statement)
}

const finish: Deed = (history, tab) => {
  type(history, tab)
  if (!isDebate(tab)) tab.work.type('answer', 'da')
  tab.work.finish()
}

/** Everything is there, and nobody presses "add". */
const typeWhole: Deed = (history, tab) => {
  type(history, tab)
  // A phone's keyboard leaves a space behind a word.
  const answer = history.roll(2) === 0 ? 'da' : 'da '
  if (!isDebate(tab)) tab.work.type('answer', answer)
}

const changeLanguage: Deed = ({ roll }, tab) => {
  tab.work.setField('locale', roll(2) === 0 ? 'hr' : 'en')
}

const edit: Deed = ({ roll }, tab) => {
  tab.work.edit(pick(roll, tab.work.listed())?.id ?? '')
}

const takeAway: Deed = ({ roll, words }, tab) => {
  const entry = pick(roll, tab.work.listed())
  if (entry === undefined) return
  tab.work.remove(entry.id)
  words.gone(tab, textOf(entry))
}

const rename: Deed = ({ roll, words }, tab) => {
  const open = tab.work.open()
  if (open === null) return
  const isName = roll(2) === 0
  const text = words.next(isName ? 'Naziv' : 'Bilješka')
  const { title, description } = open.doc
  tab.work.setField(isName ? 'title' : 'description', text)
  words.wrote(tab, text, isName ? title : description)
}

const choose: Deed = ({ roll, words }, tab) => {
  const open = tab.work.open()
  const other = open === null ? undefined : pick(roll, undecided(open))
  if (open === null || other === undefined) return
  const isTaken = roll(2) === 0
  tab.work.settleOther(otherKey(other), isTaken)
  if (isTaken) words.wrote(tab, other.text, open.doc[other.field])
  else words.gone(tab, other.text)
}

const goElsewhere: Deed = ({ roll }, tab) => {
  tab.work.select(pick(roll, tab.work.all())?.id ?? '')
}

const takeAllAway: Deed = ({ browsers, thrown, words }, tab) => {
  const open = tab.work.open()
  if (open === null) return
  const { title, description, entries } = open.doc
  tab.work.removeCollection()
  const browser = browsers.find(({ tabs }) => tabs.includes(tab)) as Browser
  const behind = browser.tabs.filter((other) => other !== tab)
  thrown.push({ id: open.id, doc: open.doc, browser, behind, at: Date.now() })
  const waiting = undecided(open).map(({ text }) => text)
  const all = [title, description, ...entries.map(textOf), ...waiting]
  words.threwAway(tab, open.id, all)
}

const bringBack: Deed = (history, tab) => {
  const { roll, words } = history
  const binned = pick(roll, tab.desk.vault().bin())
  if (binned === undefined || !tab.work.bring(binned.id)) return
  const { col, doc, entry, others = [] } = binned
  history.thrown = history.thrown.filter(({ id }) => id !== col)
  if (entry !== undefined) {
    if (tab.texts().includes(textOf(entry))) words.back(tab, textOf(entry))
    return
  }
  const waiting = others.filter(({ isSettled }) => !isSettled)
  words.backWithAll(tab, col, [
    doc.title,
    doc.description,
    ...doc.entries.map(textOf),
    ...waiting.map((other) => other.text),
  ])
}

// ── What happens to them ─────────────────────────────────────

type Event = (history: History, browser: Browser, tab: Tab) => void

const openTab: Event = ({ roll }, browser, tab) => {
  if (browser.tabs.length < 3) browser.open(roll(2) === 0 ? tab.place : null)
}

/** With a page goes what it had under way, also that something is thrown away. */
function died(history: History, browser: Browser, tab: Tab): void {
  const { isFull } = browser
  history.words.died(tab, isFull)
  if (!isFull) return
  const since = Date.now() - TYPING_MS - SLOW_COPY_MS
  history.thrown = history.thrown.filter(
    (one) => one.browser !== browser || one.at < since,
  )
}

const closeTab: Event = (history, browser, tab) => {
  if (browser.isFull) died(history, browser, tab)
  tab.close()
}

const killTab: Event = (history, browser, tab) => {
  died(history, browser, tab)
  tab.kill()
}

const loseNetwork: Event = (_history, browser) => {
  browser.isOffline = !browser.isOffline
}

const fillStorage: Event = (_history, browser) => {
  browser.isFull = !browser.isFull
}

const loseFromList: Event = (_history, browser) => {
  browser.isShort = true
}

/** A tab with the page before this one changes something, and saves all it has. */
const saveBefore: Event = (history) => {
  const { before, roll, tokens, words } = history
  const row = pick(roll, before)
  if (row === undefined) return
  const dot = roll(5)
  const at = roll(row.prompts.length + 1)
  const old = row.prompts[at]
  const was = dot === 0 ? row.title : (old?.[1] ?? '')
  const text = dot === 1 ? '' : words.next(dot === 0 ? 'Naziv' : 'Pitanje')
  if (dot === 0) row.title = text
  else if (text === '') row.prompts.splice(at, 1)
  else row.prompts[at] = [old?.[0] ?? `q-${text.replace(' ', '-')}`, text]
  void lab.saveAsBefore(tokens.mara, row).then((id) => {
    if (id === null) before.splice(before.indexOf(row), 1)
    else words.savedBefore(id.slice(1), text, was)
  })
}

/** What somebody wrote with the page before this one. */
async function writeBefore({ before, tokens, words }: History): Promise<void> {
  for (const n of [1, 2, 3]) {
    const row: RowBefore = { id: '', title: words.next('Zbirka'), prompts: [] }
    for (const id of ['q-1', 'q-2', 'q-3', 'q-4'].slice(0, n + 1)) {
      row.prompts.push([id, words.next('Pitanje')])
    }
    row.id = (await lab.saveAsBefore(tokens.mara, row)) ?? ''
    for (const text of [row.title, ...row.prompts.map(([, says]) => says)]) {
      words.savedBefore(row.id.slice(1), text)
    }
    before.push(row)
  }
}

const comeBack: Event = (_history, _browser, tab) => tab.desk.wake()
const lookAway: Event = (_history, _browser, tab) => tab.desk.hide()

const changePerson: Event = ({ roll, tokens }, browser) => {
  browser.token = ['', tokens.mara, tokens.iva][roll(3)] ?? ''
}

/** Out of a hundred. */
const DEEDS: readonly [number, Deed][] = [
  [16, type],
  [6, typeWhole],
  [10, finish],
  [8, edit],
  [5, takeAway],
  [5, rename],
  [4, choose],
  [5, goElsewhere],
  [3, begin],
  [2, changeLanguage],
]
const DEEDS_WITH_A_BIN: readonly [number, Deed][] = [
  ...DEEDS,
  [2, takeAllAway],
  [4, bringBack],
]
const DEEDS_FOR_GOOD: readonly [number, Deed][] = [...DEEDS, [6, takeAllAway]]
const EVENTS: readonly [number, Event][] = [
  [4, openTab],
  [3, closeTab],
  [3, killTab],
  [3, loseNetwork],
  [2, fillStorage],
  [4, comeBack],
  [3, lookAway],
  [2, loseFromList],
]
const EVENTS_WITH_THE_PAGE_BEFORE: readonly [number, Event][] = [
  ...EVENTS,
  [5, saveBefore],
]
const EVENTS_WITH_PEOPLE: readonly [number, Event][] = [
  ...EVENTS,
  [4, changePerson],
]

/** The one at this place, when each takes as much room as it says. */
function at<T>(dot: number, all: readonly [number, T][]): T | null {
  let left = dot
  for (const [room, one] of all) {
    if (left < room) return one
    left -= room
  }
  return null
}

const roomOf = (all: readonly [number, unknown][]): number =>
  all.reduce((sum, [room]) => sum + room, 0)

/** Mostly quick, at times slow, and now and then too late to count. */
function slowness(roll: History['roll']): Browser['delay'] {
  return () => {
    const dot = roll(20)
    if (dot === 0) return [10, 30_000]
    if (dot === 1) return [25_000, 10]
    if (dot < 6) return [roll(2_000), roll(3_000)]
    return [20, 20]
  }
}

interface Kind {
  deeds: readonly [number, Deed][]
  events: readonly [number, Event][]
  people: readonly Person[]
}

/**
 * A collection that is back where somebody threw it away, with nothing in it
 * that they hadn't seen.
 */
function findReturned({ thrown }: History): string[] {
  return thrown.flatMap(({ id, doc, browser, behind }) =>
    browser.tabs.flatMap((tab) => {
      const there = tab.work.all().find((kept) => kept.id === id)
      const isLate = behind.includes(tab)
      const bin = tab.desk.vault().bin()
      const hasHeard = bin.some((line) => line.col === id && !line.entry)
      if (there === undefined && hasHeard && isLate) {
        behind.splice(behind.indexOf(tab), 1)
      }
      const isOpening = Date.now() - tab.since < OPENING_MS
      const isNews = there === undefined || hasNews(there.doc, doc)
      return isNews || isLate || isOpening ? [] : [there.doc.title]
    }),
  )
}

async function step(history: History, kind: Kind): Promise<void> {
  const { roll } = history
  const browser = pick(roll, history.browsers) as Browser
  const tab = pick(roll, browser.tabs) ?? browser.open()
  const { deeds, events } = kind
  const dot = roll(100)
  const deed = at(dot, deeds)
  const event = at(dot - roomOf(deeds), events)
  const where = `${history.browsers.indexOf(browser)}.${browser.tabs.indexOf(tab)}`
  const what = deed?.name ?? event?.name ?? 'pass'
  const isSlow = history.slow.includes(browser)
  if (isSlow && history.last !== tab) await lab.pass(TURN_MS)
  history.last = tab
  const before = Date.now()
  if (deed !== null) deed(history, tab)
  else if (event !== null) event(history, browser, tab)
  else await lab.pass(50 * (1 + roll(20) * roll(20)))
  // Nobody is quicker than one tab hears of another.
  await lab.pass(isSlow ? KEY_MS : 5)
  history.log.push(
    `${before % 10_000_000} ${where} ${what} ${tab.owner.slice(0, 4)} open=${tab.title ?? '-'} [${tab.texts().join(', ')}] form=${tab.work.composer().typed.text.prompt ?? ''}${browser.isOffline ? ' offline' : ''}${browser.isFull ? ' full' : ''}`,
  )
  expect(findReturned(history), 'thrown away and back').toEqual([])
}

// ── How it has to end ────────────────────────────────────────

const allTexts = ({ title, description, texts }: Written): string[] => [
  title,
  description,
  ...texts,
]
const byId = (a: Written, b: Written): number => (a.id < b.id ? -1 : 1)

/**
 * This person opens the page again in each browser, and the network is fine.
 * With a full storage, tabs that were open all the time don't know everything.
 */
async function comeTogether(history: History, person: Person): Promise<void> {
  const { browsers, tokens } = history
  // Nobody closes a page and opens it again within the same moment.
  await lab.pass(1_000)
  for (const browser of browsers) {
    browser.isOffline = false
    browser.isFull = false
    browser.isShort = false
    browser.delay = () => [20, 20]
    browser.token = tokens[person]
    browser.open()
  }
  for (let round = 0; round < 3; round += 1) {
    for (const browser of browsers) {
      for (const tab of browser.tabs) tab.desk.wake()
      await lab.pass(70_000)
    }
  }
  // Opened once, a collection has no whole question left that doesn't count.
  const tab = browsers[0]?.tabs.slice(-1)[0]
  for (const { id } of tab?.work.all() ?? []) {
    tab?.work.select(id)
    tab?.desk.saveNow()
  }
  await lab.pass(70_000)
  for (const browser of browsers) {
    for (const { desk } of browser.tabs) desk.wake()
  }
  await lab.pass(70_000)
}

async function check(history: History, person: Person): Promise<void> {
  const { browsers, thrown, tokens, words } = history
  const rows = (await lab.rows(tokens[person])).sort(byId)
  for (const browser of browsers) {
    for (const tab of browser.tabs) {
      expect(tab.rows().sort(byId)).toEqual(rows)
      expect(tab.desk.standing()).toMatch(/^(saved|none)$/)
    }
  }
  expect(
    rows.flatMap((row) => row.uncounted),
    'whole, and not in the game',
  ).toEqual([])
  // Of two names, one waits beside the other until somebody chooses.
  const beside = browsers
    .flatMap((browser) => browser.kept())
    .flatMap((kept) => undecided(kept).map(({ text }) => text))
  const there = new Set([...rows.flatMap(allTexts), ...beside])
  const inBin = browsers
    .flatMap((browser) => browser.tabs)
    .flatMap((tab) => tab.desk.vault().bin())
    .filter(({ col, entry }) => !entry && !rows.some(({ id }) => id === col))
    .flatMap(({ doc, others = [] }) => [
      doc.title,
      doc.description,
      ...doc.entries.map(textOf),
      ...others.map(({ text }) => text),
    ])
  const lost = words
    .of(person)
    .filter((text) => !there.has(text))
    .filter((text) => !(words.mayBeBinned(text) && inBin.includes(text)))
  expect(lost, `what ${person} wrote`).toEqual([])

  const questions = rows.flatMap((row) => row.texts)
  const foreign = questions.filter((text) => {
    const owner = words.ownerOf(text)
    return typeof owner === 'string' && owner !== person && owner !== 'device'
  })
  expect(foreign, `somebody else's, at ${person}'s`).toEqual([])

  // A collection stays when somebody else went on writing in it.
  const shown = browsers[0]?.kept() ?? []
  const returned = thrown.filter(({ id, doc }) =>
    shown.some((kept) => kept.id === id && !hasNews(kept.doc, doc)),
  )
  expect(
    returned.map(({ doc }) => doc.title),
    'thrown away',
  ).toEqual([])
  const old = rows
    .flatMap(allTexts)
    .filter((text) => text !== '' && words.ownerOf(text) === undefined)
    .filter((text) => !words.mayReturn(text))
  // A second version may be an old one: of two tabs that meet an account at
  // the same moment, one can't know yet that the other has gone on from it.
  const twins = rows.flatMap((row) => row.twins)
  const revived = old.filter((text) => !twins.includes(text))
  expect(revived, `what ${person} took away`).toEqual([])
}

/** Nobody does anything, so nothing is written or sent. */
async function checkRest({ browsers }: History): Promise<void> {
  for (const browser of browsers) {
    browser.writes = 0
    browser.calls = []
  }
  await lab.pass(60_000)
  for (const { writes, calls } of browsers) {
    expect(writes).toBe(0)
    expect(calls.filter((call) => !call.endsWith('/count'))).toEqual([])
  }
}

const alone = { events: EVENTS, people: ['mara'] } as const
const KINDS: readonly [string, Kind][] = [
  ['one person', { ...alone, deeds: DEEDS }],
  [
    'one person who takes things away and wants them back',
    { ...alone, deeds: DEEDS_WITH_A_BIN },
  ],
  [
    'one person who throws things away for good',
    { ...alone, deeds: DEEDS_FOR_GOOD },
  ],
  ['two people', { deeds: DEEDS, events: EVENTS_WITH_PEOPLE, people: PEOPLE }],
  [
    'two people who throw things away for good',
    { deeds: DEEDS_FOR_GOOD, events: EVENTS_WITH_PEOPLE, people: PEOPLE },
  ],
  [
    'one person with a tab of the page before',
    {
      deeds: DEEDS_WITH_A_BIN,
      events: EVENTS_WITH_THE_PAGE_BEFORE,
      people: ['mara'],
    },
  ],
]

describe('any history, in two browsers with several tabs', () => {
  it.each(KINDS)(
    'of %s ends with every word in the right account',
    async (_name, kind) => {
      for (let seed = FIRST; seed < FIRST + HISTORIES; seed += 1) {
        const roll = dice(seed)
        const tokens = {
          mara: await lab.signUp(`mara${seed}`),
          iva: await lab.signUp(`iva${seed}`),
        }
        const browsers = [0, 1].map(() => new Browser(lab, tokens.mara))
        const words = new Words({
          mara: signedInAs(tokens.mara),
          iva: signedInAs(tokens.iva),
        })
        const history: History = {
          roll,
          words,
          browsers,
          tokens,
          thrown: [],
          before: [],
          slow: browsers.filter(() => roll(3) === 0),
          last: null,
          log: [],
        }
        for (const browser of browsers) browser.delay = slowness(roll)
        for (const browser of history.slow) {
          browser.copyMs = () => 3 + roll(SLOW_COPY_MS - 3)
          browser.eventMs = 1 + roll(40)
        }
        if (kind.events === EVENTS_WITH_THE_PAGE_BEFORE) {
          await writeBefore(history)
        }
        try {
          for (let n = 0; n < STEPS; n += 1) await step(history, kind)
          for (const person of kind.people) {
            await comeTogether(history, person)
            await check(history, person)
            await checkRest(history)
          }
          const device = words.of('device')
          const all = [
            ...(await lab.rows(tokens.mara)),
            ...(await lab.rows(tokens.iva)),
          ]
          const texts = all.flatMap(allTexts)
          expect(
            device.filter(
              (text) => !texts.includes(text) && !words.isName(text),
            ),
            'written before anybody signed in',
          ).toEqual([])
        } catch (error) {
          if (process.env.TRACE !== undefined) {
            console.log(history.log.join('\n'))
          }
          throw new Error(`history ${seed}: ${(error as Error).message}`, {
            cause: error,
          })
        } finally {
          for (const browser of browsers) {
            for (const tab of [...browser.tabs]) tab.kill()
          }
          lab.forget()
        }
      }
    },
    120_000,
  )
})
