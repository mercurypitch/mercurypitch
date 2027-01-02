// ============================================================
// Collection merge — two devices, one collection, nothing lost
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PlayableGameId } from '../games/registry'
import { sanitizeCollectionItems } from '../src/collections-codec'
import type { CollectionDoc } from './collections-doc'
import { cutEntry, docFromRow, docKey, MAX_PAGES, moveEntry, newDoc, putEntry, restoreEntry, rowFromDoc, setField, settleIn, } from './collections-doc'
import { base, debate, overTheWire, textOf, texts, type, useWindow, } from './collections-doc.fixture'
import type { Entry, Typed } from './collections-entries'
import { finishTyped, withQuestion } from './collections-entries'
import { mergeDocs } from './collections-merge'

useWindow()

describe('mergeDocs', () => {
  it('keeps what both added', () => {
    const phone = type(base, 'phone', 'd', 'S mobitela')
    const pc = type(base, 'pc', 'e', 'S računala')
    const { doc } = mergeDocs(pc, overTheWire(phone))
    expect(texts(doc).sort()).toEqual(
      [...texts(base), 'S mobitela', 'S računala'].sort(),
    )
    expect(texts(doc).slice(0, 3)).toEqual(texts(base))
  })

  it('takes the change of either side when the other left it alone', () => {
    const phone = type(base, 'phone', 'a', 'Prva, s mobitela')
    const pc = type(base, 'pc', 'c', 'Treća, s računala')
    const merged = mergeDocs(pc, overTheWire(phone))
    expect(texts(merged.doc)).toEqual([
      'Prva, s mobitela',
      'Druga tvrdnja',
      'Treća, s računala',
    ])
    expect(merged.moved).toEqual({})
  })

  it('keeps both versions of a question both changed, and marks them', () => {
    const phone = type(base, 'phone', 'b', 'Druga, s mobitela')
    const pc = type(base, 'pc', 'b', 'Druga, s računala')
    const merged = mergeDocs(pc, overTheWire(phone))
    expect(texts(merged.doc)).toEqual([
      'Prva tvrdnja',
      'Druga, s mobitela',
      'Druga, s računala',
      'Treća tvrdnja',
    ])
    const mine = merged.doc.entries[2]
    expect(mine?.twin).toBe('b')
    expect(merged.moved).toEqual({ b: mine?.id })
    // The other device gets the pair and makes no third out of it.
    const back = mergeDocs(phone, overTheWire(merged.doc))
    expect(texts(back.doc)).toEqual(texts(merged.doc))
    expect(back.moved).toEqual({})
    expect(docKey(back.doc)).toBe(docKey(merged.doc))
  })

  it('finds room for a third version when the second one was written on', () => {
    const first = type(base, 'pa', 'b', 'Prva verzija')
    const other = type(base, 'pb', 'b', 'Druga verzija')
    const pair = mergeDocs(other, overTheWire(first))
    const twin = pair.moved.b ?? ''
    const went = type(pair.doc, 'pb', twin, 'Druga verzija, dalje')
    // Somebody else typed the very text the second version started with.
    const same = type(base, 'pc', 'b', 'Druga verzija')
    const merged = mergeDocs(same, overTheWire(went))
    expect(texts(merged.doc)).toEqual([
      'Prva tvrdnja',
      'Prva verzija',
      'Druga verzija, dalje',
      'Druga verzija',
      'Treća tvrdnja',
    ])
    const third = merged.doc.entries[3]
    expect(third).toMatchObject({ id: merged.moved.b, twin: 'b' })
    expect(docKey(mergeDocs(went, overTheWire(merged.doc)).doc)).toBe(
      docKey(merged.doc),
    )
  })

  it('sees the same change on both sides as no quarrel', () => {
    const phone = type(base, 'phone', 'b', 'Ista riječ')
    const pc = type(base, 'pc', 'b', 'Ista riječ')
    const merged = mergeDocs(pc, overTheWire(phone))
    expect(texts(merged.doc)).toEqual([
      'Prva tvrdnja',
      'Ista riječ',
      'Treća tvrdnja',
    ])
    expect(merged.moved).toEqual({})
  })

  it('goes on from my own text that arrived without an answer', () => {
    const sent = type(base, 'phone', 'b', 'Druga, prva pol')
    const now = type(sent, 'phone', 'b', 'Druga, prva polovica')
    const merged = mergeDocs(now, overTheWire(sent))
    expect(texts(merged.doc)).toEqual([
      'Prva tvrdnja',
      'Druga, prva polovica',
      'Treća tvrdnja',
    ])
  })

  it('lets the second device go on with a question the first one just closed on', () => {
    const phone = type(base, 'phone', 'b', 'Počelo na mobitelu')
    const pc = type(overTheWire(phone), 'pc', 'b', 'Počelo na mobitelu, gotovo')
    // The phone never heard that its text had arrived.
    const merged = mergeDocs(phone, overTheWire(pc))
    expect(texts(merged.doc)[1]).toBe('Počelo na mobitelu, gotovo')
    expect(merged.doc.entries).toHaveLength(3)
  })

  it('keeps a question taken away on the other device away', () => {
    const phone = type(base, 'phone', 'd', 'Nova s mobitela')
    const pc = cutEntry(overTheWire(phone), 'pc', 'd')
    const merged = mergeDocs(phone, overTheWire(pc))
    expect(texts(merged.doc)).toEqual(texts(base))
    expect(merged.kept).toEqual([])
  })

  it('brings back a question somebody went on writing meanwhile, and says so', () => {
    const phone = type(base, 'phone', 'b', 'Druga, puno bolja')
    const pc = cutEntry(base, 'pc2', 'b')
    const atPc = mergeDocs(pc, overTheWire(phone))
    expect(texts(atPc.doc)).toContain('Druga, puno bolja')
    expect(atPc.kept).toEqual(['b'])
    const atPhone = mergeDocs(phone, overTheWire(pc))
    expect(texts(atPhone.doc)).toContain('Druga, puno bolja')
  })

  it('keeps a text gone that somebody took away, whoever still has it', () => {
    const first = type(base, 'phone', 'b', 'Druga, s mobitela')
    const gone = cutEntry(overTheWire(first), 'pc2', 'b')
    const pc = type(base, 'pc', 'b', 'Druga, s računala')
    const account = mergeDocs(pc, overTheWire(gone)).doc
    expect(texts(account)).toContain('Druga, s računala')
    // The phone slept through both.
    expect(texts(mergeDocs(first, overTheWire(account)).doc)).toEqual(
      texts(account),
    )
  })

  it('takes the next text of a question whose older one survived a deletion', () => {
    const first = type(base, 'phone', 'b', 'Druga, s mobitela')
    const pc = cutEntry(type(base, 'pc', 'b', 'Druga, s računala'), 'pc', 'b')
    const account = mergeDocs(pc, overTheWire(first)).doc
    expect(texts(account)).toContain('Druga, s mobitela')
    const next = type(first, 'phone', 'b', 'Druga, s mobitela, dalje')
    expect(texts(mergeDocs(next, overTheWire(account)).doc)).toEqual([
      'Prva tvrdnja',
      'Druga, s mobitela, dalje',
      'Treća tvrdnja',
    ])
  })

  it('takes no change for the deletion the same page made before', () => {
    const phone = type(base, 'phone', 'b', 'Druga, s mobitela')
    const cut = cutEntry(base, 'pc', 'b')
    const again = mergeDocs(cut, overTheWire(phone)).doc
    const edited = type(again, 'pc', 'b', 'Druga, ipak ostaje')
    const gone = cutEntry(phone, 'phone', 'b')
    // The phone knows of the deletion on the computer, not of the change after it.
    const known = mergeDocs(gone, overTheWire(cut)).doc
    expect(texts(mergeDocs(known, overTheWire(edited)).doc)).toContain(
      'Druga, ipak ostaje',
    )
  })

  it('lets somebody go on writing a question that was just taken away', () => {
    const typing = type(
      cutEntry(base, 'pc2', 'b'),
      'pc',
      'b',
      'Druga, pišem dalje',
    )
    const phone = mergeDocs(cutEntry(base, 'pc2', 'b'), overTheWire(typing)).doc
    expect(texts(phone)).toContain('Druga, pišem dalje')
  })

  it('lets "bring it back" win over the deletion everybody has already', () => {
    const gone = cutEntry(base, 'pc2', 'b')
    const entry = base.entries[1]
    if (entry === undefined) throw new Error('no entry')
    const again = restoreEntry(gone, 'pc', entry, 'a')
    expect(texts(again)).toEqual(texts(base))
    const phone = mergeDocs(overTheWire(gone), overTheWire(again)).doc
    expect(texts(phone)).toEqual(texts(base))
  })

  it('brings a question back beside the one that took its place', () => {
    const entry = base.entries[1]
    if (entry === undefined) throw new Error('no entry')
    const other = type(base, 'pc', 'b', 'Druga, drukčija')
    const both = restoreEntry(other, 'phone', entry, 'a')
    expect(texts(both)).toEqual([
      'Prva tvrdnja',
      'Druga tvrdnja',
      'Druga, drukčija',
      'Treća tvrdnja',
    ])
  })

  it('brings back a question whose deletion it is yet to hear of', () => {
    const entry = base.entries[1]
    if (entry === undefined) throw new Error('no entry')
    const wanted = restoreEntry(base, 'phone', entry, 'a')
    expect(texts(wanted)).toEqual(texts(base))
    const pc = mergeDocs(cutEntry(base, 'pc', 'b'), overTheWire(wanted)).doc
    expect(texts(pc)).toEqual(texts(base))
  })

  it('keeps my name for the collection, hands over the other one, and settles', () => {
    const phone = setField(base, 'phone', 'title', 'Mobitel')
    const pc = setField(base, 'pc', 'title', 'Računalo')
    const atPc = mergeDocs(pc, overTheWire(phone))
    expect(atPc.doc.title).toBe('Računalo')
    expect(atPc.otherTitle).toBe('Mobitel')
    const atPhone = mergeDocs(phone, overTheWire(atPc.doc))
    expect(atPhone.doc.title).toBe('Računalo')
    expect(atPhone.otherTitle).toBeNull()
  })

  it('follows the side that moved a question', () => {
    const pc = moveEntry(base, 'pc', 'c', -1)
    const phone = type(base, 'phone', 'd', 'Nova s mobitela')
    for (const merged of [
      mergeDocs(pc, overTheWire(phone)),
      mergeDocs(phone, overTheWire(pc)),
    ]) {
      expect(merged.doc.entries.map((e) => e.id)).toEqual(['a', 'c', 'b', 'd'])
    }
  })

  it('loses nothing to a page from before that saved over it', () => {
    const row = rowFromDoc(type(base, 'pc', 'b', 'Druga, stara stranica'))
    const old = docFromRow({
      ...row,
      items: sanitizeCollectionItems('debate', row.items),
    })
    if (old === null) throw new Error('unreadable row')
    const merged = mergeDocs(type(base, 'phone', 'd', 'Nova'), old, 'theirs')
    expect(texts(merged.doc)).toEqual([
      'Prva tvrdnja',
      'Druga, stara stranica',
      'Druga tvrdnja',
      'Treća tvrdnja',
      'Nova',
    ])
  })

  it('settles when two devices remember more deletions than a row holds', () => {
    const many = (page: string): CollectionDoc => {
      let doc = base
      for (let n = 0; n < 150; n += 1) {
        doc = type(doc, page, `${page}-${n}`, `Tvrdnja ${n}`)
        doc = cutEntry(doc, page, `${page}-${n}`)
      }
      return doc
    }
    const phone = mergeDocs(many('pa2'), overTheWire(many('pa1'))).doc
    const pc = mergeDocs(many('pa1'), overTheWire(phone)).doc
    expect(docKey(pc)).toBe(docKey(phone))
    expect(docKey(mergeDocs(phone, overTheWire(pc)).doc)).toBe(docKey(phone))
    expect(JSON.stringify(rowFromDoc(phone)).length).toBeLessThan(12_000)
  })

  it('settles when both sides claim the same change with different names', () => {
    const one = setField(base, 'pa', 'title', 'Jedno')
    const two = setField(base, 'pa', 'title', 'Drugo')
    const atTwo = mergeDocs(two, overTheWire(one)).doc
    expect(docKey(mergeDocs(one, overTheWire(atTwo)).doc)).toBe(docKey(atTwo))
  })

  it('follows a page from before that took an untouched question away', () => {
    const row = rowFromDoc(base)
    const items = sanitizeCollectionItems('debate', row.items)
    const mine = docFromRow({ ...row, items })
    const theirs = docFromRow({ ...row, items: items.slice(1) })
    if (mine === null || theirs === null) throw new Error('unreadable row')
    const followed = mergeDocs(mine, theirs, 'theirs').doc
    expect(texts(followed)).toEqual(texts(base).slice(1))
    const changed = type(mine, 'pc', 'a', 'Prva, promijenjena')
    expect(texts(mergeDocs(changed, theirs, 'theirs').doc)).toContain(
      'Prva, promijenjena',
    )
  })

  it('leaves both of its arguments as they were', () => {
    const phone = type(base, 'phone', 'b', 'Druga, s mobitela')
    const before = JSON.stringify([base, phone])
    mergeDocs(type(base, 'pc', 'b', 'Druga, s računala'), phone)
    expect(JSON.stringify([base, phone])).toBe(before)
  })
})

