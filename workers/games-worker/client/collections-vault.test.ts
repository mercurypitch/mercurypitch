// ============================================================
// Collection vault — kept twice, joined on opening
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import type { CollectionDoc } from './collections-doc'
import { askedBack, cutEntry, docFromRow, docKey, newDoc, putEntry, setField, settleIn, } from './collections-doc'
import type { Entry } from './collections-entries'
import { finishTyped } from './collections-entries'
import { openMirror } from './collections-mirror'
import type { Kept, Shelf, Vault } from './collections-vault'
import { clearOthers, hasChanges, heardOf, isUnsent, MAX_BINNED, newKept, openVault, undecided, withChoice, withOthers, } from './collections-vault'

const ID = '11111111-1111-4111-8111-111111111111'

/** localStorage as two tabs of one browser see it. */
class FakeStorage {
  readonly map: { [key: string]: string } = {}
  full = false
  private readonly tabs: { heard: (key: string) => void }[] = []

  tab(): Shelf {
    const me = { heard: (_key: string): void => {} }
    this.tabs.push(me)
    const tell = (key: string): void => {
      for (const tab of this.tabs) if (tab !== me) tab.heard(key)
    }
    return {
      get: (key) => this.map[key] ?? null,
      set: (key, value) => {
        if (this.full) return false
        this.map[key] = value
        tell(key)
        return true
      },
      remove: (key) => {
        if (!(key in this.map)) return
        delete this.map[key]
        tell(key)
      },
      keys: () => Object.keys(this.map),
      onOutside: (heard) => {
        me.heard = heard
      },
    }
  }
}

let storage: FakeStorage
let databases = 0
let database = ''

function open(owner = 'maja', shelf = storage.tab()): Vault {
  return openVault({ owner, shelf, mirror: openMirror(database) })
}

function write(doc: CollectionDoc, page: string, id: string, text: string) {
  return putEntry(doc, page, {
    id,
    done: null,
    typed: { kind: 'choice', correct: 0, text: { prompt: text } },
  })
}

const blank = newDoc('quiz', 'hr')
const keep = (doc: CollectionDoc, id = ID, touched = 1) =>
  newKept(id, doc, touched)
/** The same, and the account has it. */
const saved = (kept: Kept) => heardOf(kept, '2027-01-01', kept.doc, 1)
const prompts = (vault: Vault, id = ID) =>
  vault.get(id)?.doc.entries.map((e) => e.typed?.text.prompt) ?? null

// It stays: a store may still be opening when the last test is over.
vi.stubGlobal('window', globalThis)
afterEach(() => {
  vi.useRealTimers()
})
beforeEach(() => {
  storage = new FakeStorage()
  databases += 1
  database = `test-${databases}`
})

