// ============================================================
// Phone host sheet — load saved collections, type own questions and prompts
// ============================================================
//
// Lives outside the lobby body, so a room update never wipes a half-typed field.
// The list under the form follows the room; the form is drawn once.

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { GamesClientMessage, PublicRoomState } from '../src/protocol'
import { loginReturnUrl } from './collections-store'
import { redrawKeepingFocus } from './guest-chrome'
import { canSignInForCollections, hostCollectionsFor, loadCollectionMessage, refreshHostCollections, } from './guest-collections'
import { itemsText, ownItemsTitle, selectionOf } from './pack-selection'

/** `own-add` opens with the cursor in the form, `own-list` shows what is there. */
export type PackSheetView = 'collections' | 'own-add' | 'own-list'

export interface PackSheetHost {
  /** The room while this phone may set it up, otherwise null. */
  room: () => PublicRoomState | null
  send: (msg: GamesClientMessage) => void
  showToast: (text: string) => void
}

const ADD_WAIT_MS = 3_000

const COPY = {
  hr: {
    collections: 'Moje kolekcije',
    done: 'Gotovo',
    loading: 'Učitavam kolekcije',
    empty: 'Još nema kolekcija za ovu igru',
    noItems: 'Prazna',
    signIn: 'Prijavi se za kolekcije sa svog računa',
    signInBtn: 'Prijava',
    edit: 'Uredi kolekcije',
    remove: 'Ukloni',
    question: 'Pitanje',
    answer: 'Točan odgovor',
    answerPh: 'Varijante odvoji zarezom',
    wrong: 'Krivi odgovori',
    wrongPh: 'Odvoji ih znakom ; ili ostavi prazno',
    hint: 'Hint',
    hintPh: 'Opcionalno',
    statement: 'Tvrdnja',
    shortQuestion: 'Upiši pitanje od barem 6 znakova.',
    noAnswer: 'Upiši točan odgovor.',
    shortStatement: 'Upiši tvrdnju od barem 6 znakova.',
  },
  en: {
    collections: 'My collections',
    done: 'Done',
    loading: 'Loading collections',
    empty: 'No collections for this game yet',
    noItems: 'Empty',
    signIn: 'Sign in for the collections in your account',
    signInBtn: 'Sign in',
    edit: 'Edit collections',
    remove: 'Remove',
    question: 'Question',
    answer: 'Correct answer',
    answerPh: 'Separate variants with commas',
    wrong: 'Wrong answers',
    wrongPh: 'Separate them with ; or leave this empty',
    hint: 'Hint',
    hintPh: 'Optional',
    statement: 'Prompt',
    shortQuestion: 'Enter a question of at least 6 characters.',
    noAnswer: 'Enter the correct answer.',
    shortStatement: 'Enter a prompt of at least 6 characters.',
  },
} as const

type SheetCopy = (typeof COPY)[GamesLocale]

let host: PackSheetHost | null = null
let overlay: HTMLElement | null = null
let view: PackSheetView | null = null
let listHtml = ''
/** Own items in the room when the form was sent, or null when nothing is on its way. */
let countBeforeAdd: number | null = null
let addTimer = 0

export function bindPackSheet(sheetHost: PackSheetHost): void {
  host = sheetHost
}

function ownItemsOf(room: PublicRoomState): { id: string; text: string }[] {
  return room.gameId === 'quiz'
    ? room.quizConfig.customQuestions.map((q) => ({ id: q.id, text: q.prompt }))
    : room.debateConfig.customPrompts.map((p) => ({
        id: p.id,
        text: p.statement,
      }))
}

function renderCollections(room: PublicRoomState, c: SheetCopy): string {
  const collections = hostCollectionsFor(room.gameId)
  const loaded = (selectionOf(room).customCollections ?? []).map((x) => x.id)
  if (collections === null) return `<p class="sheet-note">${c.loading}</p>`
  const rows = collections
    .map((col) => {
      const isOn = loaded.indexOf(col.id) !== -1
      const count = col.items.length
      const amount =
        count === 0 ? c.noItems : itemsText(count, room.gameId, room.locale)
      const language =
        col.locale === room.contentPack ? '' : ` · ${col.locale.toUpperCase()}`
      return `
        <li class="pick-item">
          <button type="button" class="pick-row${isOn ? ' is-on' : ''}" role="checkbox" aria-checked="${String(isOn)}" data-sheet-load="${escapeHtml(col.id)}"${count === 0 ? ' disabled' : ''}>
            <span class="pick-check" aria-hidden="true">${partyIconSvg('check')}</span>
            <span class="pick-name">${escapeHtml(col.title)}</span>
            <span class="pick-meta">${escapeHtml(amount + language)}</span>
          </button>
        </li>`
    })
    .join('')
  const signIn = canSignInForCollections()
    ? `<p class="sheet-note"><span>${c.signIn}</span><a class="pick-pill" href="${escapeHtml(loginReturnUrl(window.location.pathname))}">${c.signInBtn}</a></p>`
    : ''
  const list =
    rows === ''
      ? `<p class="sheet-note">${c.empty}</p>`
      : `<ul class="pick-list">${rows}</ul>`
  return `${signIn}${list}
    <a class="secondary" href="/games/collections?game=${room.gameId}" target="_blank" rel="noopener">${c.edit}</a>`
}