describe('an order that more pages changed than there is room for', () => {
  it('still counts as the later one, whoever asks', () => {
    const old = moveEntry(base, 'aa', 'c', -1)
    let doc = old
    for (let at = 0; at <= MAX_PAGES; at += 1) {
      doc = moveEntry(doc, `b${1_000 + at}`, 'c', at % 2 === 0 ? 1 : -1)
    }
    // The name of the first page that changed it has no room any more.
    expect(Object.keys(doc.edits.order)).toHaveLength(MAX_PAGES)
    expect(doc.edits.order['aa']).toBeUndefined()
    for (const merged of [mergeDocs(old, doc), mergeDocs(doc, old)]) {
      expect(merged.doc.entries.map(({ id }) => id)).toEqual(['a', 'b', 'c'])
    }
  })
})

// ── Any number of pages, in any order ────────────────────────

/** Mulberry32: the same numbers for the same seed, so a failure can be repeated. */
function dice(seed: number): (sides: number) => number {
  let state = seed
  return (sides) => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % sides
  }
}

describe('two devices that merge at the same moment', () => {
  const edits = { pa: 1, pb: 1 }
  const say = (title: string): CollectionDoc => ({
    ...base,
    title,
    edits: { ...base.edits, title: edits },
  })
  const moved = (page: string, id: string): CollectionDoc =>
    moveEntry(base, page, id, 1)
  it.each<[string, CollectionDoc, CollectionDoc]>([
    ['one change with two names', say('Petak'), say('Subota')],
    [
      'a question added on each',
      type(base, 'pa', 'x', 'Četvrta tvrdnja'),
      type(base, 'pb', 'y', 'Peta tvrdnja'),
    ],
    ['a question moved on each', moved('pa', 'a'), moved('pb', 'b')],
  ])('end with the same: %s', (_, mine, theirs) => {
    expect(docKey(mergeDocs(mine, theirs).doc)).toBe(
      docKey(mergeDocs(theirs, mine).doc),
    )
  })

  it('settle on one name and one note when both changed them', () => {
    const on = (page: string, title: string): CollectionDoc =>
      setField(setField(base, page, 'title', title), page, 'description', title)
    const phone = mergeDocs(on('pa', 'Petak u 8'), on('pb', 'Petak u 9'))
    const pc = mergeDocs(on('pb', 'Petak u 9'), on('pa', 'Petak u 8'))
    expect([phone.otherTitle, phone.otherDescription]).toEqual([
      'Petak u 9',
      'Petak u 9',
    ])
    expect(docKey(mergeDocs(phone.doc, pc.doc).doc)).toBe(
      docKey(mergeDocs(pc.doc, phone.doc).doc),
    )
  })
})