describe('a page that opens again', () => {
  it('finds the text at once, and the name as it was typed', () => {
    const doc = setField(write(blank, 'pa', 'q1', 'Koj '), 'pa', 'title', '')
    open().put(keep(doc))
    const again = open()
    expect(prompts(again)).toEqual(['Koj '])
    expect(again.get(ID)?.doc.title).toBe('')
  })

  it('finds what the dying browser had not written to localStorage yet', async () => {
    const vault = open()
    vault.put(keep(write(blank, 'pa', 'q1', 'Koji')))
    const early = { ...storage.map }
    const soFar = vault.get(ID)?.doc ?? blank
    vault.put(keep(write(soFar, 'pa', 'q1', 'Koji je najviši vrh')))
    await vault.settled()
    Object.assign(storage.map, early)

    const again = open()
    expect(prompts(again)).toEqual(['Koji'])
    await again.ready
    expect(prompts(again)).toEqual(['Koji je najviši vrh'])
    // And from now on localStorage has it as well.
    expect(prompts(open())).toEqual(['Koji je najviši vrh'])
  })

  it('finds a collection that only the second copy still has', async () => {
    const vault = open()
    vault.put(keep(write(blank, 'pa', 'q1', 'Koji je')))
    await vault.settled()
    for (const key of Object.keys(storage.map)) delete storage.map[key]
    const again = open()
    const heard: string[] = []
    again.onOutside((id) => heard.push(id))
    await again.ready
    expect(prompts(again)).toEqual(['Koji je'])
    expect(heard).toEqual([ID])
  })

  it('works without a second copy, and when localStorage is full', async () => {
    const broken = openMirror(database, null)
    const alone = openVault({
      owner: 'a',
      shelf: storage.tab(),
      mirror: broken,
    })
    alone.put(keep(write(blank, 'pa', 'q1', 'Bez kopije')))
    await alone.ready
    await alone.settled()
    expect(alone.isSafe(ID)).toBe(true)

    storage.full = true
    const full = open('b')
    full.put(keep(write(blank, 'pa', 'q1', 'Puno')))
    expect(full.isSafe(ID)).toBe(false)
    await full.settled()
    expect(full.isSafe(ID)).toBe(true)
    const again = open('b')
    await again.ready
    expect(prompts(again)).toEqual(['Puno'])

    const neither = openVault({
      owner: 'c',
      shelf: storage.tab(),
      mirror: broken,
    })
    neither.put(keep(write(blank, 'pa', 'q1', 'Nigdje')))
    await neither.settled()
    expect(neither.isSafe(ID)).toBe(false)
  })

  it('writes four times a second while somebody types, and at once when told', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let writes = 0
    const shelf = storage.tab()
    const vault = openVault({
      owner: 'maja',
      mirror: openMirror(database, null),
      shelf: {
        ...shelf,
        set: (key, value) => {
          writes += 1
          return shelf.set(key, value)
        },
      },
    })
    let doc = blank
    for (let n = 1; n <= 50; n += 1) {
      doc = write(doc, 'pa', 'q1', 'x'.repeat(n))
      vault.put(keep(doc), true)
      expect(prompts(vault)).toEqual(['x'.repeat(n)])
      vi.advanceTimersByTime(20)
    }
    expect(writes).toBe(3)
    doc = write(doc, 'pa', 'q1', 'Zadnje slovo')
    vault.put(keep(doc), true)
    expect(vault.isSafe(ID)).toBe(false)
    expect(prompts(open())).not.toEqual(['Zadnje slovo'])
    vault.flush()
    expect(vault.isSafe(ID)).toBe(true)
    expect(prompts(open())).toEqual(['Zadnje slovo'])
  })

  it('tells text that is nowhere from text on its way', async () => {
    const vault = openVault({
      owner: 'maja',
      shelf: { ...storage.tab(), set: () => false },
      mirror: {
        all: async () => ({}),
        put: async () => false,
        sweep: async () => {},
      },
    })
    vault.put(keep(write(blank, 'pa', 'q1', 'Koji')), true)
    expect(vault.hasFailed(ID)).toBe(false)
    vault.flush()
    expect(vault.isSafe(ID)).toBe(false)
    await vault.settled()
    expect(vault.hasFailed(ID)).toBe(true)
    const fine = open()
    fine.put(keep(write(blank, 'pa', 'q1', 'Koji')))
    expect(fine.hasFailed(ID)).toBe(false)
  })

  it('joins what it has not written yet with what another tab writes', () => {
    const one = open()
    const two = open()
    one.put(keep(write(blank, 'pa', 'q1', 'Iz prve')), true)
    two.put(keep(write(blank, 'pb', 'q2', 'Iz druge')))
    expect(prompts(one)).toHaveLength(2)
    one.flush()
    expect(prompts(two)).toHaveLength(2)
  })

  it('reads over anything broken', async () => {
    storage.map['mp:games-col:maja:x'] = '{"id":'
    storage.map['mp:games-col:maja:y'] = '{"id":"y","row":{"gameId":"chess"}}'
    storage.map['mp:games-bin:maja'] = 'null'
    const vault = open()
    await vault.ready
    expect(vault.all()).toEqual([])
    expect(vault.bin()).toEqual([])
  })
})

