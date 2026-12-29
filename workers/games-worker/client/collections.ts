// ============================================================
// Custom Collection Maker controller (/games/collections)
// ============================================================
//
// Full create/edit/delete/reorder/import/export editor for Kviz na Eks and
// Bez Filtera custom collections, synced to the signed-in MercuryPitch account.
// Uses TokenCircles-inspired LineForm UX and strict field-inline validation.

import { byId, escapeHtml, setText } from '../../party-shared/client/dom'
import { initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { OptionalDrawerState } from './collections-form'
import { readDebateItemFromForm, readQuizItemFromForm, renderCollectionItemsList, renderDebateItemComposer, renderQuizItemComposer, } from './collections-form'
import { autoSizeTextarea, bindEditorFocusHighlight, captureComposerInputs, clearFieldError, COL_UI, downloadCollectionJson, pickCorrectOption, renderAccountBarHtml, renderCollectionCardsHtml, restoreComposerInputs, showFieldError, syncAllTextareas, syncDraftLocalePills, syncLineAnswered, } from './collections-dom'
import type { AccountIdentity, CollectionItem, PartyCollection, } from './collections-store'
import { deletePartyCollection, fetchAccountIdentity, listPartyCollections, parseCollectionImport, readLocalCollections, savePartyCollection, writeLocalCollections, } from './collections-store'
import { readGamesPrefs, readGamesRuntime } from './games-runtime'
import { mountGamesGuideAndSettings } from './games-settings'
import type { MobileMenuOptions } from './mobile-menu'
import { mountMobileMenu } from './mobile-menu'

let locale: GamesLocale = readGamesPrefs().locale
let account: AccountIdentity = { signedIn: false, name: null, token: '' }
let collections: PartyCollection[] = []
let filterGame: 'all' | PlayableGameId = 'all'
let selectedId: string | null = null
let draft: PartyCollection | null = null
let editingItemIdx: number | null = null
let quizKind: CustomQuizQuestionKind = 'choice'
let dirty = false
let toastTimer = 0
let deleteArmedUntil = 0
let deleteArmTimer = 0
let showNotesField = false
let moreOpen: OptionalDrawerState = {
  hint: false,
  explanation: false,
  debateHints: false,
}

function en(): boolean {
  return locale === 'en'
}

function resetDrawers(): void {
  moreOpen = { hint: false, explanation: false, debateHints: false }
}

function showToast(msg: string, isError = false): void {
  const el = byId('col-toast')
  el.textContent = msg
  el.className = isError ? 'col-toast is-error is-on' : 'col-toast is-on'
  el.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-on')
    el.hidden = true
  }, 3800)
}

function renderChromeLocale(): void {
  document.documentElement.lang = locale
  document.title = en()
    ? 'My Collections · MercuryPitch'
    : 'Moje kolekcije · MercuryPitch'
  setText('col-brand-sub', en() ? 'My Collections' : 'Moje kolekcije')
  setText('col-back-games', en() ? 'All games' : 'Sve igre')
  setText('col-list-heading', en() ? 'Collections' : 'Kolekcije')
  setText('btn-new-quiz', en() ? '+ Quiz' : '+ Kviz')
  setText('btn-new-debate', en() ? '+ Debate' : '+ Debata')
  setText(
    'col-import-label-text',
    en() ? 'Import JSON file' : 'Uvezi JSON datoteku',
  )
}

function renderAccountBar(): void {
  const { api } = readGamesRuntime()
  const returnPath = window.location.pathname + window.location.search
  byId('col-account-bar').innerHTML = renderAccountBarHtml(
    api,
    account,
    locale,
    returnPath,
  )
}

function renderList(): void {
  const filters: Array<{ id: 'all' | PlayableGameId; label: string }> = [
    { id: 'all', label: en() ? 'All' : 'Sve' },
    { id: 'quiz', label: en() ? 'Quiz' : 'Kviz' },
    { id: 'debate', label: en() ? 'Debate' : 'Debata' },
  ]
  byId('col-filter-row').innerHTML = filters
    .map(
      (f) =>
        `<button type="button" class="col-filter-btn ${filterGame === f.id ? 'is-on' : ''}" data-filter-game="${f.id}">${escapeHtml(f.label)}</button>`,
    )
    .join('')

  const visible =
    filterGame === 'all'
      ? collections
      : collections.filter((c) => c.gameId === filterGame)

  byId('col-list').innerHTML = renderCollectionCardsHtml(
    visible,
    selectedId,
    locale,
  )
}

