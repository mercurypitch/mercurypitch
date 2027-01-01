// ============================================================
// Collection work — what is open, what is in the form, and the way back
// ============================================================

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { newDoc, putEntry, setField } from './collections-doc'
import { mergeDocs } from './collections-merge'
import type { Kept, Shelf, Vault } from './collections-vault'
import { heardOf, isUnsent, newKept, openVault, otherKey, } from './collections-vault'
import type { Work } from './collections-work'
import { openWork } from './collections-work'

let map: { [key: string]: string }
let vault: Vault
let work: Work
let now = 1_000
let changes: string[]
let shown: 'quiz' | 'debate' | null

const shelf = (): Shelf => ({
  get: (key) => map[key] ?? null,
  set: (key, value) => {
    map[key] = value
    return true
  },
  remove: (key) => {
    delete map[key]
  },
  keys: () => Object.keys(map),
  onOutside: () => {},
})

const noMirror = {
  all: async () => ({}),
  put: async () => false,
  sweep: async () => {},
}

/** The page opened again, from what was written down. */
function reopen(page = 'pb'): void {
  vault = openVault({ owner: 'maja', shelf: shelf(), mirror: noMirror })
  work = openWork({
    vault,
    page,
    now: () => (now += 1),
    changed: (id) => changes.push(id),
    shown: () => shown,
  })
}

/** Another tab writes this, and its word is still on its way here. */
function elsewhere(change: (kept: Kept) => Kept): void {
  const there = openVault({ owner: 'maja', shelf: shelf(), mirror: noMirror })
  there.put(change(there.get(openId()) as Kept))
}

const openId = () => work.open()?.id ?? ''
const prompts = () => work.listed().map((e) => titleOf(e))

function titleOf(entry: ReturnType<Work['listed']>[number]): string {
  const { typed, done } = entry
  const text = typed?.text.prompt ?? typed?.text.statement
  if (text !== undefined) return text
  if (done === null) return ''
  return 'prompt' in done ? done.prompt : done.statement
}

function typeAnswer(prompt: string, answer = 'Zagreb'): void {
  work.pickKind('type')
  work.type('prompt', prompt)
  work.type('answer', answer)
}

function add(prompt: string): void {
  typeAnswer(prompt)
  expect(work.finish()).toMatchObject({ ok: true })
}