describe('a tab with the page before this one, which writes no changes down', () => {
  /** What it saves: the finished questions as it knows them, and the name. */
  function fromBefore(
    doc: CollectionDoc,
    change: { [id: string]: string | null } = {},
    title = doc.title,
  ): CollectionDoc {
    const row = rowFromDoc(doc)
    const items = sanitizeCollectionItems('debate', row.items)
      .filter(({ id }) => change[id] !== null)
      .map((item) => ({ ...item, statement: change[item.id] ?? textIn(item) }))
    const back = docFromRow(
      JSON.parse(JSON.stringify({ ...row, title, items })),
    )
    if (back === null) throw new Error('unreadable row')
    return back
  }
  const textIn = (item: object): string =>
    'statement' in item ? String(item.statement) : ''

  /** The account has it, and it is later than the one known here. */
  const later = 'theirs'
  /** Written there, and read here for the first time. */
  const start = { ...fromBefore(base), traced: true }
  /** Joined with what it has become on its way, as another device does it. */
  const again = (doc: CollectionDoc): CollectionDoc =>
    mergeDocs(overTheWire(doc), mergeDocs(doc, overTheWire(doc)).doc).doc

  it('has its text kept beside the one written here, for good', () => {
    const mine = type(start, 'pa', 'b', 'Druga, s nove')
    const theirs = fromBefore(start, { b: 'Druga, sa stare' })
    const { doc } = mergeDocs(mine, theirs, later)
    expect(texts(doc)).toEqual([
      'Prva tvrdnja',
      'Druga, sa stare',
      'Druga, s nove',
      'Treća tvrdnja',
    ])
    expect(texts(again(doc))).toEqual(texts(doc))
    expect(texts(mergeDocs(start, overTheWire(doc)).doc)).toEqual(texts(doc))
  })

  it('has its text kept when the question was taken away here', () => {
    const theirs = fromBefore(start, { b: 'Druga, sa stare' })
    const { doc } = mergeDocs(cutEntry(start, 'pa', 'b'), theirs, later)
    expect(texts(doc)).toContain('Druga, sa stare')
    expect(texts(again(doc))).toEqual(texts(doc))
  })

  it('has its text kept by a device that took away an older one', () => {
    const theirs = fromBefore(start, { b: 'Druga, sa stare' })
    const account = overTheWire(mergeDocs(start, theirs, later).doc)
    const phone = mergeDocs(cutEntry(start, 'pa', 'b'), account).doc
    expect(texts(phone)).toContain('Druga, sa stare')
  })

  it('brings nothing back and doubles nothing that it left alone', () => {
    const mine = type(cutEntry(start, 'pa', 'a'), 'pa', 'b', 'Druga, s nove')
    const renamed = setField(mine, 'pa', 'title', 'Petak navečer')
    const merged = mergeDocs(renamed, fromBefore(start), later)
    expect(texts(merged.doc)).toEqual(['Druga, s nove', 'Treća tvrdnja'])
    expect(merged.otherTitle).toBeNull()
    expect(docKey(merged.doc)).toBe(docKey(renamed))
  })

  it('changes what nobody changed here, and an older one changes nothing back', () => {
    const first = mergeDocs(
      start,
      fromBefore(start, { c: 'Treća, nova' }, 'Pet'),
      later,
    )
    expect(texts(first.doc)[2]).toBe('Treća, nova')
    expect(first.doc.title).toBe('Pet')
    const { doc } = mergeDocs(first.doc, fromBefore(start), later)
    expect(docKey(doc)).toBe(docKey(first.doc))
  })

  it('takes away what nobody changed here, and nothing else', () => {
    const mine = type(start, 'pa', 'b', 'Druga, s nove')
    const theirs = fromBefore(start, { a: null, b: null })
    expect(texts(mergeDocs(mine, theirs, later).doc)).toEqual([
      'Druga, s nove',
      'Treća tvrdnja',
    ])
  })

  it('tells every device what it took away', () => {
    const { doc } = mergeDocs(start, fromBefore(start, { a: null }), later)
    for (const merged of [mergeDocs(start, doc), mergeDocs(doc, start)]) {
      expect(texts(merged.doc)).toEqual(['Druga tvrdnja', 'Treća tvrdnja'])
    }
  })

  it('counts for a device that slept while another went on from there', () => {
    const theirs = fromBefore(start, { a: null, b: 'Druga, sa stare' }, 'Pet')
    const other = type({ ...theirs, traced: true }, 'pb', 'c', 'Treća, nova')
    const merged = mergeDocs(start, overTheWire(other), later)
    expect(texts(merged.doc)).toEqual(['Druga, sa stare', 'Treća, nova'])
    expect([merged.doc.title, merged.otherTitle]).toEqual(['Pet', null])
  })

  it('loses neither of two texts that meet without the account', () => {
    const one = { ...fromBefore(base, { b: 'Jedno' }), traced: true }
    const two = { ...fromBefore(base, { b: 'Drugo' }), traced: true }
    for (const merged of [mergeDocs(one, two), mergeDocs(two, one)]) {
      expect(texts(merged.doc)).toEqual(
        expect.arrayContaining(['Jedno', 'Drugo']),
      )
    }
  })

  it('loses neither when each got an id of its own meanwhile', () => {
    const one = { ...fromBefore(base, { b: 'Jedno' }), traced: true }
    const two = { ...fromBefore(base, { b: 'Drugo' }), traced: true }
    // Two tabs, and each has taken its own text for the second version.
    const tabs = [mergeDocs(one, two).doc, mergeDocs(two, one).doc] as const
    const { doc } = mergeDocs(mergeDocs(...tabs).doc, overTheWire(two), later)
    expect(texts(doc)).toEqual(expect.arrayContaining(['Jedno', 'Drugo']))
  })

  it('makes no third version out of two', () => {
    const mine = type(base, 'pa', 'b', 'Druga, s mobitela')
    const pair = mergeDocs(mine, type(base, 'pb', 'b', 'Druga, s računala')).doc
    const { doc } = mergeDocs(pair, fromBefore(pair), later)
    expect(texts(doc)).toEqual(texts(pair))
    expect(doc.entries.map(({ twin }) => twin)).toEqual(
      pair.entries.map(({ twin }) => twin),
    )
  })

  it('doubles no question that somebody is changing here', () => {
    const mine = type(base, 'pa', 'b', 'Dru')
    const { doc } = mergeDocs(mine, fromBefore(mine), later)
    expect(texts(doc)).toEqual(['Prva tvrdnja', 'Dru', 'Treća tvrdnja'])
  })

  it('has its name offered when both gave one', () => {
    const mine = setField(start, 'pa', 'title', 'Petak u osam')
    const merged = mergeDocs(
      mine,
      fromBefore(start, {}, 'Petak u devet'),
      later,
    )
    expect(merged.doc.title).toBe('Petak u osam')
    expect(merged.otherTitle).toBe('Petak u devet')
  })
})