describe('two tabs of one browser', () => {
  it('end with what both wrote, whichever saved last', async () => {
    const one = open()
    const two = open()
    one.put(keep(write(blank, 'pa', 'q1', 'Iz prve')))
    two.put(keep(write(two.get(ID)?.doc ?? blank, 'pb', 'q2', 'Iz druge')))
    one.put(keep(write(one.get(ID)?.doc ?? blank, 'pa', 'q3', 'Opet prva')))
    const all = ['Iz prve', 'Iz druge', 'Opet prva']
    expect(prompts(one)).toEqual(all)
    expect(prompts(two)).toEqual(all)
    await one.settled()
    await two.settled()
    for (const key of Object.keys(storage.map)) delete storage.map[key]
    const again = open()
    await again.ready
    expect(prompts(again)).toEqual(all)
  })

  it('does not wipe out what it has not heard of yet', () => {
    const one = open()
    const two = open()
    one.put(keep(write(blank, 'pa', 'q1', 'Iz prve')))
    // Stands for a storage event still on its way.
    const deaf = openVault({
      owner: 'maja',
      shelf: { ...storage.tab(), onOutside: () => {} },
      mirror: openMirror(database),
    })
    two.put(keep(write(two.get(ID)?.doc ?? blank, 'pb', 'q2', 'Iz druge')))
    const saved = deaf.put(keep(write(blank, 'pc', 'q3', 'Iz treće')))
    expect(saved.doc.entries).toHaveLength(3)
    expect(prompts(one)).toHaveLength(3)
  })

  it('hears when the other one takes a collection away', () => {
    const one = open()
    const two = open()
    one.put(keep(blank))
    const heard: string[] = []
    two.onOutside((id) => heard.push(id))
    one.drop(ID)
    expect(two.all()).toEqual([])
    expect(heard).toEqual([ID])
  })

  it('does not put back what the other one knew, sent or not', () => {
    const one = open()
    const two = open()
    one.put(heardOf(keep(write(blank, 'pa', 'q1', 'Poznato')), '', null, 1))
    two.put(keep(write(two.get(ID)?.doc ?? blank, 'pb', 'q2', 'I to')))
    two.put(heardOf(two.get(ID) as Kept, '', null, 2))
    one.drop(ID)
    expect(two.all()).toEqual([])
    expect(one.all()).toEqual([])
  })

  it('goes on with what only it has, with localStorage full', async () => {
    const one = open()
    const two = open()
    one.put(keep(write(blank, 'pa', 'q1', 'Poznato')))
    storage.full = true
    two.put(keep(write(two.get(ID)?.doc ?? blank, 'pb', 'q2', 'Samo ovdje')))
    one.drop(ID)
    expect(prompts(two)).toEqual(['Poznato', 'Samo ovdje'])
    await two.settled()
    expect(two.isSafe(ID)).toBe(true)
  })
})

describe('a deletion that is yet to reach the account', () => {
  it('is still known to a full browser when it opens again', async () => {
    storage.full = true
    const vault = open()
    const known = saved(keep(write(blank, 'pa', 'q1', 'Koji')))
    vault.put(known)
    vault.toBin({ col: ID, doc: known.doc })
    vault.put({ ...known, gone: true, touched: 2 })
    await vault.settled()
    storage.full = false
    const again = open()
    await again.ready
    expect(again.get(ID)).toMatchObject({ gone: true, at: known.at })
  })
})

describe('two tabs while localStorage is full', () => {
  it('hear of each other from the second copy, with the next write', async () => {
    const one = open()
    const two = open()
    one.put(keep(write(blank, 'pa', 'q1', 'Glavni grad')))
    await Promise.all([one.settled(), two.settled()])
    storage.full = true
    const known = two.get(ID)?.doc ?? blank
    two.put(keep(write(known, 'pb', 'q1', 'Glavni grad Italije')))
    await two.settled()
    one.put(keep(write(known, 'pa', 'q1', 'Glavni grad Francuske')))
    await one.settled()
    const both = ['Glavni grad Francuske', 'Glavni grad Italije']
    expect(prompts(one)?.sort()).toEqual(both)
  })
})

