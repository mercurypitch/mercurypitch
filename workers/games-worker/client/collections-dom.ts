// ============================================================
// Collections DOM — the parts around the form, and changing them in place
// ============================================================
//
// Another device may change a list while a finger is on one of its buttons. So
// rows are changed one by one and keep their elements: only what says something
// else is written again.

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { GamesLocale } from '../src/i18n'
import type { CollectionsCopy } from './collections-copy'
import { collectionsCopy } from './collections-copy'
import type { Standing, Who } from './collections-desk'
import type { CollectionDoc } from './collections-doc'
import type { Entry } from './collections-entries'
import { summarize } from './collections-form'
import type { Binned, Kept } from './collections-vault'
import { otherKey, undecided } from './collections-vault'
import type { MobileMenuOptions } from './mobile-menu'

// ── Changing in place ────────────────────────────────────────

const written = new WeakMap<Element, string>()

/** Writes an element's content unless it says that already. */
export function patchHtml(el: Element, html: string): void {
  if (written.get(el) === html) return
  written.set(el, html)
  el.innerHTML = html
}

export interface Row {
  key: string
  html: string
  cls?: string
}

/** What has the focus in a row, so that it has it again in the changed one. */
function holdFocus(box: Element): () => void {
  const focused = document.activeElement
  let row = focused
  while (row !== null && row.parentElement !== box) row = row.parentElement
  if (focused === null || row === null) return () => {}
  const act = focused.getAttribute('data-act') ?? ''
  const at = [].indexOf.call(box.children, row as never)
  return () => {
    if (box.contains(document.activeElement)) return
    // A row that went leaves the focus to the one in its place.
    const last = box.lastElementChild
    const now = box.contains(row) ? row : (box.children[at] ?? last)
    const same = now?.querySelector(`[data-act="${act}"]:not(:disabled)`)
    const next = now === row ? same : null
    const el = next ?? now?.querySelector('button:not(:disabled)')
    if (el instanceof HTMLElement) el.focus({ preventScroll: true })
  }
}

/** Makes the children of `box` say `rows`. */
export function patchRows(box: Element, rows: readonly Row[]): void {
  const giveFocusBack = holdFocus(box)
  const there: { [key: string]: Element } = {}
  for (
    let el = box.firstElementChild;
    el !== null;
    el = el.nextElementSibling
  ) {
    there[el.getAttribute('data-key') ?? ''] = el
  }
  let next = box.firstElementChild
  for (const { key, html, cls = '' } of rows) {
    let el = there[key]
    if (el === undefined) {
      el = document.createElement('div')
      el.setAttribute('data-key', key)
    }
    patchHtml(el, html)
    if (el.className !== cls) el.className = cls
    if (el === next) next = next.nextElementSibling
    else box.insertBefore(el, next)
  }
  while (next !== null) {
    const rest: Element = next
    next = next.nextElementSibling
    box.removeChild(rest)
  }
  giveFocusBack()
}

// ── Small pieces ─────────────────────────────────────────────

/** A button: what it does, to what, and what it says. */
export function buttonHtml(
  act: string,
  label: string,
  { id = '', cls = '', more = '' } = {},
): string {
  return `<button type="button" class="col-btn ${cls}" data-act="${act}" data-id="${escapeHtml(id)}" ${more}>${escapeHtml(label)}</button>`
}

const CLOUD_OFF =
  '<svg class="col-state-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M9.3 6.3A6 6 0 0 1 17.6 10h.4a4 4 0 0 1 2.6 7M17 18H7a4.5 4.5 0 0 1-1-8.9"/></svg>'
const WARNING =
  '<svg class="col-state-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.4v.1"/></svg>'
const DOTS =
  '<svg class="col-state-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
const CHECK = partyIconSvg('check', 'col-state-ic')

interface StateLook {
  tone: 'ok' | 'quiet' | 'warn' | 'bad'
  icon: string
  text: keyof Pick<
    CollectionsCopy,
    'saved' | 'saving' | 'device' | 'offline' | 'refused' | 'lost'
  >
}

