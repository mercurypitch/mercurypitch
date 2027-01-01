// ============================================================
// Collection merge — two versions of one collection become one
// ============================================================
//
// Who changed what how often stands in the documents (collections-doc.ts). Here
// it decides, question by question, which version counts. Nothing is dropped
// where there is no telling: both versions of a question stay, and another name
// or note is handed over. Every device comes to the same result, whichever
// version it calls its own and in whatever order it hears of the others.

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { CollectionDoc, DocField } from './collections-doc'
import { compareEdits, isUntouched, joinEdits, MAX_PAGES, newestCuts, sameContent, storedDescription, storedTitle, versionKey, } from './collections-doc'
import type { Edits, Entry } from './collections-entries'
import { entryToItem, withQuestion } from './collections-entries'
import { stableText } from './collections-values'

type Side = 'mine' | 'theirs'

export interface Merged {
  doc: CollectionDoc
  /** My version of a question both changed goes on under this id. */
  moved: { [id: string]: string }
  /** Entries that one side took away while the other went on writing them. */
  kept: string[]
  /** What the other side calls the collection, when both renamed it. */
  otherTitle: string | null
  otherDescription: string | null
}

/** What decides between two versions of a question. */
interface Rules {
  gameId: PlayableGameId
  /** The language the collection has once it is merged. */
  locale: GamesLocale
  /** Whether the changes in both are written down. */
  isTraced: boolean
  later: Side | null
}

// ── Which version counts ─────────────────────────────────────

/** `edits` without the names that `other` is too full to have kept. */
function keptBeside(edits: Edits, other: Edits): Edits {
  const names = Object.keys(other).sort()
  const first = names[0] ?? ''
  if (names.length < MAX_PAGES) return edits
  const rest: Edits = {}
  for (const name of Object.keys(edits)) {
    if (name >= first) rest[name] = edits[name] ?? 0
  }
  return rest
}

/**
 * Who changed this part how often, on both sides, ready to compare. A name that
 * is missing may be one nobody has seen there, and then both texts have to
 * stay. No text hangs on the order or the place: there it counts as seen.
 */
function bothSides(
  mine: CollectionDoc,
  theirs: CollectionDoc,
  part: keyof CollectionDoc['edits'],
): [Edits, Edits] {
  const a = mine.edits[part]
  const b = theirs.edits[part]
  if (part !== 'order' && part !== 'place') return [a, b]
  return [keptBeside(a, b), keptBeside(b, a)]
}

/** Which version counts when they say different things. */
function winner(
  mine: Edits,
  theirs: Edits,
  later: Side | null,
): Side | 'apart' {
  const order = compareEdits(mine, theirs)
  if (order === 'newer') return 'mine'
  if (order === 'older') return 'theirs'
  const isOver = later !== null && isUntouched(later === 'mine' ? theirs : mine)
  return isOver ? later : 'apart'
}

function mergeField(
  mine: CollectionDoc,
  theirs: CollectionDoc,
  field: DocField | 'place',
  stored: (doc: CollectionDoc) => string,
  later: Side | null,
): { from: CollectionDoc; edits: Edits; other: string | null } {
  const edits = joinEdits(theirs.edits[field], mine.edits[field])
  if (stored(mine) === stored(theirs)) return { from: mine, edits, other: null }
  const [myEdits, theirEdits] = bothSides(mine, theirs, field)
  if (compareEdits(myEdits, theirEdits) === 'same') {
    // One change and two texts for it.
    const from = stored(mine) > stored(theirs) ? mine : theirs
    return { from, edits, other: null }
  }
  const wins = winner(myEdits, theirEdits, later)
  if (wins === 'theirs') return { from: theirs, edits, other: null }
  const other =
    wins === 'apart' && stored(theirs) !== '' ? stored(theirs) : null
  return { from: mine, edits, other }
}

// ── Questions ────────────────────────────────────────────────

/**
 * Whether a question that the later row lacks, without a note, was taken away
 * by a page that writes none. What got its id in a merge here was never there.
 */
const isFromThere = ({ twin, edits }: Entry): boolean =>
  twin === undefined && isUntouched(edits)

