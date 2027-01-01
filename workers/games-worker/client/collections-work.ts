// ============================================================
// Collection work — what is open, what is in the form, and the way back
// ============================================================
//
// Between the screen and the vault. Every letter goes into the open collection
// at once. The form only remembers which question it shows, and what that one
// said when somebody opened it.

import { MAX_PARTY_COLLECTION_ITEMS } from '../../../src/lib/party-game-packs'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { CollectionDoc, DocField } from './collections-doc'
import { askedBack, cutEntry, docKey, moveEntry, newDoc, newEntryId, putEntry, restoreEntry, setField, settleIn, untwinEntry, versionKey, } from './collections-doc'
import type { Entry, Finished, TextField, Typed } from './collections-entries'
import { cleanTyped, entryToItem, finishTyped, isBlank, isQuizKind, itemToEntry, sameTyped, settleEntry, shownTyped, withQuestion, } from './collections-entries'
import type { Merged } from './collections-merge'
import { mergeDocs } from './collections-merge'
import { newCollectionId } from './collections-sync'
import { isRecord } from './collections-values'
import type { Binned, Kept, Vault } from './collections-vault'
import { isUnsent, newKept, otherKey, withBinned, withChoice, withOthers, } from './collections-vault'

export interface WorkHost {
  vault: Vault
  /** The name of this page (`newPageName`). */
  page: string
  now: () => number
  /** Somebody changed this collection here. */
  changed: (id: string) => void
  /** The game the list shows, when it doesn't show all of them. */
  shown?: () => PlayableGameId | null
}

export interface Composer {
  /** Null as long as nothing is typed. */
  id: string | null
  isNew: boolean
  typed: Typed
}

export type FinishedForm =
  | Finished
  | { ok: false; problem: 'full'; input: TextField }

export interface Work {
  // ── Collections ──
  /** The one written last comes first. */
  all: () => Kept[]
  open: () => Kept | null
  /** The one written last. */
  latest: (gameId: PlayableGameId | null) => string | null
  create: (gameId: PlayableGameId, locale: GamesLocale) => void
  add: (doc: CollectionDoc) => void
  /** With `goOn`, the question left unfinished is in the form again. */
  select: (id: string, goOn?: boolean) => void
  setField: (field: DocField, value: string) => void
  /** Takes the name or the notes another device wrote, or keeps one's own. */
  settleOther: (key: string, isTaken: boolean) => void
  /** Another number once another collection is open. */
  turn: () => number
  /** Takes the open one away. What comes back is for `bring`. */
  removeCollection: () => string | null

  // ── The form ──
  composer: () => Composer
  /** Another number once the form shows something nobody typed into it. */
  form: () => number
  type: (field: TextField, value: string) => void
  pickKind: (kind: Typed['kind']) => void
  pickCorrect: (option: number) => void
  /** Somebody stopped typing: a whole question counts as it stands. */
  rest: () => void
  finish: () => FinishedForm
  /** Back to the question as it was. A new one goes, and can come back. */
  cancel: () => string | null
  edit: (id: string) => void

  // ── The list ──
  /** All questions but a new one that is still in the form. */
  listed: () => Entry[]
  isFull: () => boolean
  move: (id: string, by: -1 | 1) => void
  remove: (id: string) => string | null
  /** Brings back what `remove`, `cancel` and the like took away. */
  bring: (binId: string) => boolean
  /** The other version of a question that was changed in two places. */
  pairOf: (id: string) => string | null
  keepOnly: (id: string) => string | null
  keepBoth: (id: string) => void

  // ── From outside ──
  /** The vault has a change that wasn't made here. */
  apply: (id: string, merged: Merged | null) => void
  renamed: (from: string, to: string) => void
  /** Where this tab is, to go on there after a reload. */
  place: () => unknown
  restore: (place: unknown) => boolean
}

interface Form {
  /** Its entry in the collection, from the first letter on. */
  id: string | null
  isNew: boolean
  typed: Typed
  /** What canceling goes back to. Null: the question goes. */
  before: Entry | null
  /** The answer marked last, also while the kind has no such field. */
  picked: number
}

function emptyForm(kind: Typed['kind']): Form {
  const typed: Typed = { kind, correct: 0, text: {} }
  return { id: null, isNew: true, typed, before: null, picked: 0 }
}

function entryIn(doc: CollectionDoc, id: string | null): Entry | undefined {
  return doc.entries.filter((entry) => entry.id === id)[0]
}

function entryBefore(doc: CollectionDoc, id: string): string | null {
  const at = doc.entries.map((entry) => entry.id).indexOf(id)
  return doc.entries[at - 1]?.id ?? null
}