describe('two tabs that have heard different things', () => {
  /** Two tabs over one storage that hear each other at the same moment. */
  function pair(mine: Kept, theirs: Kept): { writes: number; tabs: Vault[] } {
    const map: { [key: string]: string } = {}
    const heard: ((key: string) => void)[] = []
    const waiting: { to: number; key: string }[] = []
    let writes = 0
    const tabs = [0, 1].map((me) =>
      open('maja', {
        get: (key) => map[key] ?? null,
        set: (key, value) => {
          writes += 1
          map[key] = value
          waiting.push({ to: 1 - me, key })
          return true
        },
        remove: () => {},
        keys: () => [],
        onOutside: (hear) => {
          heard[me] = hear
        },
      }),
    )
    // Both write without having seen the other one's text.
    tabs[0]?.put(mine)
    for (const key of Object.keys(map)) delete map[key]
    tabs[1]?.put(theirs)
    for (let n = 0; n < 50 && waiting.length > 0; n += 1) {
      const { to, key } = waiting.shift() ?? { to: 0, key: '' }
      heard[to]?.(key)
    }
    return { writes, tabs }
  }

  const doc = write(blank, 'pa', 'q1', 'Koji')
  const first = keep(doc)
  it.each<[string, Kept, Kept]>([
    ['one has sent it', first, heardOf(first, '', null, 2)],
    ['one has an answer', heardOf(first, '', null, 2), saved(first)],
    [
      'the account has lost it',
      heardOf(saved(first), null, null, 9),
      saved(first),
    ],
    [
      'two answers in one moment',
      heardOf(first, '2027-01-01', blank, 5),
      heardOf(first, '2027-01-01', doc, 5),
    ],
    [
      'two names in one moment',
      keep(setField(doc, 'pa', 'title', 'Petak')),
      keep(setField(doc, 'pb', 'title', 'Subota')),
    ],
    [
      'two notes in one moment',
      keep(setField(doc, 'pa', 'description', 'U osam')),
      keep(setField(doc, 'pb', 'description', 'U devet')),
    ],
    [
      'two versions of a question',
      keep(write(doc, 'pa', 'q1', 'Koji je')),
      keep(write(doc, 'pb', 'q1', 'Koji nije')),
    ],
    [
      'one takes it away',
      { ...saved(first), gone: true, touched: 2 },
      saved(first),
    ],
    [
      'one takes it away while the other writes',
      { ...saved(first), gone: true, touched: 2 },
      keep(write(doc, 'pb', 'q2', 'Još jedno')),
    ],
  ])('agree and fall silent: %s', (_, mine, theirs) => {
    const { writes, tabs } = pair(mine, theirs)
    expect(writes).toBeLessThan(8)
    const [a, b] = tabs.map((tab) => tab.get(ID))
    expect({ ...a, doc: '' }).toEqual({ ...b, doc: '' })
    expect(docKey(a?.doc ?? blank)).toBe(docKey(b?.doc ?? blank))
  })

  const gone = { ...saved(first), gone: true, touched: 9 }
  const more = keep(write(doc, 'pb', 'q2', 'Još jedno'))
  it.each<[string, Kept, Kept, boolean]>([
    ['nobody else touched: gone', gone, saved(first), true],
    ['somebody writes in at that moment: stays', gone, more, false],
    ['somebody brings back: stays', gone, { ...first, touched: 10 }, false],
  ])('a collection that %s', (_, mine, theirs, isGone) => {
    for (const { tabs } of [pair(mine, theirs), pair(theirs, mine)]) {
      expect(tabs.map((tab) => tab.get(ID)?.gone)).toEqual([isGone, isGone])
    }
  })

  /** What the page before this one has saved: it writes no changes down. */
  function savedBefore(title: string, ...texts: string[]): CollectionDoc {
    const items = texts.map((prompt) => ({ id: prompt, prompt, answer: 'da' }))
    const row = { gameId: 'quiz', locale: 'hr', title, description: '', items }
    const read = docFromRow(row)
    if (read === null) throw new Error('unreadable row')
    return { ...read, traced: true }
  }

  it('follow the later one where nobody here has changed anything', () => {
    const before = savedBefore('Petak', 'prvo', 'drugo', 'treće')
    const mine = write(before, 'pa', 'treće', 'Treće, s ovog računala')
    const first = heardOf(keep(mine), '2027-01-01', null, 1)
    const since = savedBefore('Subota', 'prvo', 'četvrto')
    const later = heardOf(keep(since), '2027-01-02', null, 2)
    // An answer may take its time, and is old by then.
    const slow = { ...first, heard: 3 }
    for (const { tabs } of [
      pair(first, later),
      pair(later, first),
      pair(slow, later),
      pair(later, slow),
    ]) {
      for (const tab of tabs) {
        const kept = tab.get(ID) as Kept
        expect(kept.doc.title).toBe('Subota')
        expect(undecided(kept)).toEqual([])
        expect(kept.doc.entries.map(({ id }) => id).sort()).toEqual(
          ['prvo', 'treće', 'četvrto'].sort(),
        )
      }
    }
  })

  it('keep both names when neither has heard of a later one', () => {
    const [one, two] = ['Petak', 'Subota'].map((title) =>
      heardOf(keep(savedBefore(title, 'prvo')), '2027-01-01', null, 1),
    ) as [Kept, Kept]
    for (const tab of pair(one, two).tabs) {
      const kept = tab.get(ID) as Kept
      const names = undecided(kept).map(({ text }) => text)
      expect([kept.doc.title, ...names].sort()).toEqual(['Petak', 'Subota'])
    }
  })

  it('keep what the account said last', () => {
    const { tabs } = pair(heardOf(saved(first), null, null, 9), saved(first))
    expect(tabs.map((tab) => tab.get(ID)?.at)).toEqual([null, null])
  })
})