const STATES: { [state in Exclude<Standing, 'none'>]: StateLook } = {
  saved: { tone: 'ok', icon: CHECK, text: 'saved' },
  saving: { tone: 'quiet', icon: DOTS, text: 'saving' },
  device: { tone: 'ok', icon: CHECK, text: 'device' },
  offline: { tone: 'warn', icon: CLOUD_OFF, text: 'offline' },
  waiting: { tone: 'quiet', icon: CHECK, text: 'device' },
  signin: { tone: 'warn', icon: WARNING, text: 'device' },
  refused: { tone: 'warn', icon: WARNING, text: 'refused' },
  lost: { tone: 'bad', icon: WARNING, text: 'lost' },
}

/** One word for where the last text is. */
export function stateHtml(standing: Standing, c: CollectionsCopy): string {
  if (standing === 'none') return ''
  const { tone, icon, text } = STATES[standing]
  return `<span class="col-state is-${tone}">${icon}<span>${escapeHtml(c[text])}</span></span>`
}

/** What a screen reader says by itself: only what somebody has to know. */
export function stateAloud(standing: Standing, c: CollectionsCopy): string {
  if (standing === 'none') return ''
  const { tone, text } = STATES[standing]
  return tone === 'warn' || tone === 'bad' ? c[text] : ''
}

// ── Account ──────────────────────────────────────────────────

const linkHtml = (href: string, label: string, cls = ''): string =>
  `<a class="col-btn ${cls}" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`

const barHtml = (head: string, sub: string, action: string): string => `
  <div class="col-account-meta">
    <strong>${head}</strong>
    ${sub === '' ? '' : `<span>${escapeHtml(sub)}</span>`}
  </div>
  ${action === '' ? '' : `<div class="col-account-actions">${action}</div>`}`

export function accountBarHtml(
  who: Who,
  name: string,
  signInHref: string,
  c: CollectionsCopy,
): string {
  if (who === 'lan') return barHtml(escapeHtml(c.lanHead), c.lanSub, '')
  if (who === 'out') {
    const signIn = linkHtml(signInHref, c.signInBtn, 'is-primary')
    return barHtml(escapeHtml(c.outHead), '', signIn)
  }
  if (who === 'expired') {
    const signIn = linkHtml(signInHref, c.signInAgain, 'is-primary')
    return barHtml(escapeHtml(c.expiredHead), '', signIn)
  }
  const head = `<span class="col-acct-dot" aria-hidden="true"></span>${escapeHtml(name)}`
  const account = linkHtml('/#/settings/account', c.accountBtn, 'is-sm')
  return barHtml(head, '', account)
}

// ── Collections ──────────────────────────────────────────────

const finished = (doc: CollectionDoc): number =>
  doc.entries.filter((entry) => entry.done !== null).length

const nameOf = (doc: CollectionDoc, c: CollectionsCopy): string =>
  doc.title.trim() === ''
    ? doc.gameId === 'quiz'
      ? c.quizGame
      : c.debateGame
    : doc.title

/** One row of the list of collections. */
export function collectionRow(
  { id, doc }: Kept,
  isOpen: boolean,
  isOnlyHere: boolean,
  c: CollectionsCopy,
): Row {
  const meta = [
    doc.gameId === 'quiz' ? c.quizGame : c.debateGame,
    String(finished(doc)),
    doc.locale.toUpperCase(),
  ]
  if (isOnlyHere) meta.push(c.onlyHere)
  return {
    key: id,
    html: `
      <button type="button" class="col-card ${isOpen ? 'is-selected' : ''}" data-act="select" data-id="${escapeHtml(id)}" aria-current="${String(isOpen)}">
        <span class="col-card-title">${escapeHtml(nameOf(doc, c))}</span>
        <span class="col-card-meta">${escapeHtml(meta.join(' · '))}</span>
      </button>`,
  }
}

export function countText(doc: CollectionDoc, max: number): string {
  return `${finished(doc)} / ${max}`
}

