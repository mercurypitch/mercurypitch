// ============================================================
// Collection documents — one collection on several devices, merged by question
// ============================================================
//
// A phone and a computer may have the same collection open, without a network,
// and either can be closed before it hears that its last text arrived. So no
// device can know from the text alone whether the other one went on from it or
// wrote at the same time. Every question therefore carries who changed it how
// often (`Edits`, a version vector), a question taken away leaves that behind
// as well (`cut`), and the name, the notes, the language and the order have
// theirs in one extra entry of the row, `~sync`. The pack sanitizer drops that
// entry and overlooks the rest, so the row stays what every other reader knows.

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { randomHex } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { isGamesLocale } from '../src/i18n'
import type { Edits, Entry } from './collections-entries'
import { cleanText, cleanTyped, entryToItem, isBlank, itemToEntry, readId, } from './collections-entries'
import { defaultTitle } from './collections-shelf'
import { isRecord, stableText, textHash } from './collections-values'

const SYNC_ID = '~sync'
/** Deletions a row remembers. A device away for longer can bring one back. */
const MAX_CUTS = 100
/** Pages that changed one thing: as many as anybody will open. */
export const MAX_PAGES = 200
/** Names are keys of plain objects, and every object has a `constructor`. */
const PAGE_NAME = /^(?!constructor$)[a-z][a-z0-9]{1,15}$/
const NAMES_SINCE = Date.UTC(2026, 0, 1)
/** The part of a page's name that says when it was opened. */
const TIME_PART = 7
/** What the name of a text starts with that no page put its own to. */
const MARK = 'o'

export type DocField = 'title' | 'description' | 'locale'

export interface CollectionDoc {
  gameId: PlayableGameId
  title: string
  description: string
  locale: GamesLocale
  entries: Entry[]
  /** The question last left unfinished, where the next device goes on. */
  place: string
  /** `back` counts how often somebody wanted the whole collection back. */
  edits: { [part in DocField | 'order' | 'place' | 'back']: Edits }
  /** What was taken away: of each entry every change up to these. */
  cut: { [id: string]: Edits }
  /** False for a row saved by a page that didn't write down who changed what. */
  traced: boolean
}

export interface CollectionRow {
  gameId: PlayableGameId
  title: string
  description: string
  locale: GamesLocale
  items: Record<string, unknown>[]
}

// ── Who changed something how often ──────────────────────────

/** A name for one opened page. Later pages sort behind earlier ones. */
export function newPageName(now: number): string {
  const seconds = Math.max(0, Math.floor((now - NAMES_SINCE) / 1000))
  const time = `000000${seconds.toString(36)}`.slice(-6)
  return `p${time}${randomHex(4)}`
}

export function compareEdits(
  a: Edits,
  b: Edits,
): 'same' | 'newer' | 'older' | 'apart' {
  const ahead = Object.keys(a).some((page) => (a[page] ?? 0) > (b[page] ?? 0))
  const behind = Object.keys(b).some((page) => (b[page] ?? 0) > (a[page] ?? 0))
  if (ahead && behind) return 'apart'
  if (ahead) return 'newer'
  return behind ? 'older' : 'same'
}

export function joinEdits(a: Edits, b: Edits): Edits {
  const both: Edits = { ...a }
  Object.keys(b).forEach((page) => {
    both[page] = Math.max(both[page] ?? 0, b[page] ?? 0)
  })
  return newest(both, MAX_PAGES, (page) => page)
}

/** What nobody else has in their name, whenever they opened the page. */
function ownPart(page: string): string {
  const own = page.slice(TIME_PART)
  return own === '' ? page : own
}

/**
 * The name under which this page changes something. Behind as many later names
 * as are kept its own would go at once, and the change with it: there it takes
 * one that comes after them all.
 */
function nameIn(edits: Edits, page: string): string {
  const names = Object.keys(edits).sort()
  const mine = names.filter((name) => ownPart(name) === ownPart(page))
  const own = mine[mine.length - 1] ?? page
  const last = names[names.length - 1] ?? ''
  if (names.filter((name) => name > own).length < MAX_PAGES) return own
  const after = parseInt(last.slice(0, TIME_PART), 36) + 1
  return after.toString(36) + ownPart(page)
}

function oneMore(edits: Edits, page: string): Edits {
  const name = nameIn(edits, page)
  const more = { ...edits, [name]: (edits[name] ?? 0) + 1 }
  return newest(more, MAX_PAGES, (key) => key)
}