describe('a page that opens while another tab writes', () => {
  it('puts no older copy over it', async () => {
    const one = open()
    const old = write(blank, 'pa', 'q1', 'Poznato')
    one.put(keep(old))
    await one.settled()
    for (const key of Object.keys(storage.map)) delete storage.map[key]
    const mirror = openMirror(database)
    const copies = await mirror.all()
    // Stands for a storage event still on its way.
    const deaf = openVault({
      owner: 'maja',
      shelf: { ...storage.tab(), onOutside: () => {} },
      mirror: { ...mirror, all: async () => copies },
    })
    one.put(keep(write(old, 'pa', 'q2', 'Napisano maloprije')))
    await deaf.ready
    for (const tab of [one, deaf, open()]) {
      expect(prompts(tab)).toEqual(['Poznato', 'Napisano maloprije'])
    }
  })
})

describe('a collection that leaves the device', () => {
  const known = write(blank, 'pa', 'q1', 'Poznato')
  const more = write(known, 'pb', 'q2', 'Napisano maloprije')
  const both = ['Poznato', 'Napisano maloprije']

  it('stays when another tab has just written in it', () => {
    const one = open()
    one.put(keep(known))
    // Stands for a storage event still on its way.
    const deaf = openVault({
      owner: 'maja',
      shelf: { ...storage.tab(), onOutside: () => {} },
      mirror: openMirror(database),
    })
    one.put(keep(more))
    expect(deaf.drop(ID)).toBe(false)
    expect(prompts(deaf)).toEqual(both)
    expect(prompts(one)).toEqual(both)
    expect(deaf.drop(ID)).toBe(true)
    expect(prompts(one)).toBe(null)
  })

  it.each([false, true])(
    'leaves what only the second copy has, in the bin: %s',
    async (isBinned) => {
      storage.full = true
      const one = open()
      one.put(keep(known))
      await one.settled()
      const two = open()
      await two.ready
      one.put(keep(more))
      await one.settled()
      if (isBinned) two.toBin({ col: ID, doc: known })
      two.drop(ID)
      await two.settled()
      const later = open()
      await later.ready
      expect(prompts(later)).toEqual(both)
      if (isBinned) later.toBin({ col: ID, doc: more })
      later.drop(ID)
      await later.settled()
      const last = open()
      await last.ready
      expect(prompts(last)).toBe(null)
    },
  )
})

