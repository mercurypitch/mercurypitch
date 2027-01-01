// ============================================================
// Collection vault — what this device keeps of somebody's collections
// ============================================================
//
// One record per collection and person, written at every change, in localStorage
// and in the mirror (collections-mirror.ts). Opening the page joins both copies,
// and two tabs join each other's. Joining is the same merge as between devices,
// and every tab picks the same where there is a choice: otherwise two tabs would
// correct each other without end.
//
// Taking something away only covers what was known of it: what another tab wrote
// at that moment stays. And it waits in the bin, so that it can come back.

import type { CollectionDoc, CollectionRow } from './collections-doc'
import { changesIn, docFromRow, docKey, rowFromDoc } from './collections-doc'
import type { Entry } from './collections-entries'
import type { Merged } from './collections-merge'
import { mergeDocs } from './collections-merge'
import type { JoinTexts, Mirror } from './collections-mirror'
import { BINS, COLLECTIONS } from './collections-shelf'
import { isRecord, textHash } from './collections-values'

export const MAX_BINNED = 30
const MAX_OTHERS = 12
const BIN_DAYS = 30
const DAY_MS = 86_400_000
const MAX_BIN_CHARS = 400_000
/** How long a key may wait for the next one before it is written down. */
const TYPING_MS = 250

/** localStorage, or a stand-in for it. */
export interface Shelf {
  get: (key: string) => string | null
  set: (key: string, value: string) => boolean
  remove: (key: string) => void
  keys: () => string[]
  /** Another tab wrote or removed this key. */
  onOutside: (heard: (key: string) => void) => void
}

/** A name, or notes, that another device wrote at the same time. */
export interface OtherWords {
  field: 'title' | 'description'
  text: string
  /** When it was found beside one's own, or when somebody chose. */
  at: number
  isSettled: boolean
}

export interface Kept {
  id: string
  doc: CollectionDoc
  /** The version in the account this has in it, null when it never got there. */
  at: string | null
  /** docKey of that version. */
  sent: string
  /** changesKey of that version. */
  made: string
  /** When the account last said so. */
  heard: number
  /** Taken away here, and the account hasn't heard of it yet. */
  gone: boolean
  /** When somebody last changed it on this device. */
  touched: number
  others: OtherWords[]
}

export interface Binned {
  id: string
  at: number
  /** The collection it was, or was in. */
  col: string
  doc: CollectionDoc
  /** The question, or nothing when it was the whole collection. */
  entry?: Entry
  /** The question it followed. */
  after?: string | null
  /**
   * The version (versionKey) that stands in its place, when only a change to it
   * was given up. Another one by now, and this is no longer its predecessor.
   */
  left?: string
  /** It was in the form, and not in the list yet. */
  isNew?: boolean
  /** Thrown away on this device. Otherwise the account had it no more. */
  isOwn?: boolean
  /** What somebody still had to choose from. */
  others?: OtherWords[]
}