/** Everything of an open collection that stays while somebody writes in it. */
export function editorHtml(
  doc: CollectionDoc,
  hasNotes: boolean,
  c: CollectionsCopy,
): string {
  const limits = PARTY_PACK_TEXT_LIMITS
  const notes = hasNotes
    ? `<input id="col-desc" class="lf-input col-desc-input" type="text" autocomplete="off" maxlength="${limits.description}" value="${escapeHtml(doc.description)}" placeholder="${escapeHtml(c.notesPh)}" aria-label="${escapeHtml(c.notesPh)}" />`
    : `<button type="button" class="lf-chip is-compact" data-act="notes">+ ${escapeHtml(c.addNotes)}</button>`
  const languages = (['hr', 'en'] as const).map((locale) => {
    const isOn = doc.locale === locale
    return `<button type="button" role="radio" class="col-lang-seg ${isOn ? 'is-on' : ''}" data-act="locale" data-id="${locale}" aria-checked="${String(isOn)}">${locale.toUpperCase()}</button>`
  })
  return `
    <div class="col-meta-header">
      <div class="col-meta-main">
        <input id="col-title" class="col-title-edit" type="text" autocomplete="off" maxlength="${limits.title}" value="${escapeHtml(doc.title)}" placeholder="${escapeHtml(c.namePh)}" aria-label="${escapeHtml(c.namePh)}" />
        <div id="col-languages" class="col-lang-track" role="radiogroup" aria-label="${escapeHtml(c.language)}">${languages.join('')}</div>
      </div>
      <div class="col-state-row">
        <span id="col-state"></span>
        <span id="col-count" class="col-count"></span>
      </div>
      <div id="col-others"></div>
      <div class="col-meta-notes">${notes}</div>
      <div class="col-btn-row col-head-actions">
        ${buttonHtml('export', c.exportBtn)}
        ${buttonHtml('remove-collection', c.deleteBtn, { cls: 'is-danger' })}
      </div>
    </div>
    <div class="col-composer">
      <div class="col-composer-head"><h3 id="col-form-head"></h3></div>
      <div id="col-form-note"></div>
      <div id="col-form"></div>
      <div id="col-form-foot" class="col-composer-foot"></div>
    </div>
    <div class="col-items-head"><h3>${escapeHtml(c.entries)}</h3></div>
    <div id="col-items-list"></div>
    <details id="col-entry-bin" class="col-bin" hidden><summary></summary><div></div></details>`
}

export function emptyEditorHtml(c: CollectionsCopy): string {
  return `<div class="col-empty"><h2>${escapeHtml(c.emptyHead)}</h2></div>`
}

export function syncLanguages(locale: GamesLocale): void {
  const buttons = document.querySelectorAll('#col-languages button')
  for (let i = 0; i < buttons.length; i += 1) {
    const isOn = buttons[i]?.getAttribute('data-id') === locale
    buttons[i]?.classList.toggle('is-on', isOn)
    buttons[i]?.setAttribute('aria-checked', String(isOn))
  }
}

/** The names and the notes other devices wrote at the same time. */
export function othersHtml(kept: Kept, c: CollectionsCopy): string {
  const notes = undecided(kept).map((other) => {
    const { says, take, keep } = c.other[other.field]
    const button = { id: otherKey(other), cls: 'is-sm' }
    return `
    <div class="col-note">
      <span>${escapeHtml(says(other.text))}</span>
      <span class="col-btn-row">
        ${buttonHtml('take-other', take, button)}
        ${buttonHtml('keep-other', keep, button)}
      </span>
    </div>`
  })
  return notes.join('')
}

// ── Questions ────────────────────────────────────────────────

const pairHtml = (id: string, c: CollectionsCopy): string =>
  buttonHtml('keep-only', c.keepOnly, { id, cls: 'is-sm' }) +
  buttonHtml('keep-both', c.keepBoth, { id, cls: 'is-sm' })

export function pairNoteHtml(id: string, c: CollectionsCopy): string {
  return `
    <div class="col-note">
      <span>${escapeHtml(c.twoPlaces)}</span>
      <span class="col-btn-row">${pairHtml(id, c)}</span>
    </div>`
}

export interface EntryPlace {
  /** Its number in the whole collection. */
  n: number
  isFull: boolean
  isFirst: boolean
  isLast: boolean
  isEdited: boolean
  isPair: boolean
}