describe('the words of another device', () => {
  /** `kept` with a name, and notes, that another device wrote meanwhile. */
  const beside = (
    kept: Kept,
    at: number,
    otherTitle: string | null,
    otherDescription: string | null = null,
  ): Kept => {
    const none = { doc: blank, moved: {}, kept: [] }
    return withOthers(kept, { ...none, otherTitle, otherDescription }, at)
  }
  const texts = (vault: Vault): string[] => {
    const kept = vault.get(ID)
    return kept === undefined ? [] : undecided(kept).map(({ text }) => text)
  }
  const choose = (vault: Vault, text: string, now: number): void => {
    const kept = vault.get(ID) as Kept
    const other = kept.others.filter((words) => words.text === text)[0]
    if (other !== undefined) vault.put(withChoice(kept, other, now))
  }

  it('stay until somebody chooses, also after opening again', async () => {
    const vault = open()
    vault.put(beside(keep(blank), 5, 'Petak'))
    await vault.settled()
    for (const key of Object.keys(storage.map)) delete storage.map[key]
    const again = open()
    await again.ready
    expect(texts(again)).toEqual(['Petak'])
  })

  it('are all there, whichever tab found them and however many', () => {
    const one = open()
    const two = open()
    one.put(beside(keep(blank), 5, 'Petak'))
    two.put(beside(keep(blank), 5, 'Subota', 'U osam'))
    for (const vault of [one, two]) {
      expect(texts(vault).sort()).toEqual(['Petak', 'Subota', 'U osam'])
    }
    choose(one, 'Petak', 9)
    for (const vault of [one, two]) {
      expect(texts(vault).sort()).toEqual(['Subota', 'U osam'])
    }
  })

  it('once chosen, do not come back with an older copy', () => {
    const vault = open()
    const before = beside(keep(blank), 5, 'Petak')
    vault.put(before)
    choose(vault, 'Petak', 5)
    vault.join(before)
    expect(texts(vault)).toEqual([])
    vault.join(beside(keep(blank), 7, 'Petak'))
    expect(texts(vault)).toEqual(['Petak'])
  })

  it('are nothing to choose from when they say the same', () => {
    const vault = open()
    vault.put(beside(keep(blank), 5, 'Petak'))
    const kept = vault.get(ID) as Kept
    vault.put({ ...kept, doc: setField(kept.doc, 'pa', 'title', 'Petak') })
    expect(texts(vault)).toEqual([])
  })

  it('stay on a shared device until their owner has chosen', async () => {
    const vault = open('maja')
    vault.put(beside(saved(keep(blank)), 5, 'Petak'))
    await vault.settled()
    await clearOthers(storage.tab(), openMirror(database), 'iva')
    const still = open('maja')
    await still.ready
    expect(texts(still)).toEqual(['Petak'])
    choose(vault, 'Petak', 9)
    await vault.settled()
    await clearOthers(storage.tab(), openMirror(database), 'iva')
    expect(open('maja').all()).toEqual([])
  })
})

describe('several people on one device', () => {
  it('keeps them apart, and unsent work until its owner is back', () => {
    const doc = write(blank, 'pa', 'q1', 'Nije još poslano')
    open('maja').put(keep(doc))
    const other = open('ivo')
    expect(other.all()).toEqual([])
    expect(prompts(open('maja'))).toEqual(['Nije još poslano'])
  })

  it('leaves no copy of what is safe in the account of somebody else', async () => {
    const vault = open('maja')
    const unsent = '22222222-2222-4222-8222-222222222222'
    const doc = write(blank, 'pa', 'q1', 'Poslano')
    vault.put(saved(keep(doc)))
    vault.put(keep(doc, unsent))
    await vault.settled()
    // Opening another one's takes nothing away: one page may open two.
    await open('ivo').settled()
    const still = open('maja')
    await still.ready
    expect(still.all()).toHaveLength(2)

    await clearOthers(storage.tab(), openMirror(database), 'ivo')
    const again = open('maja')
    await again.ready
    expect(again.all().map((k) => k.id)).toEqual([unsent])
    await clearOthers(storage.tab(), openMirror(database), 'maja')
    expect(open('maja').all()).toHaveLength(1)
  })

  it('takes away nothing that was written a moment before', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const maja = open('maja')
    const kept = maja.put(saved(keep(write(blank, 'pa', 'q1', 'Poslano'))))
    const doc = write(kept.doc, 'pa', 'q1', 'Poslano i još')
    maja.put({ ...kept, doc }, true)
    await clearOthers(storage.tab(), openMirror(database), 'ivo')
    expect(prompts(maja)).toEqual(['Poslano i još'])
    expect(prompts(open('maja'))).toEqual(['Poslano i još'])
  })
})