/** Whether a page that writes no changes down has nothing new in `other`. */
function isKnown(entry: Entry, { id, done }: Entry): boolean {
  // It knows neither what is unfinished nor that there are two versions.
  return sameContent(
    { id, done: entry.done, typed: null, edits: {} },
    { id, done, typed: null, edits: {} },
  )
}

/**
 * How far the form is with an entry: the text is only typed, or a question was
 * made of it as well, or the form has moved on to something else. What a page
 * makes of a text wins over what it made it of, or it would never have done.
 */
function stageOf({ gameId, locale }: Rules, entry: Entry): number {
  if (entry.typed === null) return 2
  return withQuestion(gameId, locale, entry) === entry ? 1 : 0
}

/** Of two made by the same changes, the one the form is further on with. */
function furtherOn(rules: Rules, a: Entry, b: Entry): Entry {
  const ahead = stageOf(rules, a) - stageOf(rules, b)
  if (ahead !== 0) return ahead > 0 ? a : b
  return stableText(entryToItem(a)) > stableText(entryToItem(b)) ? a : b
}

/** A question on both sides as one, or null when both versions have to stay. */
function mergeEntry(rules: Rules, entry: Entry, other: Entry): Entry | null {
  const edits = joinEdits(other.edits, entry.edits)
  const isSame = rules.isTraced ? sameContent : isKnown
  if (isSame(entry, other)) return { ...entry, edits }
  if (compareEdits(entry.edits, other.edits) === 'same') {
    return { ...furtherOn(rules, entry, other), edits }
  }
  const wins = winner(entry.edits, other.edits, rules.later)
  if (wins === 'apart') return null
  return wins === 'mine' ? entry : { ...other, edits }
}

/** One id for one version, on every device that finds it beside another. */
function asTwin(entry: Entry): Entry {
  const from = entry.id.slice(0, PARTY_PACK_TEXT_LIMITS.id - 9)
  const id = `${from}~${versionKey(entry).slice(0, 8)}`
  const done = entry.done === null ? null : { ...entry.done, id }
  return { ...entry, id, done, twin: entry.id }
}

function isCut(entry: Entry, cut: Edits | undefined): boolean {
  if (cut === undefined) return false
  const order = compareEdits(entry.edits, cut)
  return order === 'same' || order === 'older'
}

function byId(
  doc: CollectionDoc,
  cut: CollectionDoc['cut'],
): { [id: string]: Entry } {
  const entries: { [id: string]: Entry } = {}
  for (const entry of doc.entries) {
    if (!isCut(entry, cut[entry.id])) entries[entry.id] = entry
  }
  return entries
}

function joinCuts(
  mine: CollectionDoc['cut'],
  theirs: CollectionDoc['cut'],
): CollectionDoc['cut'] {
  const cut = { ...theirs }
  for (const id of Object.keys(mine)) {
    cut[id] = joinEdits(cut[id] ?? {}, mine[id] ?? {})
  }
  return cut
}

interface Questions extends Pick<Merged, 'moved' | 'kept'> {
  entries: { [id: string]: Entry }
  cut: CollectionDoc['cut']
}

function mergeEntries(
  mine: CollectionDoc,
  theirs: CollectionDoc,
  rules: Rules,
): Questions {
  const { later } = rules
  const cut = joinCuts(mine.cut, theirs.cut)
  const myEntry = byId(mine, cut)
  const theirEntry = byId(theirs, cut)
  const entries = { ...theirEntry }
  const moved: Merged['moved'] = {}
  const kept: string[] = []
  const apart: Entry[] = []

  const isOver = ({ id, edits }: Entry): void => {
    cut[id] = joinEdits(cut[id] ?? {}, edits)
  }

  /** Only one side has it. */
  const takeOver = (entry: Entry, from: Side): void => {
    const { id } = entry
    if (later !== null && later !== from && isFromThere(entry)) {
      isOver(entry)
      delete entries[id]
      return
    }
    entries[id] = entry
    const other = from === 'mine' ? theirs : mine
    if (other.cut[id] !== undefined) kept.push(id)
  }

  /** Both versions stay, and mine goes on under an id of its own. */
  const setApart = (entry: Entry): void => {
    const twin = asTwin(entry)
    moved[entry.id] = twin.id
    // One that is there already went on from this very version.
    if (entries[twin.id] === undefined && !isCut(twin, cut[twin.id])) {
      entries[twin.id] = twin
    }
    // Under the old id it is over, also for a tab that still has it there.
    isOver(entry)
  }

  for (const { id } of mine.entries) {
    const entry = myEntry[id]
    const other = theirEntry[id]
    if (entry === undefined) continue
    if (other === undefined) {
      takeOver(entry, 'mine')
      continue
    }
    const one = mergeEntry(rules, entry, other)
    if (one === null) apart.push(entry)
    else entries[id] = one
  }
  // Once all of mine are there, also those that were set apart before.
  apart.forEach(setApart)
  for (const id of Object.keys(theirEntry)) {
    const entry = theirEntry[id]
    if (entry !== undefined && myEntry[id] === undefined) {
      takeOver(entry, 'theirs')
    }
  }
  return { entries, moved, kept, cut }
}

