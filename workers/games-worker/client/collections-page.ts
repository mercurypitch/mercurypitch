// ============================================================
// Collections page — from a tap to the collection, and onto the screen again
// ============================================================
//
// Every letter goes to the desk (collections-desk.ts) as it is typed; there is
// no button to save. What is drawn follows what is kept: `paint` compares and
// changes only what says something else, so it may run at any time.

import { MAX_PARTY_COLLECTION_ITEMS } from '../../../src/lib/party-game-packs'
import { byId, setText } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { CollectionItem } from '../src/collections-codec'
import { parseCollectionImport, serializeCollectionExport, } from '../src/collections-codec'
import type { GamesLocale } from '../src/i18n'
import { collectionsCopy } from './collections-copy'
import type { Desk, DeskHost, Notice } from './collections-desk'
import { openDesk } from './collections-desk'
import { docFromRow, rowFromDoc } from './collections-doc'
import type { Row } from './collections-dom'
import { accountBarHtml, autoSizeTextarea, bindFocusHighlight, binRow, buttonHtml, collectionRow, countText, downloadText, editorHtml, emptyEditorHtml, entryRow, othersHtml, pairNoteHtml, patchHtml, patchRows, sizeTextareas, stateAloud, stateHtml, syncLanguages, } from './collections-dom'
import type { TextField } from './collections-entries'
import { isQuizKind, TEXT_FIELDS } from './collections-entries'
import type { OpenFields } from './collections-form'
import { inputId, renderFields, showProblem, syncCorrect, syncLine, } from './collections-form'
import type { Binned, Kept } from './collections-vault'

const TOAST_MS = 4_000
/** Long enough to read it, decide and reach the button. */
const UNDO_MS = 9_000
/** A page may never hear that a finger has left. */
const PRESS_MS = 3_000
const NO_NAME = 'MercuryPitch'

export interface PageHost extends Omit<DeskHost, 'shown' | 'paint' | 'tell'> {
  locale: GamesLocale
  /** The game the page was opened for. */
  game: PlayableGameId | null
  /** What the account calls its owner. */
  nameOf: (token: string) => Promise<string | null>
  signInHref: string
}

export interface Page {
  desk: Desk
  start: () => Promise<void>
  setLocale: (locale: GamesLocale) => void
}

interface Caret {
  id: string
  from: number | null
  to: number | null
}

/** Where somebody is typing. */
function readCaret(): Caret | null {
  const el = document.activeElement
  const isField =
    el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
  if (el === null || el.id === '') return null
  return isField
    ? { id: el.id, from: el.selectionStart, to: el.selectionEnd }
    : { id: el.id, from: null, to: null }
}

function putCaret(caret: Caret | null): void {
  const el = caret === null ? null : document.getElementById(caret.id)
  if (caret === null || el === null || el === document.activeElement) return
  el.focus({ preventScroll: true })
  const isField =
    el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
  if (isField && caret.from !== null) {
    el.setSelectionRange(caret.from, caret.to ?? caret.from)
  }
}

function setValue(id: string, value: string): void {
  const el = document.getElementById(id)
  if (!(el instanceof HTMLInputElement) || el.value === value) return
  const at = el.selectionStart
  el.value = value
  if (el === document.activeElement) el.setSelectionRange(at, at)
}

const noFields = (): OpenFields => ({ hint: false, expl: false, hints: false })

