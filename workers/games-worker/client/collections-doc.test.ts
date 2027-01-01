// ============================================================
// Collection documents — the row, and who changed what how often
// ============================================================

import { beforeAll, describe, expect, it } from 'vitest'
import { sanitizeCollectionItems } from '../src/collections-codec'
import type { CollectionDoc } from './collections-doc'
import { askedBack, compareEdits, cutEntry, docFromRow, docKey, joinEdits, moveEntry, newPageName, restoreEntry, rowFromDoc, setField, } from './collections-doc'
import { base, overTheWire, textOf, texts, type, useWindow, } from './collections-doc.fixture'
import type { Entry } from './collections-entries'
import { mergeDocs } from './collections-merge'

useWindow()

describe('compareEdits', () => {
  it('tells older, newer, the same and apart', () => {
    expect(compareEdits({}, {})).toBe('same')
    expect(compareEdits({ a: 2, b: 1 }, { b: 1, a: 2 })).toBe('same')
    expect(compareEdits({ a: 2 }, { a: 1 })).toBe('newer')
    expect(compareEdits({ a: 2 }, { a: 2, b: 1 })).toBe('older')
    expect(compareEdits({ a: 2 }, { b: 1 })).toBe('apart')
    expect(joinEdits({ a: 2, c: 1 }, { a: 1, b: 4 })).toEqual({
      a: 2,
      b: 4,
      c: 1,
    })
  })
})

describe('the stored row', () => {
  it('reads back as the document it was written from', () => {
    const half = type(base, 'p1', 'd', 'Ljet')
    expect(overTheWire(half)).toEqual(half)
    expect(docKey(overTheWire(half))).toBe(docKey(half))
  })

  it('holds for the game only the finished entries', () => {
    const row = rowFromDoc(type(base, 'p1', 'd', 'Ljet'))
    expect(
      sanitizeCollectionItems('debate', row.items).map((i) => i.id),
    ).toEqual(['a', 'b', 'c'])
  })

  it('reads a row from before, without the note on who changed what', () => {
    const row = rowFromDoc(base)
    const old = docFromRow({
      ...row,
      items: sanitizeCollectionItems('debate', row.items),
    })
    expect(old && texts(old)).toEqual(texts(base))
    expect(old?.traced).toBe(false)
  })

  it.each([
    ['half an emoji', 'Ljeto \ud83d'],
    ['a control character', 'Lje\u0000to\u0007'],
    ['a text far too long', 'Ljeto '.repeat(900)],
    ['spaces and lines', '  Lje\n\n to\t'],
    ['markup', '<b onclick="x()">Ljeto</b> & "ti"'],
    ['whole emojis', 'Ljeto \ud83d\ude00\u200d'],
  ])('reads back the same with %s in it', (_what, text) => {
    let doc = type(base, 'pa', 'x', text)
    for (const field of ['title', 'description'] as const) {
      doc = setField(doc, 'pa', field, text)
    }
    doc = type(doc, 'pa', 'a', text)
    const back = overTheWire(doc)
    expect(docKey(back)).toBe(docKey(doc))
    expect(back.entries.map(textOf)).toEqual(doc.entries.map(textOf))
    // As SQLite gives a text column back: UTF-8, nothing else.
    expect(new TextDecoder().decode(new TextEncoder().encode(back.title))).toBe(
      back.title,
    )
  })

  it('takes a cleared new question for none, and keeps a cleared old one', () => {
    const typing = type(base, 'pa', 'x', 'Ljet')
    const cleared = type(typing, 'pa', 'x', ' ')
    expect(cleared.entries.map((e) => e.id)).toEqual(['a', 'b', 'c'])
    // Also on the device that had it half typed already.
    expect(texts(mergeDocs(typing, overTheWire(cleared)).doc)).toEqual(
      texts(base),
    )
    const emptied = type(base, 'pa', 'a', '')
    const back = overTheWire(emptied)
    expect(back.entries[0]?.typed?.text).toEqual({})
    expect(back.entries[0]?.done).toEqual(base.entries[0]?.done)
    expect(docKey(back)).toBe(docKey(emptied))
  })

  it('never has an empty name, and the field stays empty for who cleared it', () => {
    const cleared = setField(base, 'p1', 'title', '')
    expect(rowFromDoc(cleared).title).toBe('Moja debata')
    expect(mergeDocs(cleared, overTheWire(cleared)).doc.title).toBe('')
  })

  it.each([
    null,
    {},
    { gameId: 'karaoke', items: [] },
    { gameId: 'quiz', items: 'x' },
  ])('makes nothing out of %j', (raw) => {
    expect(docFromRow(raw)).toBeNull()
  })

  it('takes two entries with one id apart', () => {
    const twice = docFromRow({
      gameId: 'debate',
      title: 'Dvojnici',
      items: [
        { id: 'a', statement: 'Prva tvrdnja' },
        { id: 'a', statement: 'Druga tvrdnja' },
      ],
    })
    expect(twice && texts(twice)).toEqual(['Prva tvrdnja', 'Druga tvrdnja'])
    expect(new Set(twice?.entries.map((e) => e.id)).size).toBe(2)
  })
})