// ── The order ────────────────────────────────────────────────

function weave(
  lead: readonly string[],
  other: readonly string[],
  moved: Merged['moved'],
  stays: (id: string) => boolean,
): string[] {
  const order = lead.filter(stays)
  const inLead = (id: string): boolean => lead.indexOf(id) !== -1
  other.forEach((id, at) => {
    if (!stays(id) || order.indexOf(id) !== -1) return
    const original = Object.keys(moved).filter((from) => moved[from] === id)[0]
    if (original === undefined && !other.slice(at + 1).some(inLead)) {
      order.push(id)
      return
    }
    let to = 0
    for (let before = at - 1; before >= 0 && to === 0; before -= 1) {
      to = order.indexOf(other[before] ?? '') + 1
    }
    order.splice(to, 0, id)
  })
  return order
}

function mergeOrder(
  mine: CollectionDoc,
  theirs: CollectionDoc,
  { entries, moved }: Questions,
): string[] {
  const myOrder: string[] = []
  for (const { id } of mine.entries) {
    myOrder.push(id)
    const twin = moved[id]
    if (twin !== undefined) myOrder.push(twin)
  }
  const theirOrder = theirs.entries.map((e) => e.id)
  const moves = compareEdits(...bothSides(mine, theirs, 'order'))
  const isEven = theirs.traced && (moves === 'same' || moves === 'apart')
  const mineLeads = isEven
    ? myOrder.join('\n') > theirOrder.join('\n')
    : moves === 'newer'
  return weave(
    mineLeads ? myOrder : theirOrder,
    mineLeads ? theirOrder : myOrder,
    moved,
    (id) => entries[id] !== undefined,
  )
}

// ── The whole ────────────────────────────────────────────────

/**
 * Both versions in one. Mine stays where there is no telling which is newer, and
 * the other side's is handed over. Where nobody has to choose, every device
 * picks the same, whichever version it calls its own.
 *
 * `later` has the later row of the account in it, if that's known. What nobody
 * here has touched is from there, so the later one says what has become of it.
 */
export function mergeDocs(
  mine: CollectionDoc,
  theirs: CollectionDoc,
  later: Side | null = null,
): Merged {
  const field = (
    name: DocField | 'place',
    stored: (doc: CollectionDoc) => string,
  ): ReturnType<typeof mergeField> =>
    mergeField(mine, theirs, name, stored, later)
  const title = field('title', storedTitle)
  const description = field('description', storedDescription)
  const locale = field('locale', (doc) => doc.locale)
  const place = field('place', (doc) => doc.place)
  const questions = mergeEntries(mine, theirs, {
    gameId: mine.gameId,
    locale: locale.from.locale,
    isTraced: theirs.traced,
    later,
  })
  const { entries, moved, kept, cut } = questions
  return {
    doc: {
      gameId: mine.gameId,
      title: title.from.title,
      description: description.from.description,
      locale: locale.from.locale,
      entries: mergeOrder(mine, theirs, questions).map(
        (id) => entries[id] as Entry,
      ),
      place:
        place.from === mine ? (moved[mine.place] ?? mine.place) : theirs.place,
      edits: {
        title: title.edits,
        description: description.edits,
        locale: locale.edits,
        order: joinEdits(theirs.edits.order, mine.edits.order),
        place: place.edits,
        back: joinEdits(theirs.edits.back, mine.edits.back),
      },
      cut: newestCuts(cut),
      traced: true,
    },
    moved,
    kept,
    otherTitle: title.other,
    otherDescription: description.other,
  }
}