describe('a question that a page has made of a text', () => {
  const texts: { [about: string]: [PlayableGameId, Typed] } = {
    'a debate without stances': ['debate', debate('Ananas ide na pizzu')],
    'a debate with one of them': [
      'debate',
      {
        kind: 'choice',
        correct: 0,
        text: { statement: ' Ananas ide na pizzu', stanceA: 'Da ' },
      },
    ],
    'a space at the end': [
      'quiz',
      { kind: 'type', correct: 0, text: { prompt: 'Grad?', answer: 'Rim ' } },
    ],
    'a comma in a number': [
      'quiz',
      {
        kind: 'estimate',
        correct: 0,
        text: { prompt: 'Visina?', estAns: '180,50' },
      },
    ],
    'answers of another kind': [
      'quiz',
      {
        kind: 'type',
        correct: 1,
        text: { prompt: 'Grad?', answer: 'Rim', opt0: 'Rim', opt1: 'Pisa' },
      },
    ],
  }
  const languages = ['hr', 'en'] as const

  /** What the page writes down after a pause. */
  function rest(doc: CollectionDoc): CollectionDoc {
    const [entry] = doc.entries as [Entry]
    const whole = withQuestion(doc.gameId, doc.locale, entry)
    if (whole === null) throw new Error('not whole')
    return whole === entry ? doc : settleIn(doc, whole)
  }

  it.each(Object.keys(texts))('is there to stay: %s', (about) => {
    const [gameId, typed] = texts[about] as [PlayableGameId, Typed]
    for (const before of languages) {
      const entry = { id: 'q', done: null, typed }
      const inForm = putEntry(newDoc(gameId, before), 'pa', entry)
      for (const locale of languages) {
        const then = setField(rest(inForm), 'pa', 'locale', locale)
        const now = rest(then)
        for (const old of [then, setField(inForm, 'pa', 'locale', locale)]) {
          for (const back of [old, overTheWire(old)]) {
            expect(docKey(mergeDocs(now, back).doc)).toBe(docKey(now))
            expect(docKey(mergeDocs(back, now).doc)).toBe(docKey(now))
          }
        }
        // And a page that reads it has nothing more to make.
        const read = overTheWire(now)
        expect(docKey(rest(read))).toBe(docKey(read))
      }
    }
  })
})