/** The last `max` by `rank`. Every device has to drop the same ones. */
function newest<T>(
  map: { [key: string]: T },
  max: number,
  rank: (key: string) => string,
): typeof map {
  const keys = Object.keys(map)
  if (keys.length <= max) return map
  const ranked = keys.map((key) => ({ key, by: `${rank(key)} ${key}` }))
  ranked.sort((a, b) => (a.by < b.by ? -1 : 1))
  const rest: typeof map = {}
  for (const { key } of ranked.slice(-max)) rest[key] = map[key] as T
  return rest
}

/** Whether no page changed this that writes its changes down. */
export const isUntouched = (edits: Edits): boolean =>
  Object.keys(edits).every((name) => name.charAt(0) === MARK)

export function newestCuts(cut: CollectionDoc['cut']): CollectionDoc['cut'] {
  const lastPage = (id: string): string =>
    Object.keys(cut[id] ?? {})
      .sort()
      .slice(-1)[0] ?? ''
  return newest(cut, MAX_CUTS, lastPage)
}

function readEdits(raw: unknown): Edits {
  const edits: Edits = {}
  if (!isRecord(raw)) return edits
  for (const page of Object.keys(raw).slice(0, MAX_PAGES)) {
    const count = raw[page]
    if (
      PAGE_NAME.test(page) &&
      typeof count === 'number' &&
      count >= 1 &&
      count <= 1e9 &&
      Math.floor(count) === count
    ) {
      edits[page] = count
    }
  }
  return edits
}

// ── The stored row ───────────────────────────────────────────

export function newDoc(
  gameId: PlayableGameId,
  locale: GamesLocale,
): CollectionDoc {
  return {
    gameId,
    title: defaultTitle(gameId, locale),
    description: '',
    locale,
    entries: [],
    place: '',
    edits: {
      title: {},
      description: {},
      locale: {},
      order: {},
      place: {},
      back: {},
    },
    cut: {},
    traced: true,
  }
}

export function storedTitle(doc: CollectionDoc): string {
  const title = doc.title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title).trim()
  return title === '' ? defaultTitle(doc.gameId, doc.locale) : title
}

export function storedDescription(doc: CollectionDoc): string {
  return doc.description
    .trim()
    .slice(0, PARTY_PACK_TEXT_LIMITS.description)
    .trim()
}

export function rowFromDoc(doc: CollectionDoc): CollectionRow {
  const items = doc.entries.map((entry) => {
    const item = entryToItem(entry)
    if (Object.keys(entry.edits).length > 0) item.edits = { ...entry.edits }
    return item
  })
  const { edits, cut, place } = doc
  items.push({ id: SYNC_ID, edits, cut, place })
  return {
    gameId: doc.gameId,
    title: storedTitle(doc),
    description: storedDescription(doc),
    locale: doc.locale,
    items,
  }
}

function readCut(raw: unknown): CollectionDoc['cut'] {
  const cut: CollectionDoc['cut'] = {}
  if (!isRecord(raw)) return cut
  for (const id of Object.keys(raw).slice(0, MAX_CUTS)) {
    cut[readId(id)] = readEdits(raw[id])
  }
  return cut
}

/** A collection out of a stored row, or null when the row isn't one. */
export function docFromRow(raw: unknown): CollectionDoc | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null
  const gameId = raw.gameId
  if (gameId !== 'quiz' && gameId !== 'debate') return null
  const locale: GamesLocale = isGamesLocale(raw.locale) ? raw.locale : 'hr'
  const text = (value: unknown, max: number): string =>
    typeof value === 'string' ? cleanText(value, max) : ''
  const doc: CollectionDoc = {
    ...newDoc(gameId, locale),
    title: text(raw.title, PARTY_PACK_TEXT_LIMITS.title),
    description: text(raw.description, PARTY_PACK_TEXT_LIMITS.description),
    traced: false,
  }
  const taken: { [id: string]: true } = {}
  const items: unknown[] = raw.items
  items.forEach((item, at) => {
    if (isRecord(item) && item.id === SYNC_ID) {
      const edits = isRecord(item.edits) ? item.edits : {}
      doc.edits = {
        title: readEdits(edits.title),
        description: readEdits(edits.description),
        locale: readEdits(edits.locale),
        order: readEdits(edits.order),
        place: readEdits(edits.place),
        back: readEdits(edits.back),
      }
      doc.place = readId(item.place)
      doc.cut = readCut(item.cut)
      doc.traced = true
      return
    }
    const entry = itemToEntry(gameId, item, `${gameId}-${at + 1}`)
    if (entry === null) return
    entry.edits = readEdits(isRecord(item) ? item.edits : null)
    const wanted = entry.id
    for (let n = 2; taken[entry.id] === true; n += 1) {
      entry.id = `${wanted.slice(0, PARTY_PACK_TEXT_LIMITS.id - 4)}-${n}`
    }
    if (entry.done !== null) entry.done = { ...entry.done, id: entry.id }
    taken[entry.id] = true
    doc.entries.push(entry)
  })
  return doc.traced ? doc : marked(doc)
}