/** One row of the list of questions. */
export function entryRow(
  doc: CollectionDoc,
  entry: Entry,
  place: EntryPlace,
  c: CollectionsCopy,
): Row {
  const { id } = entry
  const { gameId, locale } = doc
  const { badge, title, sub, tag } = summarize(gameId, locale, entry, place, c)
  const tags = [tag, place.isPair ? c.twoVersions : '']
    .filter((text) => text !== '')
    .map((text) => `<span class="col-item-tag">${escapeHtml(text)}</span>`)
  const arrow = (act: 'up' | 'down', isOff: boolean): string =>
    `<button type="button" class="col-btn is-sm" data-act="${act}" data-id="${escapeHtml(id)}" ${isOff ? 'disabled' : ''} aria-label="${escapeHtml(c[act])}">${act === 'up' ? '&#8593;' : '&#8595;'}</button>`
  return {
    key: id,
    cls: `col-item-card ${place.isEdited ? 'is-editing' : ''}`,
    html: `
      <div class="col-item-body">
        <span class="col-item-badge">${escapeHtml(badge)}</span>${tags.join('')}
        <div class="col-item-title">${escapeHtml(title)}</div>
        <div class="col-item-sub">${escapeHtml(sub)}</div>
        ${place.isPair ? `<div class="col-btn-row">${pairHtml(id, c)}</div>` : ''}
      </div>
      <div class="col-item-acts">
        ${arrow('up', place.isFirst)}
        ${arrow('down', place.isLast)}
        ${buttonHtml('edit', c.edit, { id, cls: 'is-sm' })}
        ${buttonHtml('remove', c.remove, { id, cls: 'is-sm is-danger' })}
      </div>`,
  }
}

/** One row of what was taken away. */
export function binRow({ id, doc, entry }: Binned, c: CollectionsCopy): Row {
  const place = { n: 1, isFull: false }
  const name =
    entry === undefined
      ? nameOf(doc, c)
      : summarize(doc.gameId, doc.locale, entry, place, c).title
  return {
    key: id,
    cls: 'col-bin-row',
    html: `<span>${escapeHtml(name)}</span>${buttonHtml('bring', c.restore, { id, cls: 'is-sm' })}`,
  }
}

// ── Around the page ──────────────────────────────────────────

export function autoSizeTextarea(el: HTMLTextAreaElement): void {
  el.style.height = 'auto'
  el.style.height = `${Math.max(36, el.scrollHeight)}px`
}

export function sizeTextareas(): void {
  const areas = document.querySelectorAll<HTMLTextAreaElement>(
    '#col-editor textarea',
  )
  for (let i = 0; i < areas.length; i += 1) {
    const area = areas[i]
    if (area !== undefined) autoSizeTextarea(area)
  }
}

export function bindFocusHighlight(editor: HTMLElement): void {
  const clearFocus = (): void => {
    const lines = editor.querySelectorAll('.lf-line.is-focus')
    for (let i = 0; i < lines.length; i += 1) {
      lines[i]?.classList.remove('is-focus')
    }
  }
  editor.addEventListener('focusin', (event) => {
    clearFocus()
    if (!(event.target instanceof Element)) return
    event.target.closest('.lf-line')?.classList.add('is-focus')
  })
  editor.addEventListener('focusout', () => {
    window.setTimeout(() => {
      if (!editor.contains(document.activeElement)) clearFocus()
    }, 0)
  })
}

export function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(
    new Blob([text], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  link.href = url
  link.download = `${slug === '' ? 'collection' : slug}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function mobileMenu(
  locale: GamesLocale,
  onOpenGuide: () => void,
): MobileMenuOptions {
  const en = locale === 'en'
  const c = collectionsCopy(locale)
  return {
    sectionTitle: c.page,
    locale,
    items: [
      {
        id: 'games',
        icon: 'games',
        label: c.allGames,
        sub: en ? 'Back to Party Games hub' : 'Povratak na izbor igara',
        href: '/games',
      },
      {
        id: 'join',
        icon: 'phone',
        label: en ? 'Join from phone' : 'Pridruži se s mobitela',
        sub: en
          ? 'Enter a TV room code or scan QR'
          : 'Upiši kod s TV-a ili skeniraj QR',
        href: '/games/join',
        emphasis: true,
      },
      {
        id: 'guide',
        icon: 'guide',
        label: en ? 'Guide & settings' : 'Pravila i postavke',
        sub: en
          ? 'Rules, language & content packs'
          : 'Pravila, jezik i paketi pitanja',
        onSelect: onOpenGuide,
      },
    ],
  }
}