describe('ids that JavaScript has a meaning for', () => {
  const ODD = [
    'constructor',
    '__proto__',
    'toString',
    'valueOf',
    'hasOwnProperty',
    '__defineGetter__',
    'isPrototypeOf',
  ]

  it('are ids like any other, wherever they come from', () => {
    const items = ODD.map((id) => ({
      id,
      statement: `Tvrdnja ${id}`,
      stanceA: 'za',
      stanceB: 'protiv',
    }))
    const text = JSON.stringify({ gameId: 'debate', locale: 'hr', items })
    const doc = docFromRow(JSON.parse(text))
    if (doc === null) throw new Error('unreadable row')
    expect(doc.entries).toHaveLength(ODD.length)
    const file = { ...doc, traced: true }

    const phone = type(file, 'pa', 'd-1', 'S mobitela')
    const pc = type(file, 'pb', 'd-2', 'S računala')
    const both = mergeDocs(phone, pc).doc
    expect(texts(both).sort()).toEqual(
      [...ODD.map((id) => `Tvrdnja ${id}`), 'S mobitela', 'S računala'].sort(),
    )
    const [first] = both.entries
    const less = cutEntry(both, 'pa', first?.id ?? '')
    const again = mergeDocs(overTheWire(less), both).doc
    expect(again.entries).toHaveLength(ODD.length + 1)
    expect(docKey(overTheWire(again))).toBe(docKey(again))
  })

  it('are no names of a page either', () => {
    const edits = JSON.parse('{"constructor": 1, "pa": 2}') as unknown
    const draft = { text: { statement: 'Ljeto' } }
    const items = [{ id: 'a', draft, edits }, { id: '~sync' }]
    const doc = docFromRow({ gameId: 'debate', locale: 'hr', items })
    expect(doc?.entries[0]?.edits).toEqual({ pa: 2 })
  })
})

describe('a collection many pages have written in', () => {
  const OPENED = Date.UTC(2027, 0, 1)
  let page = ''
  beforeAll(() => {
    page = newPageName(OPENED)
  })

  /** Every part of it changed by `count` pages, all opened after `page`. */
  function writtenSince(count: number): CollectionDoc {
    let doc = base
    for (let i = 1; i <= count; i += 1) {
      const later = newPageName(OPENED + i * 3_600_000)
      doc = setField(doc, later, 'title', `Petak ${i}`)
      doc = type(doc, later, 'a', `Prva tvrdnja ${i}`)
      doc = moveEntry(doc, later, 'c', i % 2 === 0 ? 1 : -1)
      doc = askedBack(doc, later)
    }
    return doc
  }

  const changes: [string, (doc: CollectionDoc) => CollectionDoc][] = [
    // Of two texts for one change, the later one in the alphabet stays.
    ['a name', (doc) => setField(doc, page, 'title', 'A')],
    ['another name', (doc) => setField(doc, page, 'title', 'Ž')],
    ['a question', (doc) => type(doc, page, 'a', 'Sasvim druga tvrdnja')],
    ['a move up', (doc) => moveEntry(doc, page, 'b', -1)],
    ['a move down', (doc) => moveEntry(doc, page, 'a', 1)],
    ['a question started', (doc) => type(doc, page, 'd', 'Krat')],
    ['a wish to have it back', (doc) => askedBack(doc, page)],
    [
      'a question brought back',
      (doc) => {
        const entry = doc.entries.find(({ id }) => id === 'a') as Entry
        const gone = cutEntry(doc, newPageName(OPENED + 9e9), entry.id)
        return restoreEntry(gone, page, entry, null)
      },
    ],
  ]
  it.each(changes)('sees %s by one opened before all of them', (_n, by) => {
    const before = writtenSince(251)
    const { doc } = mergeDocs(before, overTheWire(by(before)))
    expect(docKey(doc)).not.toBe(docKey(before))
  })

  it('loses no text of one opened before all of them', () => {
    const before = writtenSince(251)
    const renamed = setField(before, page, 'title', 'A')
    const after = overTheWire(type(renamed, page, 'a', 'Sasvim druga tvrdnja'))
    const { doc, otherTitle } = mergeDocs(before, after)
    expect(texts(doc)).toContain('Sasvim druga tvrdnja')
    expect([doc.title, otherTitle]).toContain('A')
  })

  it('counts on under the same name', () => {
    const before = writtenSince(250)
    const once = askedBack(before, page)
    const twice = askedBack(once, page)
    expect(compareEdits(twice.edits.back, once.edits.back)).toBe('newer')
    expect(Object.keys(twice.edits.back)).toEqual(Object.keys(once.edits.back))
  })

  it('follows the last one to where it moved things, and went on', () => {
    const before = writtenSince(250)
    const phone = newPageName(OPENED + 300 * 3_600_000)
    const moved = moveEntry(before, phone, 'a', 1)
    const after = type(moved, phone, 'd', 'Krat')
    for (const [mine, theirs] of [
      [before, after],
      [after, before],
    ] as const) {
      const { doc } = mergeDocs(mine, overTheWire(theirs))
      expect(doc.place).toBe('d')
      expect(docKey(doc)).toBe(docKey(after))
    }
  })
})
