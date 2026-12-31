// ============================================================
// Custom Collection Maker — LineForm DOM helpers (inline errors, focus, wire state)
// ============================================================

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import type { MobileMenuOptions } from './mobile-menu'
import { escapeHtml } from '../../party-shared/client/dom'
import type { GamesLocale } from '../src/i18n'
import type { ComposerFieldKey } from './collections-form'
import { ERROR_GLYPH_SVG } from './collections-form'
import type { AccountIdentity, PartyCollection } from './collections-store'
import { loginReturnUrl, readLocalCollections, serializeCollectionExport, } from './collections-store'

export const COL_UI = {
  hr: {
    lanHead: 'Lokalni LAN način',
    lanSub: 'Kolekcije se spremaju u ovaj preglednik dok radiš lokalno.',
    signedPrefix: 'Prijavljen kao',
    signedSub: 'Kolekcije su privatne i sinkroniziraju se na tvojim uređajima.',
    accountBtn: 'Račun',
    syncLocal: (n: number) => `Sinkroniziraj lokalne (${n})`,
    anonHead: 'Lokalni način rada (bez prijave)',
    anonSub:
      'Stavke se automatski spremaju u ovaj preglednik. Izvezi JSON za dijeljenje ili se prijavi za sinkronizaciju.',
    signInBtn: 'Prijavi se za sinkronizaciju',
    emptyHead: 'Odaberi ili napravi kolekciju',
    emptySub:
      'Složi privatni pub kviz ili vlastite debate, uredi bilo koju stavku naknadno i učitaj sve jednim dodirom u TV sobu.',
    saveDirty: 'Spremi promjene *',
    saveClean: 'Spremi kolekciju',
    exportBtn: 'Izvezi JSON',
    delBtn: 'Obriši',
    delConfirm: 'Potvrdi brisanje',
    namePh: 'Naziv kolekcije (npr. Petak pub kviz #1)',
    errTitle: 'Upiši naziv kolekcije prije spremanja.',
    addNotesChip: 'Dodaj bilješku',
    notesPh: 'Kratki opis ili bilješka (opcionalno)',
    editEntry: (n: number) => `Uređivanje stavke #${n}`,
    addQuiz: 'Novo pitanje',
    addDebate: 'Nova tema debate',
    updateEntry: 'Spremi izmjenu',
    addEntry: 'Dodaj u kolekciju',
    cancelEdit: 'Odustani',
    entries: 'Stavke',
  },
  en: {
    lanHead: 'Local LAN mode',
    lanSub: 'Collections are stored in this browser while running locally.',
    signedPrefix: 'Signed in as',
    signedSub: 'Collections stay private and sync across your devices.',
    accountBtn: 'Account',
    syncLocal: (n: number) => `Sync ${n} local draft(s)`,
    anonHead: 'Local mode (no sign-in needed)',
    anonSub:
      'Entries auto-save in this browser. Export JSON to share, or sign in to sync across devices.',
    signInBtn: 'Sign in to sync',
    emptyHead: 'Pick or create a collection',
    emptySub:
      'Build private pub-quiz rounds or custom debate decks, edit any entry anytime, and load them straight into a live TV lobby.',
    saveDirty: 'Save changes *',
    saveClean: 'Save collection',
    exportBtn: 'Export JSON',
    delBtn: 'Delete',
    delConfirm: 'Click again to delete',
    namePh: 'Collection name (e.g. Friday Pub Quiz #1)',
    errTitle: 'Give this collection a name before saving.',
    addNotesChip: 'Add notes',
    notesPh: 'Short notes or description (optional)',
    editEntry: (n: number) => `Editing entry #${n}`,
    addQuiz: 'New question',
    addDebate: 'New debate prompt',
    updateEntry: 'Update entry',
    addEntry: 'Add to collection',
    cancelEdit: 'Cancel',
    entries: 'Entries',
  },
} as const