describe('isUnsent', () => {
  it('knows work the account has not got', () => {
    const vault = open()
    const mine = keep(blank)
    expect(isUnsent(mine)).toBe(true)
    const sent = { ...mine, at: '2026-01-01', sent: vault.keyOf(blank) }
    expect(isUnsent(sent)).toBe(false)
    expect(isUnsent({ ...sent, doc: write(blank, 'pa', 'q1', 'x') })).toBe(true)
    expect(isUnsent({ ...sent, gone: true })).toBe(true)
  })

  it('knows the question a page made by itself, which is nobody’s change', () => {
    const before = saved(keep(write(blank, 'pa', 'q1', 'Koji')))
    const [entry] = before.doc.entries as [Entry]
    const done = { id: 'q1', kind: 'type', prompt: 'Koji', answerText: 'taj' }
    const made = { ...entry, done } as Entry
    const after = { ...before, doc: settleIn(before.doc, made) }
    expect([isUnsent(after), hasChanges(after)]).toEqual([true, false])
    const changed = { ...before, doc: write(before.doc, 'pb', 'q1', 'Koji je') }
    expect([isUnsent(changed), hasChanges(changed)]).toEqual([true, true])
    // Nobody can say it of one that was written down before this was asked.
    expect(hasChanges({ ...after, made: '' })).toBe(true)
    expect(hasChanges(keep(blank))).toBe(true)
  })
})

describe('something thrown away', () => {
  const doc = write(blank, 'pa', 'q1', 'Koji je')

  it('stays away from a tab whose last write only the second copy has', async () => {
    const one = open()
    const two = open()
    one.put(saved(keep(doc)))
    storage.full = true
    two.put(heardOf(saved(keep(doc)), '2027-01-02', doc, 2))
    await two.settled()
    storage.full = false
    const told: string[] = []
    two.onOutside((id) => told.push(id))
    one.toBin({ col: ID, doc, isOwn: true })
    one.drop(ID)
    // The account may have it, so this tab takes it away there as well.
    expect(two.get(ID)).toMatchObject({ gone: true, at: '2027-01-02' })
    expect(told).toContain(ID)
  })

  it('stays away when the form only made a question of what was in it', () => {
    const [half] = doc.entries as [Entry]
    const text = { prompt: 'Koji je', answer: 'Taj' }
    const made = finishTyped('quiz', 'hr', 'q1', {
      kind: 'type',
      correct: 0,
      text,
    })
    const done = made.ok ? made.item : null
    const whole = { ...half, done, typed: null }
    const vault = open()
    vault.toBin({ col: ID, doc, isOwn: true })
    vault.put(keep(settleIn(doc, whole)))
    expect(vault.all()).toEqual([])
  })

  it('goes at once when nobody else ever had it', () => {
    const vault = open()
    vault.toBin({ col: ID, doc, isOwn: true })
    vault.put(keep(doc))
    expect(vault.all()).toEqual([])
    expect(Object.keys(storage.map)).toEqual(['mp:games-bin:maja'])
  })

  it('stays with what somebody wrote since, or wants back', () => {
    const vault = open()
    vault.toBin({ col: ID, doc, isOwn: true })
    vault.put(keep(write(doc, 'pb', 'q2', 'Novo')))
    expect(vault.get(ID)?.gone).toBe(false)
    vault.put(keep(askedBack(doc, 'pb'), 'other'))
    vault.toBin({ col: 'other', doc, isOwn: true })
    expect(vault.get('other')?.gone).toBe(false)
  })

  it('is not taken for that when the account gave it up', () => {
    const vault = open()
    vault.toBin({ col: ID, doc })
    vault.put(keep(doc))
    expect(vault.get(ID)?.gone).toBe(false)
  })
})