describe('a question that the form made of what was in it', () => {
  const typed = debate('Četvrta tvrdnja')
  const inForm = putEntry(base, 'pa', { id: 'd', done: null, typed })
  const made = finishTyped('debate', 'hr', 'd', typed)
  const [written] = inForm.entries.slice(-1) as [Entry]
  const done = made.ok ? made.item : null
  const settled = settleIn(inForm, { ...written, done, typed: null })

  it('is no change by anybody: taken away elsewhere, it stays away', () => {
    const gone = cutEntry(inForm, 'pb', 'd')
    expect(texts(mergeDocs(settled, gone).doc)).toEqual(texts(base))
    expect(texts(mergeDocs(gone, settled).doc)).toEqual(texts(base))
  })

  it('makes way for what somebody wrote instead', () => {
    const other = type(inForm, 'pb', 'd', 'Nešto drugo')
    for (const { doc } of [
      mergeDocs(settled, other),
      mergeDocs(other, settled),
    ]) {
      expect(texts(doc)).toEqual([...texts(base), 'Nešto drugo'])
    }
  })

  it('counts for everybody who still has the unfinished one', () => {
    for (const { doc } of [
      mergeDocs(settled, overTheWire(inForm)),
      mergeDocs(inForm, overTheWire(settled)),
    ]) {
      expect(docKey(doc)).toBe(docKey(settled))
    }
    expect(docKey(settled)).not.toBe(docKey(inForm))
  })

  it.each([
    ['a new one', base],
    ['one that was finished before', type(base, 'pa', 'd', 'Žuta tvrdnja')],
  ])('counts while the form has the text as it was typed: %s', (_, from) => {
    // The stances nobody typed are filled in, so the two don't say the same.
    const old = from.entries.find(({ id }) => id === 'd')?.done ?? null
    const open = putEntry(from, 'pa', { id: 'd', done: old, typed })
    const entry = open.entries.find(({ id }) => id === 'd') as Entry
    const rested = settleIn(open, { ...entry, done })
    const there = overTheWire(open)
    expect(docKey(mergeDocs(rested, there).doc)).toBe(docKey(rested))
    expect(docKey(mergeDocs(there, rested).doc)).toBe(docKey(rested))
  })

  it('is one second version, wherever it was made', () => {
    const other = type(type(base, 'pb', 'd', 'Nešto'), 'pb', 'd', 'Drugo')
    const here = mergeDocs(inForm, other).doc
    const there = mergeDocs(settled, other).doc
    expect(texts(mergeDocs(here, overTheWire(there)).doc).sort()).toEqual(
      [...texts(base), 'Drugo', 'Četvrta tvrdnja'].sort(),
    )
  })
})

