// ============================================================
// Collection entries — half-typed text survives, finished questions are checked
// ============================================================

import { describe, expect, it } from 'vitest'
import { sanitizeCollectionItems } from '../src/collections-codec'
import type { Typed } from './collections-entries'
import { entryToItem, finishTyped, isBlank, itemToEntry, readNumber, settleEntry, typedFrom, } from './collections-entries'

const typed = (text: Typed['text'], rest: Partial<Typed> = {}): Typed => ({
  kind: 'choice',
  correct: 0,
  text,
  ...rest,
})

const island = typed(
  {
    prompt: 'Koji je najveći grad na otoku Izmišljeniku?',
    opt0: 'Gornja Vala',
    opt1: 'Donja Vala',
    opt2: 'Sidrište',
  },
  { correct: 2 },
)

describe('finishTyped', () => {
  it('makes a question out of what was typed, without the spaces around it', () => {
    const made = finishTyped('quiz', 'hr', 'q1', {
      ...island,
      text: { ...island.text, prompt: `  ${island.text.prompt}  ` },
    })
    expect(made).toEqual({
      ok: true,
      item: {
        id: 'q1',
        kind: 'choice',
        prompt: 'Koji je najveći grad na otoku Izmišljeniku?',
        hint: '',
        explanation: '',
        options: ['Gornja Vala', 'Donja Vala', 'Sidrište'],
        correctIndex: 2,
      },
    })
  })

  it('closes the gap of an empty option and keeps the right one marked', () => {
    const made = finishTyped(
      'quiz',
      'hr',
      'q1',
      typed(
        { prompt: 'Koliko je sati?', opt0: 'Podne', opt3: 'Ponoć' },
        { correct: 3 },
      ),
    )
    expect(made.ok && made.item).toMatchObject({
      options: ['Podne', 'Ponoć'],
      correctIndex: 1,
    })
  })

  it.each([
    ['a question under four letters', typed({ prompt: 'Ko?' }), 'prompt'],
    ['one option', typed({ prompt: 'Koliko je sati?', opt0: 'Podne' }), 'opt1'],
    [
      'an empty option marked as right',
      typed(
        { prompt: 'Koliko je sati?', opt0: 'Podne', opt1: 'Ponoć' },
        { correct: 2 },
      ),
      'opt2',
    ],
    [
      'two statements where three are needed',
      typed(
        { prompt: 'Što je istina?', opt0: 'Prva', opt1: 'Druga' },
        { kind: 'two_lies' },
      ),
      'opt2',
    ],
    [
      'no answer to type',
      typed({ prompt: 'Glavni grad?' }, { kind: 'type' }),
      'answer',
    ],
    [
      'a number that is none',
      typed({ prompt: 'Koliko stuba?', estAns: 'sto' }, { kind: 'estimate' }),
      'estAns',
    ],
    [
      'a range without the answer in it',
      typed(
        { prompt: 'Koliko stuba?', estAns: '50', estMin: '100' },
        { kind: 'estimate' },
      ),
      'estMin',
    ],
  ])('names the field that is missing: %s', (_what, text, field) => {
    const made = finishTyped('quiz', 'hr', 'q1', text as Typed)
    expect(made.ok).toBe(false)
    expect(!made.ok && made.input).toBe(field)
  })

  it('never calls something finished that the game would drop or change', () => {
    const kinds = ['choice', 'type', 'two_lies', 'estimate'] as const
    const texts: Typed['text'][] = [
      island.text,
      { ...island.text, opt2: '' },
      { prompt: 'Koliko stuba?', estAns: '-12', answer: 'Zagreb, Grad Zagreb' },
      { prompt: 'Koliko stuba?', estAns: '12,5', estMax: '1.000,5' },
      { prompt: '    ', opt0: 'a', opt1: 'b', opt2: 'c' },
    ]
    for (const kind of kinds) {
      for (const text of texts) {
        for (const correct of [0, 1, 2, 3]) {
          const made = finishTyped('quiz', 'hr', 'q1', { kind, correct, text })
          if (!made.ok) continue
          expect(sanitizeCollectionItems('quiz', [made.item])).toEqual([
            made.item,
          ])
        }
      }
    }
  })

  it('fills in the two stances in the language of the collection', () => {
    const text = typed({ statement: 'Ljeto je precijenjeno.' })
    expect(finishTyped('debate', 'hr', 'd1', text)).toMatchObject({
      item: { stanceA: 'ZA', stanceB: 'PROTIV' },
    })
    expect(finishTyped('debate', 'en', 'd1', text)).toMatchObject({
      item: { stanceA: 'FOR', stanceB: 'AGAINST' },
    })
  })

  it('refuses a fourth hint instead of dropping it', () => {
    const made = finishTyped(
      'debate',
      'hr',
      'd1',
      typed({ statement: 'Ljeto je precijenjeno.', hintsB: 'a\nb\n\nc\nd' }),
    )
    expect(!made.ok && made.input).toBe('hintsB')
  })
})

describe('readNumber', () => {
  it.each([
    ['1991', 1991],
    ['12,5', 12.5],
    ['12.5', 12.5],
    ['1.234,5', 1234.5],
    ['1,234.5', 1234.5],
    ['1.234.567', 1234567],
    [' -3 ', -3],
  ])('reads %s', (raw, value) => {
    expect(readNumber(raw)).toBe(value)
  })

  it.each(['', '-', 'sto', '12a', '1e9', 'Infinity', '0x10'])(
    'takes %s for no number',
    (raw) => {
      expect(readNumber(raw)).toBeNaN()
    },
  )
})