describe('a second copy that answers late', () => {
  it('brings back nothing that was thrown away in the meantime', async () => {
    const real = openMirror(database)
    const earlier = open()
    const first = write(blank, 'pa', 'q1', 'Koji je')
    earlier.put(saved(keep(first)))
    await earlier.settled()
    let answer = (): void => {}
    const late = new Promise<void>((resolve) => (answer = resolve))
    const vault = openVault({
      owner: 'maja',
      shelf: storage.tab(),
      mirror: {
        ...real,
        put: async (...args) => {
          const isDone = await real.put(...args)
          await late
          return isDone
        },
      },
    })
    await vault.ready
    // What the copy knows of the account is joined with this, and comes back.
    const more = write(first, 'pa', 'q1', 'Koji je najviši vrh')
    vault.put(keep(more))
    vault.toBin({ col: ID, doc: more, isOwn: true })
    vault.drop(ID)
    answer()
    await vault.settled()
    expect(vault.get(ID)).toBeUndefined()
    const again = open()
    await again.ready
    expect(again.all()).toEqual([])
  })
})

describe('the bin', () => {
  const doc = write(blank, 'pa', 'q1', 'Obrisano pitanje')
  const entry = doc.entries[0]
  if (entry === undefined) throw new Error('no entry')

  it('gives back a question and a collection after the browser died', async () => {
    const vault = open()
    vault.toBin({ col: ID, doc: cutEntry(doc, 'pa', 'q1'), entry, after: null })
    vault.toBin({ col: ID, doc })
    await vault.settled()
    for (const key of Object.keys(storage.map)) delete storage.map[key]
    const again = open()
    await again.ready
    const [collection, question] = again.bin()
    expect(collection?.entry).toBeUndefined()
    expect(collection?.doc.entries).toEqual(doc.entries)
    expect(question?.entry).toEqual(entry)
    expect(question?.after).toBeNull()
    again.fromBin(question?.id ?? '')
    expect(again.bin()).toHaveLength(1)
  })

  it('gives a thing back once, whichever tab brings it back', async () => {
    const one = open()
    const other = open()
    const line = one.toBin({ col: ID, doc })
    expect(other.bin()).toHaveLength(1)
    expect(one.fromBin(line)?.col).toBe(ID)
    expect(other.bin()).toEqual([])
    await one.settled()
    await other.settled()
    const later = open()
    await later.ready
    expect(later.bin()).toEqual([])
  })

  it('works while localStorage takes nothing more', async () => {
    const vault = open()
    vault.toBin({ col: ID, doc, entry, after: null })
    storage.full = true
    const second = vault.toBin({ col: ID, doc })
    expect(vault.bin()).toHaveLength(2)
    expect(vault.fromBin(second)?.col).toBe(ID)
    expect(vault.bin()).toHaveLength(1)
    vault.toBin({ col: 'other', doc })
    await vault.settled()
    const again = open()
    await again.ready
    expect(again.bin().map((b) => b.col)).toEqual(['other', ID])
  })

  it('forgets the oldest, and everything after 30 days', () => {
    let now = Date.UTC(2027, 0, 1)
    const vault = openVault({
      owner: 'maja',
      shelf: storage.tab(),
      mirror: openMirror(database),
      now: () => now,
    })
    for (let n = 0; n < MAX_BINNED + 5; n += 1) {
      now += 1
      vault.toBin({ col: `c${n}`, doc })
    }
    expect(vault.bin()).toHaveLength(MAX_BINNED)
    expect(vault.bin()[0]?.col).toBe(`c${MAX_BINNED + 4}`)
    now += 31 * 24 * 3_600_000
    expect(vault.bin()).toEqual([])
  })
})