function renderOwnItems(room: PublicRoomState, c: SheetCopy): string {
  const rows = ownItemsOf(room)
    .map(
      (item) => `
      <li class="pick-item">
        <span class="pick-text">${escapeHtml(item.text)}</span>
        <button type="button" class="pick-side" data-sheet-remove="${escapeHtml(item.id)}" aria-label="${escapeHtml(`${c.remove}: ${item.text}`)}">${partyIconSvg('close')}</button>
      </li>`,
    )
    .join('')
  return rows === '' ? '' : `<ul class="pick-list">${rows}</ul>`
}

function field(
  id: string,
  label: string,
  maxLength: number,
  placeholder = '',
): string {
  return `
    <label class="sheet-field" for="${id}"><span>${label}</span>
      <input id="${id}" type="text" maxlength="${maxLength}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" />
    </label>`
}

function renderForm(room: PublicRoomState, c: SheetCopy): string {
  const copy = copyForLocale(room.locale)
  const isQuiz = room.gameId === 'quiz'
  const limits = PARTY_PACK_TEXT_LIMITS
  const longField = (label: string, max: number, placeholder: string) => `
    <label class="sheet-field" for="own-text"><span>${label}</span>
      <textarea id="own-text" rows="2" maxlength="${max}" placeholder="${escapeHtml(placeholder)}"></textarea>
    </label>`
  const fields = isQuiz
    ? longField(
        c.question,
        limits.quizPrompt,
        copy.quiz.customPromptPlaceholder,
      ) +
      field('own-answer', c.answer, limits.quizAnswerText, c.answerPh) +
      field('own-wrong', c.wrong, limits.quizOption * 3, c.wrongPh) +
      field('own-hint', c.hint, limits.quizHint, c.hintPh)
    : longField(
        c.statement,
        limits.debateStatement,
        copy.debate.customPromptPlaceholder,
      ) +
      field('own-stance-a', copy.debate.stanceALabel, limits.debateStance) +
      field('own-stance-b', copy.debate.stanceBLabel, limits.debateStance)
  return `
    <form id="own-form" class="sheet-form">
      ${fields}
      <button type="submit" class="primary">${isQuiz ? copy.quiz.addCustomQuestion : copy.debate.addCustomPrompt}</button>
    </form>`
}

function fieldEl(id: string): HTMLInputElement | HTMLTextAreaElement | null {
  const el = document.getElementById(id)
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
    ? el
    : null
}

function valueOf(id: string): string {
  return (fieldEl(id)?.value ?? '').trim()
}

/** Builds the message for the typed question, or returns what is missing. */
function quizMessageFromForm(c: SheetCopy): GamesClientMessage | string {
  const prompt = valueOf('own-text')
  const answer = valueOf('own-answer')
  const hint = valueOf('own-hint')
  if (prompt.length < 6) return c.shortQuestion
  if (answer === '') return c.noAnswer
  const wrong = valueOf('own-wrong')
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s !== '')
    .slice(0, 3)
  if (wrong.length === 0) {
    return {
      t: 'addCustomQuizQuestion',
      kind: 'type',
      prompt,
      answerText: answer,
      hint,
    }
  }
  const correctIndex = Math.floor(Math.random() * (wrong.length + 1))
  const options = [
    ...wrong.slice(0, correctIndex),
    answer,
    ...wrong.slice(correctIndex),
  ]
  return {
    t: 'addCustomQuizQuestion',
    kind: 'choice',
    prompt,
    options,
    correctIndex,
    hint,
  }
}

function debateMessageFromForm(c: SheetCopy): GamesClientMessage | string {
  const statement = valueOf('own-text')
  if (statement.length < 6) return c.shortStatement
  return {
    t: 'addCustomPrompt',
    statement,
    stanceA: valueOf('own-stance-a'),
    stanceB: valueOf('own-stance-b'),
  }
}

/** Lets the form be sent again; the fields empty only when the item arrived. */
export function endPendingAdd(wasAdded = false): void {
  window.clearTimeout(addTimer)
  countBeforeAdd = null
  if (!wasAdded) return
  const form = document.getElementById('own-form')
  if (!(form instanceof HTMLFormElement)) return
  form.reset()
  if (form.contains(document.activeElement)) fieldEl('own-text')?.focus()
}