export interface Vault {
  owner: string
  /** Done once the mirror has been read as well. */
  ready: Promise<void>
  /** Done once the mirror has everything. */
  settled: () => Promise<void>
  all: () => Kept[]
  get: (id: string) => Kept | undefined
  /**
   * Keeps it, joined with what another tab wrote meanwhile. While somebody
   * types, several keys may share one write.
   */
  put: (kept: Kept, isTyping?: boolean) => Kept
  /** Keeps it together with what is here under its id already. */
  join: (kept: Kept) => void
  /** Writes down what is still waiting. */
  flush: () => void
  /**
   * Takes it off the device. False when another tab had just written in it: it
   * stays, with that in it.
   */
  drop: (id: string) => boolean
  /** Whether somebody threw it away here who knew all of it. Then `put` does. */
  threwAway: (kept: Kept) => boolean
  /** Whether the last text of this collection is down somewhere. */
  isSafe: (id: string) => boolean
  /** Neither storage took it, and nothing is under way. */
  hasFailed: (id: string) => boolean
  bin: () => Binned[]
  toBin: (binned: Omit<Binned, 'id' | 'at'>) => string
  fromBin: (id: string) => Binned | null
  keyOf: (doc: CollectionDoc) => string
  /** A collection changed by something other than `put` here. */
  onOutside: (heard: (id: string, merged: Merged | null) => void) => void
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

/** A collection the account knows nothing of. */
export function newKept(id: string, doc: CollectionDoc, touched: number): Kept {
  const unheard = { at: null, sent: '', made: '', heard: 0, gone: false }
  return { id, doc, ...unheard, touched, others: [] }
}

/** What the account has of it, as it just said. */
export function heardOf(
  kept: Kept,
  at: string | null,
  there: CollectionDoc | null,
  now: number,
): Kept {
  const sent = there === null ? '' : docKey(there)
  const made = there === null ? '' : changesKey(there)
  // Later than before, also when somebody set the clock back.
  return { ...kept, at, sent, made, heard: Math.max(now, kept.heard + 1) }
}

const changesKey = (doc: CollectionDoc): string =>
  textHash(changesIn(doc)).toString(36)

// ── Two names, or two notes ──────────────────────────────────

export const otherKey = ({ field, text }: OtherWords): string =>
  `${field} ${text}`

/** The later word on each text. A choice made at the same moment counts. */
function joinOthers(
  mine: readonly OtherWords[],
  theirs: readonly OtherWords[],
): OtherWords[] {
  const joined = mine.slice()
  for (const other of theirs) {
    const at = joined.map(otherKey).indexOf(otherKey(other))
    const there = joined[at]
    if (there === undefined) joined.push(other)
    else if (
      other.at > there.at ||
      (other.at === there.at && other.isSettled)
    ) {
      joined[at] = other
    }
  }
  return joined
    .sort((a, b) => a.at - b.at || (otherKey(a) < otherKey(b) ? -1 : 1))
    .slice(-MAX_OTHERS)
}

/** With what somebody had to choose from when it was thrown away. */
export const withBinned = (kept: Kept, { others }: Binned): Kept => ({
  ...kept,
  others: joinOthers(kept.others, others ?? []),
})

/** With what a merge couldn't decide. */
export function withOthers(
  kept: Kept,
  { otherTitle, otherDescription }: Merged,
  now: number,
): Kept {
  const found: OtherWords[] = []
  const note = (field: OtherWords['field'], text: string | null): void => {
    if (text !== null) found.push({ field, text, at: now, isSettled: false })
  }
  note('title', otherTitle)
  note('description', otherDescription)
  if (found.length === 0) return kept
  return { ...kept, others: joinOthers(kept.others, found) }
}

/** Somebody has chosen between this text and their own. */
export function withChoice(kept: Kept, other: OtherWords, now: number): Kept {
  const settled = { ...other, at: Math.max(now, other.at), isSettled: true }
  return { ...kept, others: joinOthers(kept.others, [settled]) }
}

/** What somebody still has to choose from. */
export function undecided({ doc, others }: Kept): OtherWords[] {
  return others.filter(
    ({ field, text, isSettled }) => !isSettled && text !== doc[field],
  )
}

/** Whether the account lacks something that is here. */
export function isUnsent(kept: Kept): boolean {
  return kept.gone || kept.at === null || docKey(kept.doc) !== kept.sent
}

/**
 * Whether somebody changed something here that the account never had. A question
 * the page has only finished by itself is sent, but it is nobody's change.
 */
export function hasChanges(kept: Kept): boolean {
  return kept.at === null || changesKey(kept.doc) !== kept.made
}

// ── Stored texts ─────────────────────────────────────────────

/** The row with the name as it was typed, also an empty one. */
function rowAsTyped(doc: CollectionDoc): CollectionRow {
  const { title, description } = doc
  return { ...rowFromDoc(doc), title, description }
}

function keptText({ doc, ...kept }: Kept): string {
  return JSON.stringify({ ...kept, row: rowAsTyped(doc) })
}

const timeOf = (raw: unknown): number => (typeof raw === 'number' ? raw : 0)

function readOthers(raw: unknown): OtherWords[] {
  const others: OtherWords[] = []
  for (const other of Array.isArray(raw) ? (raw as unknown[]) : []) {
    if (!isRecord(other) || typeof other.text !== 'string') continue
    const { text, at, isSettled } = other
    const field = other.field === 'title' ? 'title' : 'description'
    const words = { field, text, at: timeOf(at), isSettled: isSettled === true }
    others.push(words as OtherWords)
  }
  return others
}

/** What this page reads, it has written down itself: nothing in it is untraced. */
function readDoc(raw: unknown): CollectionDoc | null {
  const doc = docFromRow(raw)
  return doc === null ? null : { ...doc, traced: true }
}

function readKept(text: string): Kept | null {
  const raw = parse(text)
  if (!isRecord(raw) || typeof raw.id !== 'string') return null
  const doc = readDoc(raw.row)
  if (doc === null) return null
  return {
    id: raw.id,
    doc,
    at: typeof raw.at === 'string' ? raw.at : null,
    sent: typeof raw.sent === 'string' ? raw.sent : '',
    made: typeof raw.made === 'string' ? raw.made : '',
    heard: timeOf(raw.heard),
    gone: raw.gone === true,
    touched: timeOf(raw.touched),
    others: readOthers(raw.others),
  }
}

interface BinLine {
  id: string
  at: number
  col: string
  question: boolean
  after: string | null
  left?: string
  isNew?: boolean
  isOwn?: boolean
  others?: OtherWords[]
  /** Missing once it was brought back. */
  row?: unknown
}

function readBin(text: string | null): BinLine[] {
  const raw = text === null ? null : parse(text)
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (line): line is Record<string, unknown> =>
        isRecord(line) &&
        typeof line.id === 'string' &&
        typeof line.at === 'number' &&
        typeof line.col === 'string',
    )
    .map((line) => ({
      id: line.id as string,
      at: line.at as number,
      col: line.col as string,
      question: line.question === true,
      after: typeof line.after === 'string' ? line.after : null,
      ...(typeof line.left === 'string' ? { left: line.left } : {}),
      ...(line.isNew === true ? { isNew: true } : {}),
      ...(line.isOwn === true ? { isOwn: true } : {}),
      others: readOthers(line.others),
      ...(line.row === undefined ? {} : { row: line.row }),
    }))
}