/**
 * A tab may still have the page open that came before this one. It writes no
 * changes down and saves everything it has, what it changed as well as what it
 * read days ago. So each of its texts counts as a change that goes by the text
 * itself: what was replaced here stays replaced, and what nobody here has seen
 * is kept.
 */
function marked(doc: CollectionDoc): CollectionDoc {
  const mark = (says: unknown): Edits => ({
    [MARK + textHash(stableText(says)).toString(36)]: 1,
  })
  return {
    ...doc,
    entries: doc.entries.map((entry) => ({
      ...entry,
      edits: joinEdits(entry.edits, mark(entryToItem(entry))),
    })),
    edits: {
      ...doc.edits,
      title: mark(storedTitle(doc)),
      description: mark(storedDescription(doc)),
      locale: mark(doc.locale),
    },
  }
}

const keys = new WeakMap<CollectionDoc, string>()

/** The same for two documents that would be stored as the same row. */
export function docKey(doc: CollectionDoc): string {
  // A document is never changed, only replaced.
  let key = keys.get(doc)
  if (key === undefined) {
    key = textHash(stableText(rowFromDoc(doc))).toString(36)
    keys.set(doc, key)
  }
  return key
}

/** The same for what was made by the same changes, on every device. */
export const versionKey = ({ edits }: Entry): string =>
  textHash(stableText(edits)).toString(36)

/** The same for two documents that the same changes have been made to. */
export const changesIn = ({ entries, cut, edits }: CollectionDoc): string =>
  stableText([entries.map(({ id, edits: made }) => [id, made]), cut, edits])

// ── Changes made on this page ────────────────────────────────

/** Random, so that two devices without a network never make the same one. */
export function newEntryId(gameId: PlayableGameId): string {
  return `${gameId === 'quiz' ? 'q' : 'd'}-${randomHex(6)}`
}

/**
 * One more act of this page on an entry. Its number has never been used for
 * that entry before, not for a deletion either: two acts under one number would
 * hide each other.
 */
function actedOn(
  doc: CollectionDoc,
  page: string,
  id: string,
  edits: Edits,
): Edits {
  const gone = doc.cut[id] ?? {}
  const name = nameIn(joinEdits(edits, gone), page)
  const used = Math.max(edits[name] ?? 0, gone[name] ?? 0)
  return oneMore({ ...edits, [name]: used }, page)
}

export function setField(
  doc: CollectionDoc,
  page: string,
  field: DocField,
  raw: string,
): CollectionDoc {
  const value =
    field === 'locale' ? raw : cleanText(raw, PARTY_PACK_TEXT_LIMITS[field])
  if (doc[field] === value) return doc
  return {
    ...doc,
    [field]: value,
    edits: { ...doc.edits, [field]: oneMore(doc.edits[field], page) },
  }
}

export function sameContent(a: Entry, b: Entry): boolean {
  return stableText(entryToItem(a)) === stableText(entryToItem(b))
}

/** Changes an entry, or adds it at the end. With nothing in it, it goes. */
export function putEntry(
  doc: CollectionDoc,
  page: string,
  raw: Omit<Entry, 'edits'>,
): CollectionDoc {
  const typed = raw.typed === null ? null : cleanTyped(raw.typed)
  if (raw.done === null && (typed === null || isBlank(typed))) {
    return cutEntry(doc, page, raw.id)
  }
  const change = { ...raw, typed }
  const at = doc.entries.map((e) => e.id).indexOf(change.id)
  const before = doc.entries[at]
  const entries = doc.entries.slice()
  if (before === undefined) {
    const seen = doc.cut[change.id] ?? {}
    entries.push({ ...change, edits: actedOn(doc, page, change.id, seen) })
    return atPlace({ ...doc, entries }, page, change)
  }
  const entry: Entry = { ...before, ...change }
  if (sameContent(before, entry)) {
    // Two spaces more, or the same text typed again: nothing to tell anybody.
    entries[at] = entry
    return { ...doc, entries }
  }
  entries[at] = { ...entry, edits: actedOn(doc, page, entry.id, before.edits) }
  return atPlace({ ...doc, entries }, page, change)
}