/** Every other version of this question, whoever it was split from. */
function otherVersions(doc: CollectionDoc, id: string): string[] {
  const found = [id]
  for (let i = 0; i < found.length; i += 1) {
    const from = entryIn(doc, found[i] ?? '')
    for (const entry of doc.entries) {
      const isPair = entry.id === from?.twin || entry.twin === found[i]
      if (isPair && found.indexOf(entry.id) === -1) found.push(entry.id)
    }
  }
  return found.slice(1)
}

function lastWritten(kept: Kept): number {
  const sent = Date.parse(kept.at ?? '') || 0
  return isUnsent(kept) ? Math.max(kept.touched, sent) : sent
}

/** Counted over all of them, so that no two collections share a number. */
let turns = 0

export function openWork(host: WorkHost): Work {
  const { vault, page } = host
  let turn = turns
  let openId: string | null = null
  /** A new collection that nobody has written in. It is nowhere but here. */
  let fresh: Kept | null = null
  let form = emptyForm('choice')
  let formNo = 0

  function open(): Kept | null {
    if (fresh !== null) return fresh
    const kept = openId === null ? undefined : vault.get(openId)
    return kept === undefined || kept.gone ? null : kept
  }

  function write(doc: CollectionDoc, isTyping = false): void {
    const kept = open()
    if (kept === null || doc === kept.doc) return
    if (docKey(doc) === docKey(kept.doc)) {
      // The same once it is stored: nothing anybody has to hear of.
      if (fresh === null) vault.put({ ...kept, doc }, true)
      return
    }
    fresh = null
    vault.put({ ...kept, doc, touched: host.now() }, isTyping)
    host.changed(kept.id)
  }

  // ── The form ───────────────────────────────────────────────

  function show(next: Form): void {
    form = next
    formNo += 1
  }

  function clear(kind: Typed['kind'] = form.typed.kind): void {
    show(emptyForm(kind))
  }

  function showEntry(entry: Entry, isNew: boolean): void {
    const typed = shownTyped(entry)
    const before = isNew ? null : entry
    show({ id: entry.id, isNew, typed, before, picked: typed.correct })
  }

  function formEntry(): Entry | null {
    const kept = open()
    return (kept === null ? undefined : entryIn(kept.doc, form.id)) ?? null
  }

  function change(typed: Typed): void {
    form.typed = typed
    const kept = open()
    if (kept === null) return
    const id = form.id ?? newEntryId(kept.doc.gameId)
    form.id = id
    const done = entryIn(kept.doc, id)?.done ?? null
    write(putEntry(kept.doc, page, { id, done, typed }), true)
  }

  /** Whether there is no room left for this one as well. */
  function isOver(doc: CollectionDoc, id: string | null): boolean {
    const finished = doc.entries.filter((entry) => entry.done !== null)
    return (
      finished.length >= MAX_PARTY_COLLECTION_ITEMS &&
      finished.every((entry) => entry.id !== id)
    )
  }

  /** Whatever is whole counts, also what a page left behind when it died. */
  function rest(): void {
    const kept = open()
    if (kept === null) return
    let { doc } = kept
    for (const entry of doc.entries) {
      const whole = withQuestion(doc.gameId, doc.locale, entry)
      if (whole === null || whole === entry || isOver(doc, entry.id)) continue
      doc = settleIn(doc, whole)
    }
    write(doc)
  }

  /** The form is about to show something else. */
  function settle(): void {
    const kept = open()
    const entry = formEntry()
    if (kept === null || entry === null || entry.typed === null) return
    const { doc } = kept
    const settled = settleEntry(doc.gameId, doc.locale, entry)
    if (settled === null) write(cutEntry(doc, page, entry.id))
    else if (settled.done === entry.done || !isOver(doc, entry.id)) {
      write(settleIn(doc, settled))
    }
  }

  function finish(): FinishedForm {
    const doc = open()?.doc ?? newDoc('quiz', 'hr')
    const id = form.id ?? newEntryId(doc.gameId)
    const made = finishTyped(doc.gameId, doc.locale, id, form.typed)
    if (!made.ok) return made
    if (isOver(doc, id)) {
      const input = doc.gameId === 'quiz' ? 'prompt' : 'statement'
      return { ok: false, problem: 'full', input }
    }
    write(putEntry(doc, page, { id, done: made.item, typed: null }))
    clear()
    return made
  }

  /** `left` is what stays in its place, when only a change is given up. */
  function toBin(
    kept: Kept,
    entry: Entry,
    left?: Entry,
    isNew = false,
  ): string {
    const { id: col, doc } = kept
    return vault.toBin({
      col,
      doc,
      entry,
      after: entryBefore(doc, entry.id),
      left: left === undefined ? undefined : versionKey(left),
      isNew,
    })
  }

  function cancel(): string | null {
    const kept = open()
    const entry = formEntry()
    const { before } = form
    let binned: string | null = null
    if (kept !== null && entry !== null) {
      const { id } = entry
      const next =
        before === null
          ? cutEntry(kept.doc, page, id)
          : putEntry(kept.doc, page, {
              id,
              done: before.done,
              typed: before.done === null ? before.typed : null,
            })
      if (docKey(next) !== docKey(kept.doc)) {
        binned = toBin(kept, entry, entryIn(next, id), form.isNew)
      }
      write(next)
    }
    clear()
    return binned
  }

  function edit(id: string): void {
    settle()
    const kept = open()
    const entry = kept === null ? undefined : entryIn(kept.doc, id)
    if (entry === undefined) clear()
    else showEntry(entry, false)
  }

  // ── Collections ────────────────────────────────────────────

  const all = (): Kept[] =>
    vault
      .all()
      .filter((kept) => !kept.gone)
      .sort((a, b) => lastWritten(b) - lastWritten(a))

  function latest(gameId: PlayableGameId | null): string | null {
    const some = all().filter(
      (kept) => gameId === null || kept.doc.gameId === gameId,
    )
    return some[0]?.id ?? null
  }

  function turnTo(id: string | null): void {
    turns += 1
    turn = turns
    fresh = null
    openId = id
    clear('choice')
  }

  function select(id: string, goOn = false): void {
    // Going on where somebody stopped is no change to it.
    if (!goOn) settle()
    turnTo(id)
    const doc = open()?.doc
    if (!goOn || doc === undefined) return
    const entry = entryIn(doc, doc.place)
    if (entry === undefined || entry.typed === null) return
    showEntry(entry, entry.done === null)
  }

  /** Later than whatever was done with it last. */
  const after = ({ touched }: Kept): number => Math.max(host.now(), touched + 1)

  function removeCollection(): string | null {
    const kept = open()
    let binned: string | null = null
    if (kept !== null && fresh === null) {
      const { id: col, doc, others } = kept
      binned = vault.toBin({ col, doc, others, isOwn: true })
      if (kept.at === null) vault.drop(kept.id)
      else vault.put({ ...kept, gone: true, touched: after(kept) })
      host.changed(kept.id)
    }
    turnTo(latest(host.shown?.() ?? null))
    return binned
  }

  function bringCollection(binned: Binned): void {
    settle()
    const { col: id, doc } = binned
    const there = vault.get(id)
    if (there === undefined) {
      // A device that threw it away has to see that somebody wants it again.
      const back = newKept(id, askedBack(doc, page), host.now())
      vault.put(withBinned(back, binned))
    } else {
      // It may have come back by itself, in an older state than this one. Or
      // the account has given it up, and this tab is yet to hear of it.
      const merged = mergeDocs(there.doc, doc)
      const asked = askedBack(merged.doc, page)
      const back = { ...there, gone: false, touched: after(there), doc: asked }
      vault.put(withBinned(withOthers(back, merged, host.now()), binned))
    }
    turnTo(id)
    host.changed(id)
  }

  function bringEntry({ entry, after, left, isNew }: Binned): void {
    const doc = open()?.doc
    if (doc === undefined || entry === undefined) return
    const there = entryIn(doc, entry.id)
    // Canceled and nothing since: the text goes back where it was.
    const isLast = there !== undefined && versionKey(there) === left
    write(
      isLast
        ? putEntry(doc, page, entry)
        : restoreEntry(doc, page, entry, after ?? null),
    )
    // Somebody is writing something else by now, or wrote it anew since.
    if (formEntry() !== null || (there !== undefined && !isLast)) return
    if (isNew === true) showEntry(entry, true)
    else if (entry.typed !== null) {
      showEntry(entry, false)
      if (isLast) form.before = there
    }
  }

  function bring(binId: string): boolean {
    const binned = vault.bin().filter((b) => b.id === binId)[0]
    if (binned === undefined) return false
    const { col, entry } = binned
    if (entry === undefined) {
      bringCollection(binned)
    } else {
      const kept = vault.get(col)
      if (kept === undefined || kept.gone) return false
      if (open()?.id !== col) select(col)
      bringEntry(binned)
    }
    vault.fromBin(binId)
    return true
  }

  // ── The list ───────────────────────────────────────────────

  function remove(id: string): string | null {
    const kept = open()
    const entry = kept === null ? undefined : entryIn(kept.doc, id)
    if (kept === null || entry === undefined) return null
    const binned = toBin(kept, entry)
    write(cutEntry(kept.doc, page, id))
    if (form.id === id) clear()
    return binned
  }

  function keepOnly(id: string): string | null {
    const others = otherVersions(open()?.doc ?? newDoc('quiz', 'hr'), id)
    return others.reduce<string | null>((_, other) => remove(other), null)
  }

  function keepBoth(id: string): void {
    const doc = open()?.doc
    if (doc === undefined) return
    const versions = [id, ...otherVersions(doc, id)]
    write(versions.reduce((d, version) => untwinEntry(d, page, version), doc))
  }

  // ── From outside ───────────────────────────────────────────

  /** Whether the form says what the entry does, or has the text it came from. */
  function isInForm(entry: Entry | undefined): boolean {
    const doc = open()?.doc
    if (entry === undefined || doc === undefined) return false
    const typed = cleanTyped(form.typed)
    if (sameTyped(typed, shownTyped(entry))) return true
    const from = { ...entry, typed }
    const { gameId, locale } = doc
    return entry.typed === null && withQuestion(gameId, locale, from) === from
  }

  /** Where the text in the form is now: another version may have its place. */
  function placeOfForm(
    doc: CollectionDoc,
    id: string,
    merged: Merged | null,
  ): string {
    const moved = merged?.moved[id]
    if (moved !== undefined) return moved
    // Another tab may have met the other version first.
    const versions = [id, ...otherVersions(doc, id)]
    return versions.filter((v) => isInForm(entryIn(doc, v)))[0] ?? id
  }

  function apply(id: string, merged: Merged | null): void {
    if (fresh !== null || id !== openId) return
    const kept = open()
    if (kept === null) {
      turnTo(latest(host.shown?.() ?? null))
      return
    }
    if (form.id === null) return
    const place = placeOfForm(kept.doc, form.id, merged)
    if (place !== form.id) {
      form.id = place
      // The other version has the old place, so there is none to go back to.
      form.before = null
    }
    const entry = entryIn(kept.doc, form.id)
    if (entry === undefined) {
      if (!isBlank(form.typed)) clear()
    } else if (!isInForm(entry)) {
      showEntry(entry, form.isNew)
    }
  }

  function restore(raw: unknown): boolean {
    if (!isRecord(raw) || typeof raw.col !== 'string') return false
    const kept = vault.get(raw.col)
    if (kept === undefined || kept.gone) return false
    select(raw.col)
    if (isQuizKind(raw.kind)) clear(raw.kind)
    const id = typeof raw.entry === 'string' ? raw.entry : null
    const entry = entryIn(kept.doc, id)
    if (entry !== undefined) {
      showEntry(entry, raw.isNew === true)
      form.before = itemToEntry(kept.doc.gameId, raw.before, entry.id)
    }
    return true
  }

  return {
    all,
    open,
    latest,
    create(gameId, locale) {
      settle()
      const id = newCollectionId()
      turnTo(id)
      fresh = newKept(id, newDoc(gameId, locale), 0)
    },
    add(doc) {
      settle()
      const id = newCollectionId()
      vault.put(newKept(id, doc, host.now()))
      turnTo(id)
      host.changed(id)
    },
    select,
    setField(field, value) {
      const doc = open()?.doc
      if (doc === undefined) return
      write(setField(doc, page, field, value), field !== 'locale')
    },
    settleOther(key, isTaken) {
      const kept = open()
      const other = kept?.others.filter((words) => otherKey(words) === key)[0]
      if (kept === null || other === undefined) return
      const { doc } = vault.put(withChoice(kept, other, host.now()))
      if (isTaken) write(setField(doc, page, other.field, other.text))
    },
    turn: () => turn,
    removeCollection,

    composer: () => ({
      id: formEntry()?.id ?? null,
      isNew: form.isNew,
      typed: form.typed,
    }),
    form: () => formNo,
    type(field, value) {
      const text = { ...form.typed.text, [field]: value }
      change({ ...form.typed, text })
    },
    pickKind(kind) {
      const isThere = kind !== 'two_lies' || form.picked < 3
      change({ ...form.typed, kind, correct: isThere ? form.picked : 0 })
    },
    pickCorrect(option) {
      form.picked = option
      change({ ...form.typed, correct: option })
    },
    rest,
    finish,
    cancel,
    edit,

    listed: () =>
      (open()?.doc.entries ?? []).filter(
        (entry) => !form.isNew || entry.id !== form.id,
      ),
    isFull: () => isOver(open()?.doc ?? newDoc('quiz', 'hr'), null),
    move(id, by) {
      const doc = open()?.doc
      if (doc === undefined) return
      write(moveEntry(doc, page, id, by, form.isNew ? form.id : null))
    },
    remove,
    bring,
    pairOf: (id) =>
      otherVersions(open()?.doc ?? newDoc('quiz', 'hr'), id)[0] ?? null,
    keepOnly,
    keepBoth,

    apply,
    renamed(from, to) {
      if (openId === from) openId = to
    },
    place() {
      if (open() === null || fresh !== null) return null
      return {
        col: openId,
        entry: formEntry()?.id ?? null,
        isNew: form.isNew,
        kind: form.typed.kind,
        before: form.before === null ? null : entryToItem(form.before),
      }
    },
    restore,
  }
}