function submitForm(): void {
  const room = host?.room() ?? null
  if (host === null || room === null || countBeforeAdd !== null) return
  const c = COPY[room.locale]
  const msg =
    room.gameId === 'quiz' ? quizMessageFromForm(c) : debateMessageFromForm(c)
  if (typeof msg === 'string') {
    host.showToast(msg)
    return
  }
  countBeforeAdd = ownItemsOf(room).length
  addTimer = window.setTimeout(() => endPendingAdd(), ADD_WAIT_MS)
  host.send(msg)
}

function handleSheetClick(target: Element): void {
  const room = host?.room() ?? null
  if (host === null || room === null) return
  const isQuiz = room.gameId === 'quiz'
  const loadId = target
    .closest('[data-sheet-load]')
    ?.getAttribute('data-sheet-load')
  const removeId = target
    .closest('[data-sheet-remove]')
    ?.getAttribute('data-sheet-remove')
  if (typeof removeId === 'string') {
    host.send(
      isQuiz
        ? { t: 'removeCustomQuizQuestion', questionId: removeId }
        : { t: 'removeCustomPrompt', promptId: removeId },
    )
    return
  }
  if (typeof loadId !== 'string') return
  const isLoaded = (selectionOf(room).customCollections ?? []).some(
    (x) => x.id === loadId,
  )
  const collection = (hostCollectionsFor(room.gameId) ?? []).find(
    (x) => x.id === loadId,
  )
  if (isLoaded) {
    host.send(
      isQuiz
        ? { t: 'clearCustomQuizCollection', collectionId: loadId }
        : { t: 'clearCustomDebateCollection', collectionId: loadId },
    )
  } else if (collection !== undefined) {
    host.send(loadCollectionMessage(collection))
  }
}

export function closePackSheet(): void {
  if (view === null) return
  const act = view
  view = null
  endPendingAdd()
  if (overlay !== null) overlay.hidden = true
  document.body.classList.remove('has-sheet')
  document
    .querySelector<HTMLElement>(`[data-src-act="${act}"]`)
    ?.focus({ preventScroll: true })
}

/** Keeps Tab inside the open sheet and closes it on Escape. */
function handleSheetKey(event: KeyboardEvent): void {
  if (view === null || overlay === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closePackSheet()
    return
  }
  if (event.key !== 'Tab') return
  const stops = overlay.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input, textarea',
  )
  const first = stops[0]
  const last = stops[stops.length - 1]
  const active = document.activeElement
  const isInside = overlay.contains(active)
  if (event.shiftKey && (active === first || !isInside)) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && (active === last || !isInside)) {
    event.preventDefault()
    first?.focus()
  }
}

function mountOverlay(): HTMLElement {
  const el = document.createElement('div')
  el.className = 'sheet-backdrop'
  el.addEventListener('click', (event) => {
    const { target } = event
    if (!(target instanceof Element)) return
    if (target === el || target.closest('[data-sheet-close]') !== null) {
      closePackSheet()
    } else {
      handleSheetClick(target)
    }
  })
  el.addEventListener('submit', (event) => {
    event.preventDefault()
    submitForm()
  })
  document.addEventListener('keydown', handleSheetKey)
  document.body.appendChild(el)
  return el
}

/** Redraws the list after a room or collections update; closes when hosting ends. */
export function updatePackSheet(): void {
  if (view === null) return
  const room = host?.room() ?? null
  const isOtherGame = overlay?.getAttribute('data-game') !== room?.gameId
  if (room === null || isOtherGame) {
    closePackSheet()
    return
  }
  if (countBeforeAdd !== null && ownItemsOf(room).length > countBeforeAdd) {
    endPendingAdd(true)
  }
  const c = COPY[room.locale]
  const html =
    view === 'collections'
      ? renderCollections(room, c)
      : renderOwnItems(room, c)
  const list = document.getElementById('sheet-list')
  if (list === null || html === listHtml) return
  listHtml = html
  redrawKeepingFocus(list, html)
}

export function openPackSheet(nextView: PackSheetView): void {
  const room = host?.room() ?? null
  if (room === null) return
  const c = COPY[room.locale]
  const isCollections = nextView === 'collections'
  overlay = overlay ?? mountOverlay()
  overlay.className = `sheet-backdrop${isCollections ? '' : ' has-form'}`
  view = nextView
  listHtml = ''
  overlay.setAttribute('data-game', room.gameId)
  overlay.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head">
        <h2 id="sheet-title">${isCollections ? c.collections : ownItemsTitle(room.gameId, room.locale)}</h2>
        <button type="button" class="pick-pill" data-sheet-close>${c.done}</button>
      </div>
      <div class="sheet-body">
        ${isCollections ? '' : renderForm(room, c)}
        <div id="sheet-list"></div>
      </div>
    </div>`
  overlay.hidden = false
  document.body.classList.add('has-sheet')
  updatePackSheet()
  if (isCollections) refreshHostCollections(true)
  const focusTarget =
    nextView === 'own-add'
      ? fieldEl('own-text')
      : overlay.querySelector<HTMLElement>('[data-sheet-close]')
  focusTarget?.focus({ preventScroll: true })
}