export function downloadCollectionJson(col: PartyCollection): void {
  const blob = new Blob([serializeCollectionExport(col)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const slug = (col.title || 'collection')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  a.href = url
  a.download = `${slug || 'collection'}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function syncDraftLocalePills(
  val: GamesLocale,
  saveLabel: string,
): void {
  const segs = document.querySelectorAll<HTMLElement>('[data-draft-locale]')
  for (let i = 0; i < segs.length; i += 1) {
    const s = segs[i]
    if (s === undefined) continue
    const on = s.getAttribute('data-draft-locale') === val
    s.classList.toggle('is-on', on)
    s.setAttribute('aria-checked', String(on))
  }
  const saveBtn = document.querySelector('[data-col-save]')
  if (saveBtn !== null) saveBtn.textContent = saveLabel
}

export function renderAccountBarHtml(
  api: string,
  account: AccountIdentity,
  locale: GamesLocale,
  returnPath: string,
): string {
  const c = COL_UI[locale]
  if (api === '') {
    return `<div class="col-account-meta"><strong>${escapeHtml(c.lanHead)}</strong><span>${escapeHtml(c.lanSub)}</span></div>`
  }
  if (account.signedIn) {
    const locals = readLocalCollections().length
    const syncBtn =
      locals > 0
        ? `<button type="button" class="col-btn is-sm is-primary" data-acct-sync="1">${escapeHtml(c.syncLocal(locals))}</button>`
        : ''
    const display = `${c.signedPrefix} ${account.name ?? 'MercuryPitch'}`
    return `
      <div class="col-account-meta">
        <strong><span class="col-acct-dot" aria-hidden="true"></span>${escapeHtml(display)}</strong>
        <span>${escapeHtml(c.signedSub)}</span>
      </div>
      <div class="col-account-actions">
        ${syncBtn}
        <a class="col-btn is-sm" href="/#/settings/account">${escapeHtml(c.accountBtn)}</a>
      </div>`
  }
  const loginHref = loginReturnUrl(returnPath)
  return `
    <div class="col-account-meta">
      <strong>${escapeHtml(c.anonHead)}</strong>
      <span>${escapeHtml(c.anonSub)}</span>
    </div>
    <div class="col-account-actions">
      <a class="col-btn is-primary" href="${escapeHtml(loginHref)}">${escapeHtml(c.signInBtn)}</a>
    </div>`
}

export function renderMetaHeaderHtml(
  current: PartyCollection,
  c: (typeof COL_UI)[GamesLocale],
  state: { dirty: boolean; deleteArmed: boolean; showNotesField: boolean },
): string {
  const saveLabel = state.dirty ? c.saveDirty : c.saveClean
  const delLabel = state.deleteArmed ? c.delConfirm : c.delBtn
  const delBtn = `<button type="button" class="col-btn is-danger" data-col-delete="1" ${current.id !== '' ? '' : 'hidden'}>${escapeHtml(delLabel)}</button>`
  const hasNotes = state.showNotesField || current.description.trim() !== ''
  const notesHtml = hasNotes
    ? `<div class="col-meta-notes lf-reveal">
        <input id="col-desc" class="lf-input col-desc-input" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.description}" value="${escapeHtml(current.description)}" placeholder="${escapeHtml(c.notesPh)}" />
      </div>`
    : `<div class="col-meta-notes"><button type="button" class="lf-chip is-compact" data-open-notes="1">+ ${escapeHtml(c.addNotesChip)}</button></div>`
  const isHr = current.locale === 'hr'
  return `
    <div class="col-meta-header" data-field="title">
      <div class="col-meta-main">
        <input id="col-title" class="col-title-edit" type="text" maxlength="${PARTY_PACK_TEXT_LIMITS.title}" value="${escapeHtml(current.title)}" placeholder="${escapeHtml(c.namePh)}" aria-label="${escapeHtml(c.namePh)}" />
        <div class="col-lang-track" role="radiogroup" aria-label="Language">
          <button type="button" class="col-lang-seg ${isHr ? 'is-on' : ''}" data-draft-locale="hr" aria-checked="${String(isHr)}">HR</button>
          <button type="button" class="col-lang-seg ${isHr ? '' : 'is-on'}" data-draft-locale="en" aria-checked="${String(!isHr)}">EN</button>
        </div>
      </div>
      <p class="lf-error col-title-err" data-error-for="title" role="alert" hidden></p>
      ${notesHtml}
      <div class="col-btn-row col-head-actions">
        <button type="button" class="col-btn is-primary" data-col-save="1">${escapeHtml(saveLabel)}</button>
        <button type="button" class="col-btn" data-col-export="1">${escapeHtml(c.exportBtn)}</button>
        ${delBtn}
      </div>
    </div>`
}

export function renderCollectionCardsHtml(
  visible: readonly PartyCollection[],
  selectedId: string | null,
  locale: GamesLocale,
): string {
  const isEn = locale === 'en'
  if (visible.length === 0) {
    return `<p class="col-empty">${escapeHtml(
      isEn ? 'No collections yet.' : 'Još nema kolekcija.',
    )}</p>`
  }
  return visible
    .map((col) => {
      const sel = col.id === selectedId ? 'is-selected' : ''
      const gameLbl =
        col.gameId === 'quiz'
          ? isEn
            ? 'Pub Quiz'
            : 'Kviz na Eks'
          : isEn
            ? 'No Filter Debate'
            : 'Bez Filtera'
      const syncTag =
        col.source === 'account'
          ? isEn
            ? 'Synced'
            : 'Račun'
          : isEn
            ? 'Local'
            : 'Lokalno'
      const meta = `${gameLbl} · ${col.items.length} · ${col.locale.toUpperCase()} · ${syncTag}`
      return `
        <button type="button" class="col-card ${sel}" data-select-col="${escapeHtml(col.id)}">
          <span class="col-card-title">${escapeHtml(col.title)}</span>
          <span class="col-card-meta">${escapeHtml(meta)}</span>
        </button>`
    })
    .join('')
}

export function buildCollectionsMobileMenu(
  locale: GamesLocale,
  onOpenGuide: () => void,
): MobileMenuOptions {
  const en = locale === 'en'
  return {
    sectionTitle: en ? 'My Collections' : 'Moje kolekcije',
    locale,
    items: [
      {
        id: 'games',
        icon: 'games',
        label: en ? 'All games' : 'Sve igre',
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

export function bindEditorFocusHighlight(editor: HTMLElement): void {
  const clearFocus = (): void => {
    const lines = editor.querySelectorAll<HTMLElement>('.lf-line.is-focus')
    for (let i = 0; i < lines.length; i += 1) {
      lines[i]?.classList.remove('is-focus')
    }
  }
  editor.addEventListener('focusin', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    clearFocus()
    target.closest('.lf-line')?.classList.add('is-focus')
  })
  editor.addEventListener('focusout', () => {
    window.setTimeout(() => {
      const active = document.activeElement
      if (active === null || !editor.contains(active)) clearFocus()
    }, 0)
  })
}

const ALL_FIELDS: readonly ComposerFieldKey[] = [
  'title',
  'prompt',
  'options',
  'answer',
  'est-ans',
  'statement',
]

const COMPOSER_INPUT_IDS = [
  'ci-prompt',
  'ci-answer',
  'ci-est-ans',
  'ci-est-unit',
  'ci-est-min',
  'ci-est-max',
  'ci-opt-0',
  'ci-opt-1',
  'ci-opt-2',
  'ci-opt-3',
  'ci-correct-idx',
  'ci-hint',
  'ci-expl',
  'ci-statement',
  'ci-stance-a',
  'ci-stance-b',
  'ci-hints-a',
  'ci-hints-b',
] as const

export function clearFieldError(field: string): void {
  const line = document.querySelector<HTMLElement>(`[data-field="${field}"]`)
  if (line !== null) line.classList.remove('is-wrong')
  const errEl = document.querySelector<HTMLElement>(
    `[data-error-for="${field}"]`,
  )
  if (errEl !== null) {
    errEl.hidden = true
    errEl.innerHTML = ''
  }
  if (line !== null) {
    const controls = line.querySelectorAll<HTMLElement>(
      'input, textarea, select',
    )
    for (let i = 0; i < controls.length; i += 1) {
      const ctrl = controls[i]
      if (ctrl !== undefined) ctrl.removeAttribute('aria-invalid')
    }
  }
}

export function clearAllFieldErrors(): void {
  for (let i = 0; i < ALL_FIELDS.length; i += 1) {
    const field = ALL_FIELDS[i]
    if (field !== undefined) clearFieldError(field)
  }
}

export function showFieldError(
  field: ComposerFieldKey,
  focusId: string,
  message: string,
): void {
  clearAllFieldErrors()
  const line = document.querySelector<HTMLElement>(`[data-field="${field}"]`)
  const errEl = document.querySelector<HTMLElement>(
    `[data-error-for="${field}"]`,
  )
  if (line !== null) line.classList.add('is-wrong')
  if (errEl !== null) {
    errEl.innerHTML = `${ERROR_GLYPH_SVG}<span>${escapeHtml(message)}</span>`
    errEl.hidden = false
  }
  const focusEl = document.getElementById(focusId)
  if (focusEl !== null) {
    focusEl.setAttribute('aria-invalid', 'true')
    if (typeof focusEl.scrollIntoView === 'function') {
      focusEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    focusEl.focus()
  }
}

export function autoSizeTextarea(el: HTMLTextAreaElement): void {
  el.style.height = 'auto'
  el.style.height = `${Math.max(36, el.scrollHeight)}px`
}

export function syncAllTextareas(): void {
  const areas = document.querySelectorAll<HTMLTextAreaElement>(
    '#col-editor textarea.lf-textarea',
  )
  for (let i = 0; i < areas.length; i += 1) {
    const area = areas[i]
    if (area !== undefined) autoSizeTextarea(area)
  }
}

function isFieldAnswered(
  field: string,
  firstInput: HTMLInputElement | HTMLTextAreaElement | undefined,
  filled: number,
): boolean {
  if (field === 'options') return filled >= 2
  if (field === 'prompt') return (firstInput?.value.trim().length ?? 0) >= 4
  if (field === 'statement') return (firstInput?.value.trim().length ?? 0) >= 6
  return filled > 0
}

export function syncLineAnswered(control: Element): void {
  const line = control.closest<HTMLElement>('.lf-line')
  if (line === null) return
  const field = line.getAttribute('data-field') ?? ''
  if (field !== '' && field !== 'optional') clearFieldError(field)
  const inputs = line.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input:not([type="hidden"]), textarea',
  )
  let filled = 0
  for (let i = 0; i < inputs.length; i += 1) {
    if ((inputs[i]?.value.trim() ?? '') !== '') filled += 1
  }
  line.classList.toggle(
    'is-answered',
    isFieldAnswered(field, inputs[0], filled),
  )
}

export function pickCorrectOption(slot: number): void {
  const hidden = document.getElementById(
    'ci-correct-idx',
  ) as HTMLInputElement | null
  if (hidden !== null) hidden.value = String(slot)
  const rows = document.querySelectorAll<HTMLElement>('.lf-opt-row')
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]
    if (row === undefined) continue
    const isOn = row.getAttribute('data-opt-slot') === String(slot)
    row.classList.toggle('is-correct', isOn)
    const btn = row.querySelector<HTMLElement>('[data-pick-correct]')
    if (btn !== null) btn.setAttribute('aria-pressed', String(isOn))
  }
  clearFieldError('options')
}

export function captureComposerInputs(): Record<string, string> {
  const map: Record<string, string> = {}
  for (let i = 0; i < COMPOSER_INPUT_IDS.length; i += 1) {
    const id = COMPOSER_INPUT_IDS[i]
    if (id === undefined) continue
    const el = document.getElementById(id) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null
    if (el !== null) map[id] = el.value
  }
  return map
}

export function restoreComposerInputs(map: Record<string, string>): void {
  const keys = Object.keys(map)
  for (let i = 0; i < keys.length; i += 1) {
    const id = keys[i]
    if (id === undefined) continue
    const value = map[id] ?? ''
    const el = document.getElementById(id) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null
    if (el !== null && value !== '') {
      el.value = value
      syncLineAnswered(el)
    }
  }
  if (map['ci-correct-idx'] !== undefined) {
    const slot = parseInt(map['ci-correct-idx'], 10)
    if (!Number.isNaN(slot)) pickCorrectOption(slot)
  }
  syncAllTextareas()
}