beforeAll(() => {
  vi.stubGlobal('window', globalThis)
  // Keys wait to be written down until a test says so.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})
afterAll(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
beforeEach(() => {
  map = {}
  changes = []
  shown = null
  reopen('pa')
})

describe('a new collection', () => {
  it('is kept from the first letter on, and not before', () => {
    work.create('quiz', 'hr')
    expect(work.open()?.doc.title).toBe('Moj pub kviz')
    expect(work.all()).toEqual([])
    work.type('prompt', 'K')
    vault.flush()
    const id = openId()
    expect(changes).toEqual([id])
    reopen()
    expect(work.all().map((k) => k.id)).toEqual([id])
    work.select(id, true)
    expect(work.composer()).toMatchObject({
      isNew: true,
      typed: { text: { prompt: 'K' } },
    })
  })

  it('leaves nothing behind when the letter is taken away again', () => {
    work.create('quiz', 'hr')
    work.type('prompt', 'K')
    work.type('prompt', '')
    expect(work.open()?.doc.entries).toEqual([])
    expect(work.composer().id).toBeNull()
    expect(vault.bin()).toEqual([])
  })

  it('takes a name, a note and a language', () => {
    work.create('debate', 'hr')
    work.setField('title', 'Petak')
    work.setField('locale', 'en')
    reopen()
    expect(work.all()[0]?.doc).toMatchObject({ title: 'Petak', locale: 'en' })
  })
})

describe('the form', () => {
  beforeEach(() => work.create('quiz', 'hr'))

  it('turns what was typed into a question and is empty again', () => {
    add('Glavni grad Hrvatske?')
    expect(prompts()).toEqual(['Glavni grad Hrvatske?'])
    expect(work.composer()).toMatchObject({
      id: null,
      isNew: true,
      typed: { kind: 'type', text: {} },
    })
  })

  it('says what is missing and keeps the text', () => {
    typeAnswer('Glavni grad?', ' ')
    expect(work.finish()).toEqual({
      ok: false,
      problem: 'answer',
      input: 'answer',
    })
    expect(work.composer().typed.text.prompt).toBe('Glavni grad?')
    // The list shows it once the form has moved on.
    expect(prompts()).toEqual([])
    work.select(openId())
    expect(prompts()).toEqual(['Glavni grad?'])
  })

  it('loses no text when the kind changes back and forth', () => {
    work.type('prompt', 'Koja je istina?')
    for (const [at, text] of ['Prva', 'Druga', 'Treća', 'Četvrta'].entries()) {
      work.type(`opt${at as 0 | 1 | 2 | 3}`, text)
    }
    work.pickCorrect(3)
    const before = work.composer().typed
    work.pickKind('two_lies')
    // The fourth field isn't there any more, so it can't be the right one.
    expect(work.composer().typed.correct).toBe(0)
    work.pickKind('estimate')
    work.pickKind('choice')
    expect(work.composer().typed).toEqual(before)
  })

  it('goes back to the question as it was, also after a reload', () => {
    add('Glavni grad Hrvatske?')
    const id = work.listed()[0]?.id ?? ''
    work.edit(id)
    work.type('prompt', 'Glavni grad Slo')
    expect(prompts()).toEqual(['Glavni grad Slo'])
    vault.flush()
    const place = JSON.parse(JSON.stringify(work.place())) as unknown
    reopen()
    expect(work.restore(place)).toBe(true)
    expect(work.composer()).toMatchObject({
      id,
      isNew: false,
      typed: { text: { prompt: 'Glavni grad Slo' } },
    })
    work.cancel()
    expect(prompts()).toEqual(['Glavni grad Hrvatske?'])
    expect(work.listed()[0]?.typed).toBeNull()
    expect(work.composer().id).toBeNull()
  })

  it.each([false, true])(
    'throws a new one away, brings it back into the form, and throws it away again',
    (isSaved) => {
      typeAnswer('Ne treba mi')
      // Two seconds later it is finished, without a tap on "add".
      if (isSaved) work.rest()
      const bin = work.cancel()
      expect(work.open()?.doc.entries).toEqual([])
      expect(work.bring(bin ?? '')).toBe(true)
      expect(vault.bin()).toEqual([])
      expect(prompts()).toEqual([])
      expect(work.composer()).toMatchObject({
        isNew: true,
        typed: { text: { prompt: 'Ne treba mi', answer: 'Zagreb' } },
      })
      work.cancel()
      expect(work.open()?.doc.entries).toEqual([])
    },
  )

  it('brings a canceled change back into its question, and into the form', () => {
    add('Glavni grad Hrvatske?')
    const id = work.listed()[0]?.id ?? ''
    work.edit(id)
    work.type('prompt', 'Glavni grad Slovenije?')
    const bin = work.cancel()
    expect(prompts()).toEqual(['Glavni grad Hrvatske?'])
    work.bring(bin ?? '')
    expect(prompts()).toEqual(['Glavni grad Slovenije?'])
    expect(work.composer()).toMatchObject({ id, isNew: false })
    work.cancel()
    expect(prompts()).toEqual(['Glavni grad Hrvatske?'])
  })

  it('gives up the same change to half a question twice', () => {
    add('Glavni grad Hrvatske?')
    work.type('prompt', 'Koji je')
    work.edit(work.listed()[0]?.id ?? '')
    work.edit(work.listed()[1]?.id ?? '')
    work.type('prompt', 'Koji je najviši')
    const bin = work.cancel()
    expect(prompts()).toEqual(['Glavni grad Hrvatske?', 'Koji je'])
    work.bring(bin ?? '')
    expect(prompts()).toEqual(['Glavni grad Hrvatske?', 'Koji je najviši'])
    work.cancel()
    expect(prompts()).toEqual(['Glavni grad Hrvatske?', 'Koji je'])
  })

  it('leaves the form alone when the change comes back beside a newer one', () => {
    add('Glavni grad Hrvatske?')
    const id = work.listed()[0]?.id ?? ''
    work.edit(id)
    work.type('prompt', 'Glavni grad Slovenije?')
    const bin = work.cancel()
    work.edit(id)
    work.type('prompt', 'Glavni grad Italije?')
    work.finish()
    work.bring(bin ?? '')
    expect(prompts()).toHaveLength(2)
    expect(work.composer().id).toBeNull()
  })

  it('brings a canceled change back beside one made since', () => {
    add('Glavni grad Hrvatske?')
    const id = work.listed()[0]?.id ?? ''
    work.edit(id)
    work.type('prompt', 'Glavni grad Slovenije?')
    const bin = work.cancel()
    work.edit(id)
    work.type('prompt', 'Glavni grad Italije?')
    work.bring(bin ?? '')
    expect(prompts().sort()).toEqual([
      'Glavni grad Italije?',
      'Glavni grad Slovenije?',
    ])
    expect(work.composer().typed.text.prompt).toBe('Glavni grad Italije?')
  })

  it('has nothing to bring back when nothing was changed', () => {
    add('Glavni grad Hrvatske?')
    work.edit(work.listed()[0]?.id ?? '')
    expect(work.cancel()).toBeNull()
    expect(work.cancel()).toBeNull()
    expect(vault.bin()).toEqual([])
  })

  it('keeps a half-typed question when another one is opened', () => {
    add('Glavni grad Hrvatske?')
    work.type('prompt', 'Koji je')
    work.edit(work.listed()[0]?.id ?? '')
    expect(prompts()).toEqual(['Glavni grad Hrvatske?', 'Koji je'])
    expect(work.listed()[1]?.done).toBeNull()
  })

  it('counts a whole question when the page is left in the middle', () => {
    typeAnswer('Glavni grad Hrvatske?')
    const before = work.open()?.doc.entries[0]
    work.rest()
    const entry = work.open()?.doc.entries[0]
    expect(entry?.done).toMatchObject({ prompt: 'Glavni grad Hrvatske?' })
    // Nobody changed anything by that.
    expect(entry?.edits).toEqual(before?.edits)
    // And still types on.
    work.type('prompt', 'Gla')
    work.rest()
    expect(work.open()?.doc.entries[0]).toMatchObject({
      done: { prompt: 'Glavni grad Hrvatske?' },
      typed: { text: { prompt: 'Gla' } },
    })
  })

  it('counts a whole question that a page left behind when it was killed', () => {
    typeAnswer('Glavni grad Hrvatske?')
    const left = work.open()
    vault.flush()
    reopen()
    work.select(left?.id ?? '')
    work.rest()
    const [entry] = work.open()?.doc.entries ?? []
    expect(entry?.done).toMatchObject({ prompt: 'Glavni grad Hrvatske?' })
    expect(entry?.edits).toEqual(left?.doc.entries[0]?.edits)
    // And no second time.
    changes = []
    const { doc } = work.open() ?? {}
    work.rest()
    expect(work.open()?.doc).toBe(doc)
    expect(changes).toEqual([])
  })

  it('takes no 51st question, and keeps its text', () => {
    for (let n = 1; n <= 50; n += 1) add(`Pitanje broj ${n}?`)
    expect(work.isFull()).toBe(true)
    typeAnswer('Jedno previše?')
    expect(work.finish()).toEqual({
      ok: false,
      problem: 'full',
      input: 'prompt',
    })
    expect(work.composer().typed.text.prompt).toBe('Jedno previše?')
    // Nor does one slip in when somebody just stops typing, or goes elsewhere.
    work.rest()
    work.edit(work.listed()[0]?.id ?? '')
    const entries = work.open()?.doc.entries ?? []
    expect(entries).toHaveLength(51)
    expect(entries.filter((entry) => entry.done !== null)).toHaveLength(50)
    // One that is in already can still be changed.
    work.type('prompt', 'Pitanje broj 1, malo drukčije?')
    expect(work.finish()).toMatchObject({ ok: true })
  })
})

describe('the list', () => {
  beforeEach(() => {
    work.create('quiz', 'hr')
    for (const name of ['Prvo pitanje', 'Drugo pitanje', 'Treće pitanje']) {
      add(name)
    }
  })
  const idOf = (at: number) => work.listed()[at]?.id ?? ''

  it('brings a question back to where it was', () => {
    const bin = work.remove(idOf(1))
    expect(prompts()).toEqual(['Prvo pitanje', 'Treće pitanje'])
    work.bring(bin ?? '')
    expect(prompts()).toEqual([
      'Prvo pitanje',
      'Drugo pitanje',
      'Treće pitanje',
    ])
    work.bring(work.remove(idOf(0)) ?? '')
    expect(prompts()[0]).toBe('Prvo pitanje')
  })

  it('empties the form when its question is taken away', () => {
    work.edit(idOf(1))
    work.remove(idOf(1))
    expect(work.composer()).toMatchObject({ id: null, isNew: true })
  })

  it('moves questions past the one still in the form', () => {
    work.type('prompt', 'Četvrto')
    work.move(idOf(0), 1)
    work.move(idOf(1), 1)
    expect(prompts()).toEqual([
      'Drugo pitanje',
      'Treće pitanje',
      'Prvo pitanje',
    ])
    const last = idOf(2)
    work.move(last, 1)
    expect(idOf(2)).toBe(last)
    expect(work.composer().typed.text.prompt).toBe('Četvrto')
  })
})

describe('taking a collection away', () => {
  beforeEach(() => {
    work.create('quiz', 'hr')
    work.setField('title', 'Petak')
    add('Prvo pitanje')
  })

  it('opens the next one, and brings it back whole', () => {
    const friday = openId()
    work.create('debate', 'hr')
    work.setField('title', 'Subota')
    const saturday = openId()
    const bin = work.removeCollection()
    expect(openId()).toBe(friday)
    expect(work.all().map((k) => k.id)).toEqual([friday])
    expect(work.bring(bin ?? '')).toBe(true)
    expect(openId()).toBe(saturday)
    expect(work.all()).toHaveLength(2)
  })

  it('waits for the account when it is there already', () => {
    const kept = work.open()
    if (kept === null) throw new Error('nothing open')
    vault.put({ ...kept, at: '2026-01-01', sent: vault.keyOf(kept.doc) })
    const bin = work.removeCollection()
    expect(work.open()).toBeNull()
    expect(vault.get(kept.id)?.gone).toBe(true)
    work.bring(bin ?? '')
    expect(vault.get(kept.id)).toMatchObject({ gone: false, at: '2026-01-01' })
    expect(prompts()).toEqual(['Prvo pitanje'])
  })

  it('stays with the game the list shows', () => {
    const friday = openId()
    work.create('debate', 'hr')
    work.setField('title', 'Subota')
    work.create('quiz', 'hr')
    work.setField('title', 'Nedjelja')
    shown = 'quiz'
    work.removeCollection()
    expect(openId()).toBe(friday)
  })

  it('brings a question back into the collection it was in', () => {
    const friday = openId()
    const bin = work.remove(work.listed()[0]?.id ?? '') ?? ''
    work.create('debate', 'hr')
    work.bring(bin)
    expect(openId()).toBe(friday)
    expect(prompts()).toEqual(['Prvo pitanje'])
  })

  it('leaves a question in the bin while its collection is away', () => {
    const bin = work.remove(work.listed()[0]?.id ?? '') ?? ''
    const whole = work.removeCollection() ?? ''
    expect(work.bring(bin)).toBe(false)
    expect(vault.bin()).toHaveLength(2)
    work.bring(whole)
    expect(work.bring(bin)).toBe(true)
    expect(prompts()).toEqual(['Prvo pitanje'])
    expect(work.bring(bin)).toBe(false)
  })

  it('throws a new one away that nobody has written in', () => {
    work.create('debate', 'hr')
    expect(work.removeCollection()).toBeNull()
    expect(work.open()?.doc.title).toBe('Petak')
  })
})

describe('a collection that came back by itself, in an older state', () => {
  it('gets back what the bin has', () => {
    work.create('quiz', 'hr')
    work.setField('title', 'Petak')
    add('Prvo pitanje')
    const id = openId()
    const before = vault.get(id)?.doc ?? newDoc('quiz', 'hr')
    add('Drugo pitanje')
    const bin = work.removeCollection()
    expect(vault.get(id)).toBeUndefined()
    // A request of long ago, which the account got only now.
    vault.put(heardOf(newKept(id, before, 1), '2027-01-01', null, 1))
    work.bring(bin ?? '')
    expect(openId()).toBe(id)
    expect(prompts()).toEqual(['Prvo pitanje', 'Drugo pitanje'])
  })
})

describe('a collection that the account gave up a moment ago', () => {
  it('goes there again when somebody brings it back', () => {
    work.create('quiz', 'hr')
    add('Prvo pitanje')
    const id = openId()
    const doc = vault.get(id)?.doc ?? newDoc('quiz', 'hr')
    const before = heardOf(newKept(id, doc, 1), '2027-01-01', doc, 1)
    vault.put(before)
    // Another tab has heard of it already, and this one hasn't.
    const bin = vault.toBin({ col: id, doc })
    expect(isUnsent(vault.get(id) as Kept)).toBe(false)
    work.bring(bin)
    expect(isUnsent(vault.get(id) as Kept)).toBe(true)
    // Also with what the second copy still says.
    vault.join(before)
    expect(isUnsent(vault.get(id) as Kept)).toBe(true)
  })
})

describe('changes from another device', () => {
  let id: string
  let question: string

  /** Merges `theirs` in, as the sync does it. */
  function arrive(edit: (doc: ReturnType<typeof newDoc>) => unknown): void {
    const kept = vault.get(id)
    if (kept === undefined) throw new Error('not kept')
    const before = start
    const merged = mergeDocs(kept.doc, edit(before) as typeof before)
    vault.put({ ...kept, doc: merged.doc })
    work.apply(id, merged)
  }
  let start: ReturnType<typeof newDoc>
  const retype = (doc: typeof start, prompt: string) =>
    putEntry(doc, 'pz', {
      id: question,
      done: null,
      typed: { kind: 'type', correct: 0, text: { prompt } },
    })

  beforeEach(() => {
    work.create('quiz', 'hr')
    add('Prvo pitanje')
    id = openId()
    question = work.listed()[0]?.id ?? ''
    start = vault.get(id)?.doc ?? start
  })

  it('show in the form when nobody has typed here', () => {
    work.edit(question)
    const form = work.form()
    arrive((doc) => retype(doc, 'S mobitela'))
    expect(work.composer().typed.text.prompt).toBe('S mobitela')
    expect(work.form()).not.toBe(form)
    // Back means back to what the other device wrote.
    work.type('prompt', 'Ne')
    work.cancel()
    expect(prompts()).toEqual(['S mobitela'])
  })

  it('leave the form alone when somebody has, and keep both', () => {
    work.edit(question)
    work.type('prompt', 'S računala')
    const form = work.form()
    arrive((doc) => retype(doc, 'S mobitela'))
    expect(work.form()).toBe(form)
    work.type('prompt', 'S računala, dalje')
    expect(prompts()).toEqual(['S mobitela', 'S računala, dalje'])
    expect(work.pairOf(question)).toBe(work.composer().id)
    expect(work.pairOf(work.composer().id ?? '')).toBe(question)
  })

  it('give up my version as a whole, the other one has the place', () => {
    work.edit(question)
    work.type('prompt', 'S računala')
    arrive((doc) => retype(doc, 'S mobitela'))
    const bin = work.cancel()
    expect(prompts()).toEqual(['S mobitela'])
    work.bring(bin ?? '')
    expect(prompts()).toEqual(['S mobitela', 'S računala'])
  })

  it('stay beside a question that is brought back', () => {
    const bin = work.remove(question)
    arrive((doc) => retype(doc, 'S mobitela'))
    expect(prompts()).toEqual(['S mobitela'])
    work.bring(bin ?? '')
    expect(prompts().sort()).toEqual(['Prvo pitanje', 'S mobitela'])
  })

  it('wait while somebody has just emptied the form', () => {
    work.type('prompt', 'Drugo')
    work.type('prompt', '')
    const form = work.form()
    arrive((doc) => retype(doc, 'S mobitela'))
    expect(work.form()).toBe(form)
    expect(prompts()).toEqual(['S mobitela'])
  })

  it('let somebody keep one of three', () => {
    work.edit(question)
    work.type('prompt', 'S računala')
    arrive((doc) => retype(doc, 'S mobitela'))
    const second = work.composer().id ?? ''
    start = vault.get(id)?.doc ?? start
    work.type('prompt', 'S računala, dalje')
    arrive((doc) =>
      putEntry(doc, 'py', {
        id: second,
        done: null,
        typed: { kind: 'type', correct: 0, text: { prompt: 'S tableta' } },
      }),
    )
    expect(prompts()).toHaveLength(3)
    work.keepOnly(question)
    expect(prompts()).toEqual(['S mobitela'])
    expect(work.composer().id).toBeNull()
    expect(vault.bin()).toHaveLength(2)
  })

  it('let somebody keep one of the two, or both', () => {
    work.edit(question)
    work.type('prompt', 'S računala')
    arrive((doc) => retype(doc, 'S mobitela'))
    const mine = work.composer().id ?? ''
    work.keepOnly(mine)
    expect(prompts()).toEqual(['S računala'])
    expect(work.pairOf(mine)).toBeNull()
    expect(vault.bin().map((b) => b.entry?.id)).toEqual([question])
    work.bring(vault.bin()[0]?.id ?? '')
    expect(work.listed()).toHaveLength(2)
    expect(work.pairOf(mine)).toBe(question)
    work.keepBoth(mine)
    expect(work.listed()).toHaveLength(2)
    expect(work.pairOf(mine)).toBeNull()
  })

  it('empty the form when the question was taken away there', () => {
    work.edit(question)
    arrive((doc) => ({
      ...doc,
      entries: [],
      cut: { [question]: { pa: 99 } },
    }))
    expect(work.composer()).toMatchObject({ id: null, isNew: true })
    expect(prompts()).toEqual([])
  })

  it('open the next collection when this one was taken away', () => {
    work.create('debate', 'hr')
    work.setField('title', 'Subota')
    const other = openId()
    work.select(id)
    vault.drop(id)
    work.apply(id, null)
    expect(openId()).toBe(other)
  })

  it('follow a collection to its new id', () => {
    const kept = vault.get(id)
    if (kept === undefined) throw new Error('not kept')
    vault.drop(id)
    vault.put({ ...kept, id: 'new-id' })
    work.type('prompt', 'Drugo')
    work.renamed(id, 'new-id')
    work.type('prompt', 'Drugo pitanje')
    expect(openId()).toBe('new-id')
    expect(work.composer().typed.text.prompt).toBe('Drugo pitanje')
  })
})

describe('opening the page', () => {
  it('continues with the collection and the question written last', () => {
    work.create('quiz', 'hr')
    add('Prvo pitanje')
    const quiz = openId()
    work.create('debate', 'hr')
    work.type('statement', 'Ljeto je prec')
    const debate = openId()
    vault.flush()
    reopen()
    expect(work.latest(null)).toBe(debate)
    expect(work.latest('quiz')).toBe(quiz)
    work.select(debate, true)
    expect(work.composer()).toMatchObject({
      isNew: true,
      typed: { text: { statement: 'Ljeto je prec' } },
    })
  })

  it('continues with a change that another device left half typed', () => {
    work.create('quiz', 'hr')
    add('Prvo pitanje')
    const id = openId()
    work.edit(work.listed()[0]?.id ?? '')
    work.type('prompt', 'Prv')
    vault.flush()
    reopen()
    work.select(id, true)
    expect(work.composer()).toMatchObject({
      isNew: false,
      typed: { text: { prompt: 'Prv' } },
    })
    work.cancel()
    expect(prompts()).toEqual(['Prvo pitanje'])
  })

  it('starts with an empty form when nothing is half typed', () => {
    work.create('quiz', 'hr')
    add('Prvo pitanje')
    const id = openId()
    reopen()
    work.select(id, true)
    expect(work.composer().id).toBeNull()
    expect(prompts()).toEqual(['Prvo pitanje'])
  })

  it.each([null, 5, {}, { col: 'nope' }, { col: 5, entry: {} }])(
    'takes %j for no place',
    (place) => {
      expect(work.restore(place)).toBe(false)
    },
  )

  it('adds an imported collection, whole and at once', () => {
    let doc = setField(newDoc('quiz', 'hr'), 'px', 'title', 'Uvezeni kviz')
    doc = putEntry(doc, 'px', {
      id: 'q1',
      done: null,
      typed: { kind: 'type', correct: 0, text: { prompt: 'Pola' } },
    })
    work.add(doc)
    reopen()
    expect(work.all()[0]?.doc.title).toBe('Uvezeni kviz')
  })
})

describe('a name another device gave it', () => {
  it('is taken without losing what another tab writes in that moment', () => {
    work.create('quiz', 'hr')
    work.setField('title', 'Petak')
    add('Glavni grad Hrvatske?')
    const other = {
      field: 'title' as const,
      text: 'Subota',
      at: 1,
      isSettled: false,
    }
    vault.put({ ...(work.open() as Kept), others: [other] })
    elsewhere((kept) => ({
      ...kept,
      doc: setField(kept.doc, 'pc', 'description', 'U osam'),
    }))
    work.settleOther(otherKey(other), true)
    expect(work.open()?.doc).toMatchObject({
      title: 'Subota',
      description: 'U osam',
    })
  })
})