describe('an entry in the stored row', () => {
  const back = (entry: Parameters<typeof entryToItem>[0]) => {
    const raw: unknown = JSON.parse(JSON.stringify(entryToItem(entry)))
    const read = itemToEntry('quiz', raw, 'x')
    // Who changed it travels beside the entry (collections-doc.ts).
    return read === null ? null : { ...read, edits: entry.edits }
  }

  it('gives back half-typed text letter for letter', () => {
    const entry = {
      id: 'q-half',
      done: null,
      typed: typed(
        { prompt: ' Koji je  ', opt2: 'Č', hint: '\n', estAns: '12,' },
        { kind: 'two_lies', correct: 1 },
      ),
      edits: { pa: 3 },
    }
    expect(back(entry)).toEqual(entry)
  })

  it('is invisible to the game while it is no question', () => {
    const half = entryToItem({
      id: 'q-half',
      done: null,
      typed: island,
      edits: { pa: 3 },
    })
    expect(sanitizeCollectionItems('quiz', [half])).toEqual([])
  })

  it('shows the game the last finished version while it is being changed', () => {
    const made = finishTyped('quiz', 'hr', 'q1', island)
    if (!made.ok) throw new Error('not finished')
    const changing = {
      id: 'q1',
      done: made.item,
      typed: typed({ prompt: 'Ko' }),
      edits: { pa: 9 },
    }
    expect(sanitizeCollectionItems('quiz', [entryToItem(changing)])).toEqual([
      made.item,
    ])
    expect(back(changing)).toEqual(changing)
  })

  it('carries no second text once both are the same', () => {
    const made = finishTyped('quiz', 'hr', 'q1', island)
    if (!made.ok) throw new Error('not finished')
    const entry = { id: 'q1', done: made.item, typed: island, edits: {} }
    expect(entryToItem(entry)).toEqual(made.item)
  })

  it('keeps the text of an entry the game would drop', () => {
    const entry = itemToEntry(
      'quiz',
      { id: 'q9', kind: 'choice', prompt: 'Ko?', options: ['Jedna'] },
      'x',
    )
    expect(entry).toMatchObject({
      id: 'q9',
      done: null,
      typed: { text: { prompt: 'Ko?', opt0: 'Jedna' } },
    })
  })

  it.each([null, 7, 'x', [], {}, { id: 'q1' }, { draft: { text: 5 } }])(
    'makes nothing out of %j',
    (raw) => {
      expect(itemToEntry('quiz', raw, 'x')).toBeNull()
    },
  )

  it('takes no foreign fields and no endless text from a stored draft', () => {
    const entry = itemToEntry(
      'quiz',
      {
        id: 'q1',
        draft: {
          kind: 'nonsense',
          correct: 99,
          text: { prompt: 'a'.repeat(9_000), evil: 'x', opt0: 5 },
        },
      },
      'x',
    )
    expect(entry?.typed?.kind).toBe('choice')
    expect(entry?.typed?.correct).toBe(0)
    expect(Object.keys(entry?.typed?.text ?? {})).toEqual(['prompt'])
    expect(entry?.typed?.text.prompt?.length).toBeLessThanOrEqual(2_000)
  })
})

describe('leaving the form', () => {
  it('turns a finished text into the question and forgets the raw text', () => {
    const left = settleEntry('quiz', 'hr', {
      id: 'q1',
      done: null,
      typed: island,
      edits: { pa: 1 },
    })
    expect(left?.typed).toBeNull()
    expect(left?.done).toMatchObject({ correctIndex: 2 })
  })

  it('keeps an unfinished text as it is', () => {
    const half = {
      id: 'q1',
      done: null,
      typed: typed({ prompt: 'Koji je' }),
      edits: { pa: 1 },
    }
    expect(settleEntry('quiz', 'hr', half)).toEqual(half)
  })

  it('leaves nothing behind when nothing was typed', () => {
    const empty = {
      id: 'q1',
      done: null,
      typed: typed({ prompt: '  \n' }, { kind: 'type', correct: 1 }),
      edits: { pa: 1 },
    }
    expect(isBlank(empty.typed)).toBe(true)
    expect(settleEntry('quiz', 'hr', empty)).toBeNull()
  })
})

describe('typedFrom', () => {
  it('fills the form with a finished question, and finishing gives it back', () => {
    const items = sanitizeCollectionItems('quiz', [
      {
        id: 'a',
        kind: 'choice',
        prompt: 'Koliko je sati?',
        options: ['Podne', 'Ponoć'],
        correctIndex: 1,
        hint: 'Sunce',
        explanation: 'Ura',
      },
      { id: 'b', kind: 'type', prompt: 'Glavni grad?', answerText: 'Zagreb' },
      {
        id: 'c',
        kind: 'two_lies',
        prompt: 'Što je istina?',
        options: ['1', '2', '3'],
        correctIndex: 2,
      },
      { id: 'd', kind: 'estimate', prompt: 'Koliko stuba?', answer: -12.5 },
    ])
    expect(items).toHaveLength(4)
    for (const item of items) {
      expect(finishTyped('quiz', 'hr', item.id, typedFrom(item))).toEqual({
        ok: true,
        item,
      })
    }
    const [debate] = sanitizeCollectionItems('debate', [
      {
        id: 'e',
        statement: 'Ljeto je precijenjeno.',
        stanceA: 'Da',
        stanceB: 'Ne',
        hintsA: ['Vrućina', 'Gužva'],
      },
    ])
    if (debate === undefined) throw new Error('no debate')
    expect(finishTyped('debate', 'hr', 'e', typedFrom(debate))).toEqual({
      ok: true,
      item: debate,
    })
  })
})