describe('the question somebody was writing last', () => {
  const half = type(base, 'pa', 'x', 'Ljet')

  it('is known on every device while it is unfinished', () => {
    const other = type(half, 'pa', 'a', 'Prv')
    expect(half.place).toBe('x')
    expect(overTheWire(other).place).toBe('a')
    expect(type(other, 'pa', 'b', 'Nova druga tvrdnja').place).toBe('a')
    expect(mergeDocs(base, overTheWire(other)).doc.place).toBe('a')
    expect(mergeDocs(other, overTheWire(half)).doc.place).toBe('a')
  })

  it('is my own version when both wrote it', () => {
    const { doc, moved } = mergeDocs(
      type(half, 'pa', 'x', 'Ljeto'),
      overTheWire(type(half, 'pb', 'x', 'Ljeta')),
    )
    expect(moved.x).toBeDefined()
    expect(doc.place).toBe(moved.x)
  })
})

describe('three tabs that merge with whoever they hear first', () => {
  it('end with the same collection, and every text', () => {
    for (let seed = 1; seed <= 400; seed += 1) {
      const roll = dice(seed)
      const pages = ['pa', 'pb', 'pc']
      const docs: CollectionDoc[] = pages.map(() => base)
      const typed: string[] = []
      for (let step = 0; step < 12; step += 1) {
        const at = roll(3)
        const page = pages[at] as string
        const doc = docs[at] as CollectionDoc
        const id = doc.entries[roll(doc.entries.length)]?.id ?? 'a'
        const dot = roll(8)
        const text = `Tvrdnja broj ${step}`
        if (dot < 2) {
          docs[at] = type(doc, page, `${page}-${step}`, text)
          typed.push(text)
        } else if (dot < 3) docs[at] = type(doc, page, id, text)
        else if (dot < 4) docs[at] = moveEntry(doc, page, id, 1)
        else if (dot < 5) docs[at] = setField(doc, page, 'title', text)
        else if (dot < 6) docs[at] = setField(doc, page, 'description', text)
        else docs[at] = mergeDocs(doc, docs[roll(3)] as CollectionDoc).doc
      }
      // What each has now goes to every other one, in any order.
      for (let round = 0; round < 3; round += 1) {
        const sent = [...docs]
        for (const at of [0, 1, 2]) {
          for (const from of roll(2) === 0 ? [1, 2] : [2, 1]) {
            const theirs = sent[(at + from) % 3] as CollectionDoc
            docs[at] = mergeDocs(docs[at] as CollectionDoc, theirs).doc
          }
        }
      }
      const [first] = docs as [CollectionDoc]
      for (const doc of docs) {
        expect(docKey(doc), `seed ${seed}`).toBe(docKey(first))
      }
      const all = texts(first).join(' ')
      const replaced = typed.filter((text) => !all.includes(text))
      expect(replaced.length, `seed ${seed}`).toBeLessThanOrEqual(3)
    }
  })
})