/** The newest, as many as fit. */
function binText(lines: readonly BinLine[], now: number): string {
  const sorted = lines
    .filter((line) => now - line.at < BIN_DAYS * DAY_MS)
    .sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1))
    .slice(0, MAX_BINNED)
  while (sorted.length > 1 && JSON.stringify(sorted).length > MAX_BIN_CHARS) {
    sorted.pop()
  }
  return JSON.stringify(sorted)
}

function joinBins(mine: BinLine[], theirs: BinLine[]): BinLine[] {
  const joined: { [id: string]: BinLine } = {}
  for (const line of [...mine, ...theirs]) {
    const there = joined[line.id]
    // Brought back in one of them: it doesn't return through the other.
    if (there === undefined || line.row === undefined) joined[line.id] = line
  }
  return Object.keys(joined).map((id) => joined[id] as BinLine)
}

const sameDoc = (a: CollectionDoc, b: CollectionDoc): boolean =>
  docKey(a) === docKey(b)

/** Whether nobody has changed anything in `other` that `doc` knows nothing of. */
function covers(doc: CollectionDoc, other: CollectionDoc): boolean {
  return changesIn(mergeDocs(doc, other).doc) === changesIn(doc)
}

/** The later one, and the same in every tab when they are from one moment. */
function pick(
  a: Kept,
  b: Kept,
  time: (kept: Kept) => number,
  text: (kept: Kept) => string,
): Kept {
  const isFirst = time(a) === time(b) ? text(a) >= text(b) : time(a) > time(b)
  return isFirst ? a : b
}

interface Joined {
  kept: Kept
  merged: Merged
}

function joinKept(mine: Kept, theirs: Kept, now: number): Joined {
  const isLater = (a: Kept, b: Kept): boolean =>
    a.at !== null && b.at !== null && a.at > b.at
  const later = isLater(mine, theirs) ? 'mine' : null
  const merged = mergeDocs(
    mine.doc,
    theirs.doc,
    isLater(theirs, mine) ? 'theirs' : later,
  )
  const { at, sent, made, heard } = pick(
    mine,
    theirs,
    (kept) => kept.heard,
    ({ at, sent, made }) => `${at === null ? '' : `at ${at}`} ${sent} ${made}`,
  )
  const last = pick(
    mine,
    theirs,
    (kept) => kept.touched,
    (kept) => String(!kept.gone),
  )
  // Who took it away knew nothing of what the other one wrote meanwhile.
  const isNews =
    mine.gone !== theirs.gone &&
    !sameDoc(merged.doc, mine.gone ? mine.doc : theirs.doc)
  const gone = last.gone && !isNews
  const { touched } = last
  const { id } = mine
  const others = joinOthers(mine.others, theirs.others)
  const from = { at, sent, made, heard }
  const kept = { id, doc: merged.doc, ...from, gone, touched, others }
  return { merged, kept: withOthers(kept, merged, now) }
}