function atPlace(
  doc: CollectionDoc,
  page: string,
  { id, typed }: Omit<Entry, 'edits'>,
): CollectionDoc {
  if (typed === null || doc.place === id) return doc
  const edits = { ...doc.edits, place: oneMore(doc.edits.place, page) }
  return { ...doc, place: id, edits }
}

/**
 * What the form makes of the text in it, once somebody stops or goes on to the
 * next one. Nobody changed anything by that, so it doesn't count as a change:
 * otherwise it would bring back what was taken away or replaced since.
 */
export function settleIn(doc: CollectionDoc, entry: Entry): CollectionDoc {
  const entries = doc.entries.map((e) => (e.id === entry.id ? entry : e))
  return { ...doc, entries }
}

/** A change that nobody sees, so that the account has to hear of it again. */
export function askedBack(doc: CollectionDoc, page: string): CollectionDoc {
  const edits = { ...doc.edits, back: oneMore(doc.edits.back, page) }
  return { ...doc, edits }
}

/** Both versions of a question stay: they are two questions from now on. */
export function untwinEntry(
  doc: CollectionDoc,
  page: string,
  id: string,
): CollectionDoc {
  return {
    ...doc,
    entries: doc.entries.map((entry) => {
      if (entry.id !== id || entry.twin === undefined) return entry
      const { id: same, done, typed, edits } = entry
      return { id: same, done, typed, edits: actedOn(doc, page, id, edits) }
    }),
  }
}

export function cutEntry(
  doc: CollectionDoc,
  page: string,
  id: string,
): CollectionDoc {
  const entry = doc.entries.filter((e) => e.id === id)[0]
  if (entry === undefined) return doc
  const seen = oneMore(joinEdits(doc.cut[id] ?? {}, entry.edits), page)
  return {
    ...doc,
    entries: doc.entries.filter((e) => e.id !== id),
    cut: newestCuts({ ...doc.cut, [id]: seen }),
  }
}

/** Puts an entry back behind the one it followed, or first when it followed none. */
export function restoreEntry(
  doc: CollectionDoc,
  page: string,
  entry: Entry,
  after: string | null,
): CollectionDoc {
  const there = doc.entries.filter((e) => e.id === entry.id)[0]
  if (there !== undefined && sameContent(there, entry)) {
    // It may be gone elsewhere, and this page is yet to hear of it.
    const wanted = { ...there, edits: oneMore(there.edits, page) }
    return {
      ...doc,
      entries: doc.entries.map((e) => (e === there ? wanted : e)),
    }
  }
  if (there !== undefined) {
    const id = newEntryId(doc.gameId)
    const done = entry.done === null ? null : { ...entry.done, id }
    const { typed } = entry
    return restoreEntry(doc, page, { id, done, typed, edits: {} }, after)
  }
  const seen = joinEdits(entry.edits, doc.cut[entry.id] ?? {})
  const entries = doc.entries.slice()
  const before = doc.entries.map((e) => e.id).indexOf(after ?? '')
  const at = after === null ? 0 : before === -1 ? entries.length : before + 1
  entries.splice(at, 0, { ...entry, edits: oneMore(seen, page) })
  return { ...doc, entries }
}

/** Swaps an entry with its neighbor, past the one the list doesn't show. */
export function moveEntry(
  doc: CollectionDoc,
  page: string,
  id: string,
  by: -1 | 1,
  hidden: string | null = null,
): CollectionDoc {
  const at = doc.entries.map((e) => e.id).indexOf(id)
  let to = at + by
  if (doc.entries[to]?.id === hidden) to += by
  const entry = doc.entries[at]
  const neighbor = doc.entries[to]
  if (entry === undefined || neighbor === undefined) return doc
  const entries = doc.entries.slice()
  entries[at] = neighbor
  entries[to] = entry
  return {
    ...doc,
    entries,
    edits: { ...doc.edits, order: oneMore(doc.edits.order, page) },
  }
}