function renderMetaHeaderHtml(
  current: PartyCollection,
  c: (typeof COL_UI)[GamesLocale],
): string {
  const saveLabel = dirty ? c.saveDirty : c.saveClean
  const delLabel = Date.now() < deleteArmedUntil ? c.delConfirm : c.delBtn
  const delBtn =
    current.id !== ''
      ? `<button type="button" class="col-btn is-danger" data-col-delete="1">${escapeHtml(delLabel)}</button>`
      : ''
  const hasNotes = showNotesField || current.description.trim() !== ''
  const notesHtml = hasNotes
    ? `<div class="col-meta-notes lf-reveal">
        <input id="col-desc" class="lf-input col-desc-input" type="text" maxlength="240" value="${escapeHtml(current.description)}" placeholder="${escapeHtml(c.notesPh)}" />
      </div>`
    : `<div class="col-meta-notes"><button type="button" class="lf-chip is-compact" data-open-notes="1">+ ${escapeHtml(c.addNotesChip)}</button></div>`
  const isHr = current.locale === 'hr'
  return `
    <div class="col-meta-header" data-field="title">
      <div class="col-meta-main">
        <input id="col-title" class="col-title-edit" type="text" maxlength="80" value="${escapeHtml(current.title)}" placeholder="${escapeHtml(c.namePh)}" aria-label="${escapeHtml(c.namePh)}" />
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

function renderEditor(): void {
  const el = byId('col-editor')
  const c = COL_UI[locale]
  if (draft === null) {
    el.innerHTML = `<div class="col-empty"><h2>${escapeHtml(c.emptyHead)}</h2><p>${escapeHtml(c.emptySub)}</p></div>`
    return
  }

  const editingItem =
    editingItemIdx !== null ? (draft.items[editingItemIdx] ?? null) : null
  const composerBody =
    draft.gameId === 'quiz'
      ? renderQuizItemComposer(
          quizKind,
          editingItem as CustomQuizQuestion | null,
          locale,
          moreOpen,
        )
      : renderDebateItemComposer(
          editingItem as CustomDebatePrompt | null,
          locale,
          moreOpen,
        )

  const addHead = draft.gameId === 'quiz' ? c.addQuiz : c.addDebate
  const composerTitle =
    editingItemIdx !== null ? c.editEntry(editingItemIdx + 1) : addHead
  const commitLabel = editingItemIdx !== null ? c.updateEntry : c.addEntry
  const cancelBtn =
    editingItemIdx !== null
      ? `<button type="button" class="lf-word-btn" data-item-cancel="1">${escapeHtml(c.cancelEdit)}</button>`
      : ''

  el.innerHTML = `
    ${renderMetaHeaderHtml(draft, c)}

    <div class="col-composer">
      <div class="col-composer-head">
        <h3>${escapeHtml(composerTitle)}</h3>
      </div>
      ${composerBody}
      <div class="col-composer-foot">
        ${cancelBtn}
        <button type="button" class="col-btn is-primary col-commit-btn" data-item-commit="1">${escapeHtml(commitLabel)}</button>
      </div>
    </div>

    <div class="col-items-head">
      <h3>${escapeHtml(`${c.entries} (${draft.items.length} / 50)`)}</h3>
    </div>
    <div id="col-items-list">
      ${renderCollectionItemsList(draft.gameId, draft.items, editingItemIdx, locale)}
    </div>`

  syncAllTextareas()
}

function syncMetaInputsToDraft(): void {
  if (draft === null) return
  const t = document.getElementById('col-title') as HTMLInputElement | null
  const d = document.getElementById('col-desc') as HTMLInputElement | null
  if (t !== null) draft.title = t.value
  if (d !== null) draft.description = d.value
}

function disarmDelete(): void {
  deleteArmedUntil = 0
  window.clearTimeout(deleteArmTimer)
}

function selectCollection(id: string): void {
  const found = collections.find((c) => c.id === id)
  if (found === undefined) return
  disarmDelete()
  selectedId = found.id
  draft = {
    ...found,
    items: found.items.map((item) => ({ ...item })),
  }
  editingItemIdx = null
  quizKind = 'choice'
  showNotesField = draft.description.trim() !== ''
  resetDrawers()
  dirty = false
  renderList()
  renderEditor()
}

function createDraft(gameId: PlayableGameId): void {
  disarmDelete()
  selectedId = null
  draft = {
    id: '',
    gameId,
    title:
      gameId === 'quiz'
        ? en()
          ? 'My Pub Quiz'
          : 'Moj pub kviz'
        : en()
          ? 'My Debate Pack'
          : 'Moja debata',
    description: '',
    locale,
    items: [],
    updatedAt: new Date().toISOString(),
    source: account.signedIn ? 'account' : 'local',
  }
  editingItemIdx = null
  quizKind = 'choice'
  showNotesField = false
  resetDrawers()
  dirty = true
  renderList()
  renderEditor()
  const promptId = gameId === 'quiz' ? 'ci-prompt' : 'ci-statement'
  document.getElementById(promptId)?.focus()
}

async function persistDraft(): Promise<void> {
  if (draft === null) return
  syncMetaInputsToDraft()
  if (draft.title.trim() === '') {
    showFieldError('title', 'col-title', COL_UI[locale].errTitle)
    return
  }
  const res = await savePartyCollection(account, draft)
  if (!res.ok) {
    showToast(res.error, true)
    return
  }
  const saved = res.collection
  const idx = collections.findIndex((c) => c.id === saved.id)
  if (idx === -1) collections.unshift(saved)
  else collections[idx] = saved
  selectedId = saved.id
  draft = { ...saved, items: saved.items.map((i) => ({ ...i })) }
  dirty = false
  renderList()
  renderEditor()
  showToast(en() ? 'Collection saved' : 'Kolekcija spremljena')
}

async function removeDraft(): Promise<void> {
  if (draft === null || draft.id === '') return
  const c = COL_UI[locale]
  const now = Date.now()
  if (now >= deleteArmedUntil) {
    deleteArmedUntil = now + 3500
    const btn = document.querySelector('[data-col-delete]')
    if (btn !== null) btn.textContent = c.delConfirm
    window.clearTimeout(deleteArmTimer)
    deleteArmTimer = window.setTimeout(() => {
      deleteArmedUntil = 0
      const b = document.querySelector('[data-col-delete]')
      if (b !== null) b.textContent = COL_UI[locale].delBtn
    }, 3600)
    return
  }
  disarmDelete()
  const ok = await deletePartyCollection(account, draft)
  if (!ok) {
    showToast(
      en() ? 'Could not delete collection' : 'Brisanje nije uspjelo',
      true,
    )
    return
  }
  collections = collections.filter((c) => c.id !== draft?.id)
  selectedId = collections[0]?.id ?? null
  if (selectedId !== null) selectCollection(selectedId)
  else {
    draft = null
    renderList()
    renderEditor()
  }
  showToast(en() ? 'Collection deleted' : 'Kolekcija obrisana')
}

function commitItem(): void {
  if (draft === null) return
  syncMetaInputsToDraft()
  const existingId =
    editingItemIdx !== null ? (draft.items[editingItemIdx]?.id ?? null) : null
  const result =
    draft.gameId === 'quiz'
      ? readQuizItemFromForm(quizKind, existingId, en())
      : readDebateItemFromForm(existingId, en())
  if (!result.ok) {
    showFieldError(result.field, result.focusId, result.error)
    return
  }
  if (editingItemIdx !== null) {
    draft.items[editingItemIdx] = result.item as CollectionItem
  } else {
    if (draft.items.length >= 50) {
      showToast(
        en()
          ? 'Maximum 50 entries per collection'
          : 'Maksimalno 50 stavki po kolekciji',
        true,
      )
      return
    }
    draft.items.push(result.item as CollectionItem)
  }
  editingItemIdx = null
  resetDrawers()
  dirty = true
  renderEditor()
  const nextId = draft.gameId === 'quiz' ? 'ci-prompt' : 'ci-statement'
  document.getElementById(nextId)?.focus()
}

function exportDraftJson(): void {
  if (draft === null) return
  syncMetaInputsToDraft()
  downloadCollectionJson(draft)
}

async function syncLocalToAccount(): Promise<void> {
  if (!account.signedIn) return
  const locals = readLocalCollections()
  let synced = 0
  const remaining: PartyCollection[] = []
  for (const col of locals) {
    const res = await savePartyCollection(account, {
      ...col,
      id: '',
      source: 'account',
    })
    if (res.ok) {
      collections.unshift(res.collection)
      synced += 1
    } else {
      remaining.push(col)
    }
  }
  writeLocalCollections(remaining)
  renderAccountBar()
  if (draft === null && collections[0] !== undefined) {
    selectCollection(collections[0].id)
  } else {
    renderList()
  }
  showToast(
    en()
      ? `Synced ${synced} collection(s) to your account`
      : `Sinkronizirano kolekcija na račun: ${synced}`,
  )
}

function moveDraftItem(idx: number, delta: -1 | 1): void {
  if (draft === null) return
  const nextIdx = idx + delta
  if (nextIdx < 0 || nextIdx >= draft.items.length) return
  syncMetaInputsToDraft()
  const tmp = draft.items[nextIdx]
  draft.items[nextIdx] = draft.items[idx] as CollectionItem
  draft.items[idx] = tmp as CollectionItem
  if (editingItemIdx === idx) editingItemIdx = nextIdx
  else if (editingItemIdx === nextIdx) editingItemIdx = idx
  dirty = true
  renderEditor()
}

function editDraftItem(idx: number): void {
  if (draft === null || draft.items[idx] === undefined) return
  syncMetaInputsToDraft()
  editingItemIdx = idx
  resetDrawers()
  if (draft.gameId === 'quiz') {
    quizKind = (draft.items[idx] as CustomQuizQuestion).kind
  }
  renderEditor()
  document.querySelector('.col-composer')?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
  })
}

function deleteDraftItem(idx: number): void {
  if (draft === null) return
  syncMetaInputsToDraft()
  draft.items.splice(idx, 1)
  if (editingItemIdx === idx) editingItemIdx = null
  else if (editingItemIdx !== null && editingItemIdx > idx) editingItemIdx -= 1
  dirty = true
  renderEditor()
}

function readDataIndex(el: Element, attr: string): number | null {
  const n = parseInt(el.getAttribute(attr) ?? '', 10)
  return Number.isNaN(n) ? null : n
}

function handleItemListClick(target: Element): boolean {
  if (draft === null) return false
  const editBtn = target.closest('[data-item-edit]')
  if (editBtn !== null) {
    const idx = readDataIndex(editBtn, 'data-item-edit')
    if (idx !== null) editDraftItem(idx)
    return true
  }
  const delBtn = target.closest('[data-item-del]')
  if (delBtn !== null) {
    const idx = readDataIndex(delBtn, 'data-item-del')
    if (idx !== null) deleteDraftItem(idx)
    return true
  }
  const upBtn = target.closest('[data-item-up]')
  if (upBtn !== null) {
    const idx = readDataIndex(upBtn, 'data-item-up')
    if (idx !== null) moveDraftItem(idx, -1)
    return true
  }
  const downBtn = target.closest('[data-item-down]')
  if (downBtn !== null) {
    const idx = readDataIndex(downBtn, 'data-item-down')
    if (idx !== null) moveDraftItem(idx, 1)
    return true
  }
  return false
}

function handleToolbarClick(target: Element): boolean {
  if (target.closest('[data-acct-sync]') !== null) {
    void syncLocalToAccount()
    return true
  }
  const filterBtn = target.closest('[data-filter-game]')
  if (filterBtn !== null) {
    const val = filterBtn.getAttribute('data-filter-game')
    if (val === 'all' || val === 'quiz' || val === 'debate') {
      filterGame = val
      renderList()
    }
    return true
  }
  const selBtn = target.closest('[data-select-col]')
  if (selBtn !== null) {
    const id = selBtn.getAttribute('data-select-col')
    if (id !== null) selectCollection(id)
    return true
  }
  return handleDraftBarClick(target)
}

function handleDraftBarClick(target: Element): boolean {
  if (target.closest('[data-col-save]') !== null) {
    void persistDraft()
    return true
  }
  if (target.closest('[data-col-export]') !== null) {
    exportDraftJson()
    return true
  }
  if (target.closest('[data-col-delete]') !== null) {
    void removeDraft()
    return true
  }
  return false
}

function openOptionalDrawer(key: string | null): void {
  if (key !== 'hint' && key !== 'explanation' && key !== 'debateHints') return
  syncMetaInputsToDraft()
  const savedDraftValues = captureComposerInputs()
  moreOpen[key] = true
  renderEditor()
  restoreComposerInputs(savedDraftValues)
  const focusMap = {
    hint: 'ci-hint',
    explanation: 'ci-expl',
    debateHints: 'ci-hints-a',
  } as const
  document.getElementById(focusMap[key])?.focus()
}

function handleComposerMetaClick(target: Element): boolean {
  const langBtn = target.closest('[data-draft-locale]')
  if (langBtn !== null && draft !== null) {
    const val = langBtn.getAttribute('data-draft-locale')
    if (val === 'hr' || val === 'en') {
      syncMetaInputsToDraft()
      draft.locale = val
      dirty = true
      syncDraftLocalePills(val, COL_UI[locale].saveDirty)
    }
    return true
  }
  if (target.closest('[data-open-notes]') !== null && draft !== null) {
    syncMetaInputsToDraft()
    showNotesField = true
    renderEditor()
    document.getElementById('col-desc')?.focus()
    return true
  }
  const moreBtn = target.closest('[data-open-more]')
  if (moreBtn !== null && draft !== null) {
    openOptionalDrawer(moreBtn.getAttribute('data-open-more'))
    return true
  }
  const pickBtn = target.closest('[data-pick-correct]')
  if (pickBtn !== null) {
    const slot = readDataIndex(pickBtn, 'data-pick-correct')
    if (slot !== null) pickCorrectOption(slot)
    return true
  }
  return false
}

function switchQuizKind(val: string | null): void {
  if (
    val !== 'choice' &&
    val !== 'type' &&
    val !== 'two_lies' &&
    val !== 'estimate'
  ) {
    return
  }
  syncMetaInputsToDraft()
  const preserved = captureComposerInputs()
  quizKind = val
  renderEditor()
  restoreComposerInputs({
    'ci-prompt': preserved['ci-prompt'] ?? '',
    'ci-hint': preserved['ci-hint'] ?? '',
    'ci-expl': preserved['ci-expl'] ?? '',
  })
}

function handleCollectionClick(target: Element): void {
  if (handleToolbarClick(target) || handleComposerMetaClick(target)) return
  const kindBtn = target.closest('[data-item-kind]')
  if (kindBtn !== null) {
    switchQuizKind(kindBtn.getAttribute('data-item-kind'))
    return
  }
  if (target.closest('[data-item-commit]') !== null) {
    commitItem()
    return
  }
  if (target.closest('[data-item-cancel]') !== null) {
    syncMetaInputsToDraft()
    editingItemIdx = null
    resetDrawers()
    renderEditor()
    return
  }
  handleItemListClick(target)
}

function pickInitialCollection(): void {
  if (selectedId !== null && collections.some((c) => c.id === selectedId)) {
    selectCollection(selectedId)
    return
  }
  const firstMatch =
    filterGame === 'all'
      ? collections[0]
      : (collections.find((c) => c.gameId === filterGame) ?? collections[0])
  if (firstMatch !== undefined) {
    selectCollection(firstMatch.id)
    return
  }
  selectedId = null
  draft = null
  renderList()
  renderEditor()
}

async function refreshAccountAndCollections(
  preserveDirty: boolean,
): Promise<void> {
  const prevToken = account.token
  const nextAccount = await fetchAccountIdentity()
  const sameAuth =
    nextAccount.token === prevToken && nextAccount.signedIn === account.signedIn
  if (preserveDirty && sameAuth) return
  account = nextAccount
  collections = (await listPartyCollections(account)).collections
  renderAccountBar()
  if (preserveDirty && dirty && draft !== null) {
    renderList()
    return
  }
  pickInitialCollection()
}

function bindEvents(): void {
  byId('btn-new-quiz').addEventListener('click', () => createDraft('quiz'))
  byId('btn-new-debate').addEventListener('click', () => createDraft('debate'))

  byId('col-import-file').addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (file === undefined) return
    void file.text().then((raw) => {
      const parsed = parseCollectionImport(raw)
      if (!parsed.ok) {
        showToast(parsed.error, true)
        return
      }
      selectedId = null
      draft = {
        id: '',
        ...parsed.draft,
        updatedAt: new Date().toISOString(),
        source: account.signedIn ? 'account' : 'local',
      }
      editingItemIdx = null
      showNotesField = draft.description.trim() !== ''
      resetDrawers()
      dirty = true
      renderList()
      renderEditor()
      showToast(
        en()
          ? `Imported ${draft.items.length} entries — click Save to keep`
          : `Uvezeno ${draft.items.length} stavki — klikni Spremi`,
      )
    })
  })

  document.addEventListener('click', (event) => {
    const target = event.target
    if (target instanceof Element) handleCollectionClick(target)
  })

  const editor = byId('col-editor')
  editor.addEventListener('input', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target instanceof HTMLTextAreaElement) autoSizeTextarea(target)
    if (target.id === 'col-title' || target.id === 'col-desc') {
      syncMetaInputsToDraft()
      dirty = true
      if (target.id === 'col-title') clearFieldError('title')
      const saveBtn = document.querySelector('[data-col-save]')
      if (saveBtn !== null) saveBtn.textContent = COL_UI[locale].saveDirty
      return
    }
    syncLineAnswered(target)
  })

  bindEditorFocusHighlight(editor)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void refreshAccountAndCollections(true)
    }
  })

  window.addEventListener('storage', (event) => {
    if (event.key === 'mp:authToken') {
      void refreshAccountAndCollections(true)
    }
  })
}

function buildCollectionsMobileMenu(
  onOpenGuide: () => void,
): MobileMenuOptions {
  return {
    sectionTitle: en() ? 'My Collections' : 'Moje kolekcije',
    locale,
    items: [
      {
        id: 'games',
        icon: 'games',
        label: en() ? 'All games' : 'Sve igre',
        sub: en() ? 'Back to Party Games hub' : 'Povratak na izbor igara',
        href: '/games',
      },
      {
        id: 'join',
        icon: 'phone',
        label: en() ? 'Join from phone' : 'Pridruži se s mobitela',
        sub: en()
          ? 'Enter a TV room code or scan QR'
          : 'Upiši kod s TV-a ili skeniraj QR',
        href: '/games/join',
        emphasis: true,
      },
      {
        id: 'guide',
        icon: 'guide',
        label: en() ? 'Guide & settings' : 'Pravila i postavke',
        sub: en()
          ? 'Rules, language & content packs'
          : 'Pravila, jezik i paketi pitanja',
        onSelect: onOpenGuide,
      },
    ],
  }
}

async function boot(): Promise<void> {
  initPartyTheme()
  mountThemeSwitcher(byId('btn-theme'))
  let mobMenu: ReturnType<typeof mountMobileMenu> | null = null
  const guideHandle = mountGamesGuideAndSettings(byId('btn-guide'), {
    showCollectionsLink: false,
    getLocale: () => locale,
    onChange: (prefs) => {
      locale = prefs.locale
      renderChromeLocale()
      renderAccountBar()
      renderList()
      renderEditor()
      mobMenu?.update(buildCollectionsMobileMenu(() => guideHandle.toggle()))
    },
  })
  mobMenu = mountMobileMenu(
    byId('btn-mob-menu'),
    buildCollectionsMobileMenu(() => guideHandle.toggle()),
  )

  const paramGame = new URLSearchParams(window.location.search).get('game')
  if (paramGame === 'quiz' || paramGame === 'debate') filterGame = paramGame

  renderChromeLocale()
  bindEvents()
  await refreshAccountAndCollections(false)
}

void boot()
