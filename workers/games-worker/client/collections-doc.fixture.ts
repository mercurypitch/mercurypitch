// ============================================================
// Collection documents for tests — a small one, and what somebody does to it
// ============================================================

import { afterAll, beforeAll, vi } from 'vitest'
import type { CollectionDoc } from './collections-doc'
import { docFromRow, newDoc, putEntry, rowFromDoc, setField, } from './collections-doc'
import type { Entry, Typed } from './collections-entries'
import { finishTyped } from './collections-entries'

/** The page reads its random numbers from `window`. */
export function useWindow(): void {
  beforeAll(() => vi.stubGlobal('window', globalThis))
  afterAll(() => vi.unstubAllGlobals())
}

export const debate = (statement: string): Typed => ({
  kind: 'choice',
  correct: 0,
  text: { statement },
})

/** Types `statement` into entry `id`, as the page does at every key. */
export function type(
  doc: CollectionDoc,
  page: string,
  id: string,
  statement: string,
): CollectionDoc {
  const before = doc.entries.find((e) => e.id === id)
  const typed = debate(statement)
  const made = finishTyped(doc.gameId, doc.locale, id, typed)
  return putEntry(doc, page, {
    id,
    done: made.ok ? made.item : (before?.done ?? null),
    typed: made.ok ? null : typed,
  })
}

/** The way a collection takes to the account and back. */
export function overTheWire(doc: CollectionDoc): CollectionDoc {
  const back = docFromRow(JSON.parse(JSON.stringify(rowFromDoc(doc))))
  if (back === null) throw new Error('unreadable row')
  return back
}

export const textOf = (e: Entry): string =>
  e.typed?.text.statement ??
  (e.done !== null && 'statement' in e.done ? e.done.statement : '')
export const texts = (doc: CollectionDoc): string[] => doc.entries.map(textOf)

export const base = (() => {
  let doc = newDoc('debate', 'hr')
  doc = setField(doc, 'p0', 'title', 'Petak')
  for (const [id, text] of [
    ['a', 'Prva tvrdnja'],
    ['b', 'Druga tvrdnja'],
    ['c', 'Treća tvrdnja'],
  ] as const) {
    doc = type(doc, 'p0', id, text)
  }
  return doc
})()