export function mountCollectionsPage(host: PageHost): Page {
  let { locale } = host
  let c = collectionsCopy(locale)
  let filter: 'all' | PlayableGameId = host.game ?? 'all'
  /** Collections keep their places in the list while the page is open. */
  let order: string[] = []
  let openFields = noFields()
  let showsNotes = false
  let name = { token: '', text: NO_NAME }
  const drawn = { editor: '', turn: -1, form: '', formNo: -1 }

  const desk = openDesk({
    ...host,
    writePlace: (place) =>
      host.writePlace({ ...(place as object), caret: readCaret() }),
    shown: () => (filter === 'all' ? null : filter),
    paint: paintSoon,
    tell,
  })

  // ── Toast ──────────────────────────────────────────────────

  let toastTimer = 0
  let toastAct = (): void => {}

  function toast(text: string, label = '', act = (): void => {}): void {
    const el = byId('col-toast')
    toastAct = act
    el.innerHTML = ''
    const said = document.createElement('span')
    said.textContent = text
    el.appendChild(said)
    if (label !== '') {
      const button = document.createElement('div')
      button.innerHTML = buttonHtml('toast', label, { cls: 'is-sm' })
      el.appendChild(button)
    }
    el.hidden = false
    waitToast(label === '' ? TOAST_MS : UNDO_MS)
  }

  function waitToast(ms: number): void {
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => {
      const el = byId('col-toast')
      // Nobody loses the button they are about to press.
      if (el.contains(document.activeElement)) waitToast(UNDO_MS)
      else el.hidden = true
    }, ms)
  }

  /** Something was taken away: says so, and how to get it back. */
  function offerBack(text: string, bin: string | null): void {
    if (bin !== null) toast(text, c.bring, () => bring(bin))
  }

  function bring(bin: string): void {
    desk.work().bring(bin)
    desk.saveNow()
    paint()
  }

  function tell(notice: Notice): void {
    if (notice.kind === 'deleted') {
      offerBack(c.goneElsewhere(notice.title), notice.bin)
    } else if (notice.kind === 'revived') {
      toast(c.revived(notice.title))
    } else {
      toast(c.adopted(notice.count))
    }
  }

  // ── Painting ───────────────────────────────────────────────

  let isPressed = false
  let pressTimer = 0
  let isWanted = false
  let frame = 0

  /** With a finger on the page nothing moves away from under it. */
  function paintSoon(): void {
    if (isPressed) isWanted = true
    else if (frame === 0) {
      frame = window.requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }
  }

  function letGoIn(ms: number): void {
    window.clearTimeout(pressTimer)
    pressTimer = window.setTimeout(() => {
      isPressed = false
      if (isWanted) paintSoon()
    }, ms)
  }

  function press({ button }: MouseEvent): void {
    if (button !== 0) return
    isPressed = true
    letGoIn(PRESS_MS)
  }

  function paint(): void {
    isWanted = false
    const caret = readCaret()
    paintAccount()
    paintList()
    const open = desk.work().open()
    const editor = byId('col-editor')
    editor.setAttribute('aria-busy', String(desk.isOpening()))
    if (open !== null) {
      paintEditor(open)
    } else if (drawn.editor !== 'none' || desk.isOpening()) {
      editor.innerHTML = desk.isOpening() ? '' : emptyEditorHtml(c)
      drawn.editor = desk.isOpening() ? '' : 'none'
    }
    putCaret(caret)
  }

  function paintAccount(): void {
    const token = host.token()
    if (token !== name.token) {
      name = { token, text: NO_NAME }
      if (desk.who() === 'in') {
        void host.nameOf(token).then((text) => {
          if (text === null || name.token !== token) return
          name.text = text
          paintSoon()
        })
      }
    }
    const html = accountBarHtml(desk.who(), name.text, host.signInHref, c)
    patchHtml(byId('col-account-bar'), html)
  }

  function inOrder(all: Kept[]): Kept[] {
    const byKey: { [id: string]: Kept } = {}
    for (const kept of all) byKey[kept.id] = kept
    const added = all.filter((kept) => order.indexOf(kept.id) === -1)
    order = [...added.map((kept) => kept.id), ...order].filter(
      (id) => byKey[id] !== undefined,
    )
    return order.map((id) => byKey[id] as Kept)
  }

  function paintList(): void {
    const filters = [
      ['all', c.all],
      ['quiz', c.quiz],
      ['debate', c.debate],
    ] as const
    patchHtml(
      byId('col-filter-row'),
      filters
        .map(
          ([id, label]) =>
            `<button type="button" class="col-filter-btn ${filter === id ? 'is-on' : ''}" data-act="filter" data-id="${id}" aria-pressed="${String(filter === id)}">${label}</button>`,
        )
        .join(''),
    )
    const openId = desk.work().open()?.id
    const rows = inOrder(desk.work().all())
      .filter(({ doc }) => filter === 'all' || doc.gameId === filter)
      .map((kept) => {
        const standing = desk.standing(kept.id)
        const isOnlyHere =
          desk.who() !== 'out' &&
          desk.who() !== 'lan' &&
          standing !== 'saved' &&
          standing !== 'saving'
        return collectionRow(kept, kept.id === openId, isOnlyHere, c)
      })
    const none = {
      key: '',
      html: `<p class="col-empty">${c.noCollections}</p>`,
    }
    patchRows(byId('col-list'), rows.length === 0 ? [none] : rows)
    const gone = desk.vault().bin()
    paintBin(
      'col-bin',
      gone.filter((b) => b.entry === undefined && !isThere(b.col)),
    )
  }

  const isThere = (id: string): boolean => desk.vault().get(id)?.gone === false

  function paintBin(id: string, binned: Binned[]): void {
    const box = document.getElementById(id)
    const rows = box?.querySelector('div')
    if (box === null || rows === null || rows === undefined) return
    box.hidden = binned.length === 0
    const head = box.querySelector('summary')
    if (head !== null) head.textContent = c.bin(binned.length)
    patchRows(
      rows,
      binned.map((b) => binRow(b, c)),
    )
  }

  function paintEditor(open: Kept): void {
    const { id, doc } = open
    drawn.turn = desk.work().turn()
    const hasNotes = showsNotes || doc.description !== ''
    const key = `${id} ${locale} ${String(hasNotes)}`
    if (drawn.editor !== key) {
      byId('col-editor').innerHTML = editorHtml(doc, hasNotes, c)
      drawn.editor = key
      drawn.form = ''
    }
    setValue('col-title', doc.title)
    setValue('col-desc', doc.description)
    syncLanguages(doc.locale)
    const standing = desk.standing()
    patchHtml(byId('col-state'), stateHtml(standing, c))
    if (byId('col-state-aloud').textContent !== stateAloud(standing, c)) {
      setText('col-state-aloud', stateAloud(standing, c))
    }
    setText('col-count', countText(doc, MAX_PARTY_COLLECTION_ITEMS))
    patchHtml(byId('col-others'), othersHtml(open, c))
    paintForm(doc.gameId)
    paintEntries()
    paintBin(
      'col-entry-bin',
      desk
        .vault()
        .bin()
        .filter((b) => b.entry !== undefined && b.col === id),
    )
  }

  function paintForm(gameId: PlayableGameId): void {
    const work = desk.work()
    const { id, isNew, typed } = work.composer()
    if (drawn.formNo !== work.form()) {
      drawn.formNo = work.form()
      openFields = noFields()
    }
    const key = [drawn.formNo, typed.kind, JSON.stringify(openFields)].join(' ')
    if (drawn.form !== key) {
      byId('col-form').innerHTML = renderFields(gameId, typed, c, openFields)
      drawn.form = key
      sizeTextareas()
    }
    const ids = work.open()?.doc.entries.map((entry) => entry.id) ?? []
    const head = gameId === 'quiz' ? c.addQuiz : c.addDebate
    const n = ids.indexOf(id ?? '') + 1
    setText('col-form-head', isNew ? head : c.editEntry(n))
    const pair = id === null ? null : work.pairOf(id)
    const note = id === null || pair === null ? '' : pairNoteHtml(id, c)
    patchHtml(byId('col-form-note'), note)
    const back = isNew ? (id === null ? '' : c.discard) : c.cancel
    const cancel =
      back === ''
        ? ''
        : `<button type="button" class="lf-word-btn" data-act="cancel">${back}</button>`
    const label = isNew ? c.addEntry : c.done
    patchHtml(
      byId('col-form-foot'),
      cancel +
        buttonHtml('commit', label, { cls: 'is-primary col-commit-btn' }),
    )
  }

  function paintEntries(): void {
    const work = desk.work()
    const doc = work.open()?.doc
    if (doc === undefined) return
    const { id: inForm, isNew } = work.composer()
    const listed = work.listed()
    const rows: Row[] = listed.map((entry, at) =>
      entryRow(
        doc,
        entry,
        {
          n: doc.entries.indexOf(entry) + 1,
          isFull: work.isFull(),
          isFirst: at === 0,
          isLast: at === listed.length - 1,
          isEdited: !isNew && entry.id === inForm,
          isPair: work.pairOf(entry.id) !== null,
        },
        c,
      ),
    )
    const none = { key: '', html: `<p class="col-empty">${c.noEntries}</p>` }
    patchRows(byId('col-items-list'), rows.length === 0 ? [none] : rows)
  }

  function paintWords(): void {
    document.documentElement.lang = locale
    document.title = `${c.page} · MercuryPitch`
    setText('col-brand-sub', c.page)
    setText('col-back-games', c.allGames)
    setText('col-list-heading', c.listHead)
    setText('btn-new-quiz', c.newQuiz)
    setText('btn-new-debate', c.newDebate)
    setText('col-import-label-text', c.importFile)
  }

  // ── What somebody does ─────────────────────────────────────

  const gameOf = (): PlayableGameId => desk.work().open()?.doc.gameId ?? 'quiz'

  function goTo(field: TextField): void {
    document.getElementById(inputId(field))?.focus()
  }

  const goToFirst = (): void =>
    goTo(gameOf() === 'quiz' ? 'prompt' : 'statement')

  function create(gameId: PlayableGameId): void {
    desk.work().create(gameId, locale)
    if (filter !== 'all') filter = gameId
    openAnother()
    goToFirst()
  }

  /** Another collection is open now. */
  function openAnother(): void {
    showsNotes = false
    desk.saveNow()
    paint()
  }

  function commit(): void {
    const made = desk.work().finish()
    if (!made.ok) {
      showProblem(made.input, c.problem[made.problem])
      return
    }
    desk.saveNow()
    paint()
    goToFirst()
  }

  function cancel(): void {
    const { isNew } = desk.work().composer()
    const bin = desk.work().cancel()
    desk.saveNow()
    paint()
    offerBack(isNew ? c.discarded : c.changeUndone, bin)
  }

  function removeCollection(): void {
    const bin = desk.work().removeCollection()
    openAnother()
    offerBack(c.collectionGone, bin)
  }

  /** Does `act` on a question that goes with it, and offers it back. */
  function takeAway(bin: string | null): void {
    desk.saveNow()
    paint()
    offerBack(c.entryGone, bin)
  }

  function showMore(field: string): void {
    if (field !== 'hint' && field !== 'expl' && field !== 'hints') return
    openFields = { ...openFields, [field]: true }
    paint()
    goTo(field === 'hints' ? 'hintsA' : field)
  }

  function settleOther(id: string, isTaken: boolean): void {
    desk.work().settleOther(id, isTaken)
    desk.saveNow()
    paint()
  }

  function exportFile(): void {
    const doc = desk.work().open()?.doc
    if (doc === undefined) return
    const row = rowFromDoc(doc)
    const items = row.items as unknown as CollectionItem[]
    downloadText(row.title, serializeCollectionExport({ ...row, items }))
    const open = doc.entries.filter((entry) => entry.done === null).length
    if (open > 0) toast(c.leftOut(open))
  }

  function importText(raw: string): void {
    const read = parseCollectionImport(raw)
    const doc = read.ok ? docFromRow(read.draft) : null
    if (doc === null) {
      toast(read.ok ? '' : read.error)
      return
    }
    desk.work().add({ ...doc, traced: true })
    if (filter !== 'all') filter = doc.gameId
    openAnother()
    toast(c.imported(doc.entries.length))
  }

  const acts: { [act: string]: ((id: string) => void) | undefined } = {
    select(id) {
      if (desk.work().open()?.id === id) return
      desk.work().select(id)
      openAnother()
    },
    filter(id) {
      if (id === 'all' || id === 'quiz' || id === 'debate') filter = id
      paint()
    },
    locale(id) {
      desk.work().setField('locale', id === 'en' ? 'en' : 'hr')
      paint()
    },
    notes() {
      showsNotes = true
      paint()
      document.getElementById('col-desc')?.focus()
    },
    export: exportFile,
    'remove-collection': removeCollection,
    'take-other': (id) => settleOther(id, true),
    'keep-other': (id) => settleOther(id, false),
    kind(id) {
      if (isQuizKind(id)) desk.work().pickKind(id)
      paint()
    },
    correct(id) {
      desk.work().pickCorrect(Number(id))
      syncCorrect(Number(id))
    },
    more: showMore,
    commit,
    cancel,
    edit(id) {
      desk.work().edit(id)
      paint()
      document.querySelector('.col-composer')?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    },
    remove: (id) => takeAway(desk.work().remove(id)),
    'keep-only': (id) => takeAway(desk.work().keepOnly(id)),
    'keep-both'(id) {
      desk.work().keepBoth(id)
      paint()
    },
    up(id) {
      desk.work().move(id, -1)
      paint()
    },
    down(id) {
      desk.work().move(id, 1)
      paint()
    },
    bring,
    toast() {
      byId('col-toast').hidden = true
      toastAct()
    },
  }

  function onInput(target: EventTarget | null): void {
    const isField =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    if (!isField) return
    if (drawn.turn !== desk.work().turn()) {
      // This field still shows the collection that was open a moment ago.
      paint()
      return
    }
    if (target instanceof HTMLTextAreaElement) autoSizeTextarea(target)
    const { value } = target
    if (target.id === 'col-title') desk.work().setField('title', value)
    if (target.id === 'col-desc') desk.work().setField('description', value)
    const wanted = target.getAttribute('data-text')
    const field = TEXT_FIELDS.filter((name) => name === wanted)[0]
    if (field === undefined) return
    desk.work().type(field, value)
    syncLine(field, desk.work().composer().typed)
  }

  function bindTyping(): void {
    document.addEventListener('click', (event) => {
      const { target } = event
      const el = target instanceof Element ? target.closest('[data-act]') : null
      if (el === null) return
      acts[el.getAttribute('data-act') ?? '']?.(
        el.getAttribute('data-id') ?? '',
      )
    })
    byId('btn-new-quiz').addEventListener('click', () => create('quiz'))
    byId('btn-new-debate').addEventListener('click', () => create('debate'))
    const editor = byId('col-editor')
    editor.addEventListener('input', (event) => onInput(event.target))
    editor.addEventListener('focusout', () => desk.saveNow())
    bindFocusHighlight(editor)
    const message = byId('col-toast')
    message.addEventListener('mouseenter', () => {
      window.clearTimeout(toastTimer)
    })
    message.addEventListener('mouseleave', () => waitToast(TOAST_MS))
    byId('col-import-file').addEventListener('change', (event) => {
      const input = event.target as HTMLInputElement
      const file = input.files?.[0]
      if (file === undefined) return
      const reader = new FileReader()
      reader.onload = () => importText(String(reader.result))
      reader.readAsText(file)
      input.value = ''
    })
    let width = editor.clientWidth
    window.addEventListener('resize', () => {
      if (Math.abs(editor.clientWidth - width) < 1) return
      width = editor.clientWidth
      sizeTextareas()
    })
  }

  function bindPresence(): void {
    for (const event of ['pointerdown', 'touchstart', 'keydown']) {
      document.addEventListener(event, () => desk.used(), true)
    }
    document.addEventListener('pointerdown', press, true)
    for (const event of ['pointerup', 'pointercancel']) {
      // The click comes after the finger has left.
      document.addEventListener(event, () => letGoIn(50), true)
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') desk.hide()
      else desk.wake()
    })
    // A phone may end the page after any of these without another word.
    window.addEventListener('pagehide', () => desk.hide())
    document.addEventListener('freeze', () => desk.hide())
    for (const event of ['pageshow', 'focus', 'online']) {
      window.addEventListener(event, () => {
        if (document.visibilityState === 'hidden') return
        if (name.text === NO_NAME) name.token = ''
        desk.wake()
      })
    }
    window.addEventListener('storage', (event) => {
      if (event.key === 'mp:authToken') desk.wake()
    })
    window.addEventListener('beforeunload', (event) => {
      if (!desk.isLosing()) return
      event.preventDefault()
      event.returnValue = ''
    })
  }

  return {
    desk,
    async start() {
      paintWords()
      bindTyping()
      const place = host.readPlace() as { caret?: Caret | null } | null
      const started = desk.start()
      paint()
      if (desk.work().open() !== null) putCaret(place?.caret ?? null)
      bindPresence()
      await started
    },
    setLocale(next) {
      locale = next
      c = collectionsCopy(locale)
      drawn.editor = ''
      paintWords()
      paint()
    },
  }
}