describe('three pages writing, deleting and syncing at random', () => {
  it('end with exactly the texts nobody replaced or took away', () => {
    for (let seed = 1; seed <= 400; seed += 1) {
      const roll = dice(seed)
      const pages = ['pa', 'pb', 'pc']
      const docs: CollectionDoc[] = pages.map(() => base)
      let account = overTheWire(base)
      // A text stays until somebody who saw it replaced it or took it away.
      const alive = new Set(texts(base))
      let count = 0
      const bins: Entry[][] = pages.map(() => [])
      // Brought back here while it is being replaced there: the one text that
      // may stay although somebody replaced it.
      const restored = new Set<string>()

      const sync = (at: number): void => {
        const mine = docs[at] as CollectionDoc
        const merged = mergeDocs(mine, account).doc
        docs[at] = merged
        account = overTheWire(merged)
      }

      for (let step = 0; step < 40; step += 1) {
        const at = roll(pages.length)
        const page = pages[at] as string
        const doc = docs[at] as CollectionDoc
        const entry = doc.entries[roll(Math.max(1, doc.entries.length))]
        count += 1
        const text = `Tvrdnja broj ${count}`
        const dot = roll(10)
        if (dot < 3 || entry === undefined) {
          docs[at] = type(doc, page, `${page}-${count}`, text)
          alive.add(text)
        } else if (dot < 6) {
          alive.delete(textOf(entry))
          docs[at] = type(doc, page, entry.id, text)
          alive.add(text)
        } else if (dot < 7) {
          alive.delete(textOf(entry))
          docs[at] = cutEntry(doc, page, entry.id)
          bins[at]?.push(entry)
        } else if (dot < 8) {
          docs[at] = moveEntry(doc, page, entry.id, roll(2) === 0 ? -1 : 1)
          const back = roll(2) === 0 ? bins[at]?.pop() : undefined
          const moved = docs[at] as CollectionDoc
          if (back !== undefined && !texts(moved).includes(textOf(back))) {
            docs[at] = restoreEntry(moved, page, back, null)
            alive.add(textOf(back))
            restored.add(textOf(back))
          }
        } else {
          sync(at)
        }
      }
      for (let round = 0; round < 2; round += 1) {
        for (let at = 0; at < pages.length; at += 1) sync(at)
      }
      const final = texts(account)
      const lost = [...alive].filter((text) => !final.includes(text))
      const revived = final.filter((t) => !alive.has(t) && !restored.has(t))
      expect({ lost, revived }, `seed ${seed}`).toEqual({
        lost: [],
        revived: [],
      })
      const twice = final.filter((t, i) => final.indexOf(t) !== i)
      expect(
        twice.filter((t) => !restored.has(t)),
        `seed ${seed}`,
      ).toEqual([])
      for (const doc of docs) {
        expect(docKey(doc), `seed ${seed}`).toBe(docKey(account))
      }
    }
  })
})