function sameKept(a: Kept, b: Kept): boolean {
  return (
    a.at === b.at &&
    a.sent === b.sent &&
    a.made === b.made &&
    a.heard === b.heard &&
    a.gone === b.gone &&
    a.touched === b.touched &&
    JSON.stringify(a.others) === JSON.stringify(b.others) &&
    sameDoc(a.doc, b.doc)
  )
}

const joinTexts: JoinTexts = (key, mine, theirs) => {
  if (mine === null) return null
  if (key.indexOf(BINS) === 0) {
    return binText(joinBins(readBin(mine), readBin(theirs)), Date.now())
  }
  const a = readKept(mine)
  const b = readKept(theirs)
  if (a === null || b === null) return mine
  return keptText(joinKept(a, b, Date.now()).kept)
}

// ── The vault ────────────────────────────────────────────────

export function openVault(options: {
  owner: string
  shelf: Shelf
  mirror: Mirror
  now?: () => number
}): Vault {
  const { owner, shelf, mirror } = options
  const now = options.now ?? (() => Date.now())
  const prefix = `${COLLECTIONS}${owner}:`
  const binKey = `${BINS}${owner}`
  const kept: { [id: string]: Kept } = {}
  const onShelf: { [key: string]: boolean } = {}
  const inMirror: { [key: string]: boolean } = {}
  /** What this tab last saw on the shelf. */
  const seen: { [key: string]: string | null } = {}
  let tell: (id: string, merged: Merged | null) => void = () => {}

  // One write per key at a time, and only the newest text waits.
  const waiting: {
    [key: string]: { text: string | null; join: JoinTexts }
  } = {}
  const running: { [key: string]: Promise<void> } = {}

  async function runMirror(key: string): Promise<void> {
    for (let next = waiting[key]; next !== undefined; next = waiting[key]) {
      delete waiting[key]
      let joined = next.text
      const written = await mirror.put(key, next.text, (...texts) => {
        joined = next.join(...texts)
        return joined
      })
      if (waiting[key] === undefined) inMirror[key] = written
      // With a full shelf, what another tab wrote is only there.
      if (written && joined !== next.text) takeText(key, joined)
    }
    delete running[key]
  }

  function toMirror(key: string, text: string | null, join = joinTexts): void {
    inMirror[key] = false
    waiting[key] = { text, join }
    running[key] = running[key] ?? runMirror(key)
  }

  function write(key: string, text: string): void {
    seen[key] = text
    onShelf[key] = shelf.set(key, text)
    toMirror(key, text)
  }

  function erase(key: string, known: CollectionDoc): void {
    seen[key] = null
    shelf.remove(key)
    // With a full shelf, what another tab wrote is only there.
    toMirror(key, null, (_key, _mine, theirs) => {
      const other = readKept(theirs)
      return other === null || covers(known, other.doc) ? null : theirs
    })
  }

  /** Collections with keys that aren't written down yet. */
  let late: { [id: string]: true } = {}
  let lateTimer = 0

  function flush(): void {
    window.clearTimeout(lateTimer)
    lateTimer = 0
    const ids = Object.keys(late)
    late = {}
    for (const id of ids) {
      const waited = kept[id]
      if (waited !== undefined) put(waited)
    }
  }

  function put(next: Kept, isTyping = false): Kept {
    if (isTyping) {
      kept[next.id] = next
      late[next.id] = true
      if (lateTimer === 0) lateTimer = window.setTimeout(flush, TYPING_MS)
      return next
    }
    delete late[next.id]
    const key = prefix + next.id
    const there = shelf.get(key)
    const other = there === null || there === seen[key] ? null : readKept(there)
    const joined = other === null ? null : joinKept(next, other, now())
    const last = joined?.kept ?? next
    const result = asThrown(last)
    kept[next.id] = result
    // Nobody else has ever had it, so there is nobody to tell.
    if (result.gone && result.at === null) drop(next.id)
    else write(key, keptText(result))
    if (joined !== null || result !== last) {
      tell(next.id, joined?.merged ?? null)
    }
    return result
  }

  /**
   * What somebody threw away here, knowing all of it, stays away, wherever it
   * comes from: the account, another tab or the second copy. It goes as they
   * knew it, so that nothing in it looks new to whoever hears of it next.
   */
  function asThrown(one: Kept): Kept {
    if (one.gone) return one
    const doc = binnedAs(one.id, one.doc, ({ isOwn }) => isOwn === true)
    const touched = Math.max(now(), one.touched + 1)
    return doc === null ? one : { ...one, doc, gone: true, touched }
  }

  function drop(id: string): boolean {
    const key = prefix + id
    const mine = kept[id]
    if (mine === undefined) return true
    const text = shelf.get(key)
    const there = text === null || text === seen[key] ? null : readKept(text)
    if (there !== null && !covers(mine.doc, there.doc)) {
      seen[key] = text
      take(there)
      return false
    }
    delete kept[id]
    delete late[id]
    erase(key, mine.doc)
    return true
  }

  function takeText(key: string, text: string | null): void {
    if (key === binKey) binned = joinBins(binned, readBin(text))
    const other = key.indexOf(prefix) === 0 ? readKept(text ?? '') : null
    if (other !== null) takeCopy(other)
  }

  /** What the mirror has of it: the shelf may lack that. */
  function takeCopy(copy: Kept): void {
    if (kept[copy.id] !== undefined) {
      take(copy, false)
      return
    }
    if (!copy.gone && binnedAs(copy.id, copy.doc, () => true) !== null) {
      // The mirror hasn't heard of it yet, or the page closed before it could.
      erase(prefix + copy.id, copy.doc)
      return
    }
    // Joined with what another tab may have written down by now.
    put(copy)
    tell(copy.id, null)
  }

  /** A record from another tab, or from the mirror. */
  function take(other: Kept, isOnShelf = true): void {
    const mine = kept[other.id]
    const joined = mine === undefined ? null : joinKept(mine, other, now())
    const next = joined?.kept ?? other
    if (asThrown(next) !== next) {
      put(next)
      return
    }
    kept[other.id] = next
    const isNews = mine === undefined || !sameKept(next, mine)
    if (!sameKept(next, other) || (isNews && !isOnShelf)) {
      write(prefix + other.id, keptText(next))
    }
    if (isNews) tell(other.id, joined?.merged ?? null)
  }

  function hear(key: string): void {
    if (key.indexOf(prefix) !== 0) return
    const text = shelf.get(key)
    if (text === seen[key]) return
    const wasThere = onShelf[key] === true
    seen[key] = text
    onShelf[key] = text !== null
    const other = text === null ? null : readKept(text)
    if (other !== null) take(other)
    else if (text === null) hearGone(key.slice(prefix.length), wasThere)
  }

  /** Another tab took the record away, and it knew what was on the shelf. */
  function hearGone(id: string, wasThere: boolean): void {
    const mine = kept[id]
    if (mine === undefined) return
    const isNews = late[id] === true || !wasThere
    if (isNews && !mine.gone) {
      put(mine)
      return
    }
    delete kept[id]
    delete late[id]
    tell(id, null)
  }

  /** The bin as this tab knows it, also while the shelf is full. */
  let binned: BinLine[] = []

  function binLines(): BinLine[] {
    const text = shelf.get(binKey)
    if (text !== null && text !== seen[binKey]) {
      seen[binKey] = text
      binned = joinBins(binned, readBin(text))
    }
    return binned
  }

  function writeBin(lines: readonly BinLine[]): void {
    const text = binText(lines, now())
    binned = readBin(text)
    write(binKey, text)
  }

  function bin(): Binned[] {
    const found: Binned[] = []
    for (const line of binLines()) {
      const doc = readDoc(line.row)
      if (doc === null || now() - line.at >= BIN_DAYS * DAY_MS) continue
      const { id, at, col, after, left, isNew, isOwn, others } = line
      const entry = doc.entries[0]
      if (!line.question) found.push({ id, at, col, doc, isOwn, others })
      else if (entry !== undefined) {
        found.push({ id, at, col, doc, entry, after, left, isNew })
      }
    }
    return found
  }

  /** The collection as it is in the bin, with all of this in it. */
  function binnedAs(
    id: string,
    doc: CollectionDoc,
    isWanted: (line: BinLine) => boolean,
  ): CollectionDoc | null {
    const found = binLines()
      .filter((line) => !line.question && line.col === id && isWanted(line))
      .map((line) => readDoc(line.row))
      .filter((known) => known !== null && covers(known, doc))
    return found[0] ?? null
  }

  for (const key of shelf.keys()) {
    if (key.indexOf(prefix) !== 0) continue
    const text = shelf.get(key) ?? ''
    const found = readKept(text)
    seen[key] = text
    onShelf[key] = true
    if (found !== null) kept[found.id] = found
  }
  shelf.onOutside(hear)

  const ready = mirror.all().then((copies) => {
    const otherBin = copies[binKey]
    if (otherBin !== undefined) {
      const joined = joinBins(binLines(), readBin(otherBin))
      if (joined.length > 0) writeBin(joined)
    }
    for (const key of Object.keys(copies)) {
      const text = copies[key] ?? ''
      const copy = key.indexOf(prefix) === 0 ? readKept(text) : null
      if (copy !== null) takeCopy(copy)
    }
    // The bin was perhaps only there, and the account quicker with its answer.
    for (const one of all()) if (asThrown(one) !== one) put(one)
  })

  const isSafe = (id: string): boolean =>
    late[id] !== true &&
    (onShelf[prefix + id] === true || inMirror[prefix + id] === true)

  const all = (): Kept[] => Object.keys(kept).map((id) => kept[id] as Kept)

  return {
    owner,
    ready,
    async settled() {
      await ready
      flush()
      while (Object.keys(running).length > 0) {
        await Promise.all(Object.keys(running).map((key) => running[key]))
      }
    },
    all,
    get: (id) => kept[id],
    put,
    join(next) {
      const there = kept[next.id]
      put(there === undefined ? next : joinKept(there, next, now()).kept)
    },
    flush,
    drop,
    threwAway: (one) => asThrown(one) !== one,
    isSafe,
    hasFailed: (id) =>
      !isSafe(id) && late[id] !== true && running[prefix + id] === undefined,
    bin,
    toBin({ col, doc, entry, after, left, isNew, isOwn, others }) {
      const lines = binLines()
      // One after the other, also within the same millisecond.
      const at = Math.max(now(), (lines[0]?.at ?? 0) + 1)
      const id = `${at.toString(36)}-${textHash(col + docKey(doc)).toString(36)}`
      const binned = entry === undefined ? doc : { ...doc, entries: [entry] }
      const line: BinLine = {
        id,
        at,
        col,
        question: entry !== undefined,
        after: after ?? null,
        left,
        isNew,
        isOwn,
        others,
        row: rowAsTyped(binned),
      }
      writeBin([line, ...lines])
      return id
    },
    fromBin(id) {
      const found = bin().filter((b) => b.id === id)[0] ?? null
      writeBin(
        binLines().map((line) => {
          if (line.id !== id) return line
          const { row: _row, ...rest } = line
          return rest
        }),
      )
      return found
    },
    keyOf: docKey,
    onOutside(heard) {
      tell = heard
    },
  }
}

// ── Somebody else's ──────────────────────────────────────────

/**
 * Takes the collections of everybody but `owner` off this device, as far as
 * their accounts have them. What one of them still has to send, or to choose,
 * stays.
 */
export function clearOthers(
  shelf: Shelf,
  mirror: Mirror,
  owner: string,
): Promise<void> {
  const own = `${COLLECTIONS}${owner}:`
  const isOver = (key: string, text: string): boolean => {
    if (key.indexOf(COLLECTIONS) !== 0 || key.indexOf(own) === 0) return false
    const kept = readKept(text)
    return kept !== null && !isUnsent(kept) && undecided(kept).length === 0
  }
  for (const key of shelf.keys()) {
    if (isOver(key, shelf.get(key) ?? '')) shelf.remove(key)
  }
  return mirror.sweep(isOver)
}
