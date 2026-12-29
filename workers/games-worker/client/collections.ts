// ============================================================
// Custom Collection Maker controller (/games/collections)
// ============================================================
//
// Full create/edit/delete/reorder/import/export editor for Kviz na Eks and
// Bez Filtera custom collections, synced to the signed-in MercuryPitch account.

import { byId, escapeHtml, setText } from '../../party-shared/client/dom'
import { initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import { readDebateItemFromForm, readQuizItemFromForm, renderCollectionItemsList, renderDebateItemComposer, renderQuizItemComposer, } from './collections-form'
import type { AccountIdentity, CollectionItem, PartyCollection, } from './collections-store'
import { deletePartyCollection, fetchAccountIdentity, listPartyCollections, loginReturnUrl, parseCollectionImport, readLocalCollections, savePartyCollection, serializeCollectionExport, writeLocalCollections, } from './collections-store'
import { readGamesPrefs, readGamesRuntime } from './games-runtime'
import { mountGamesGuideAndSettings } from './games-settings'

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

function en(): boolean {
  return locale === 'en'
}

function showToast(msg: string, isError = false): void {
  const el = byId('col-toast')
  el.textContent = msg
  el.className = isError ? 'col-toast is-error' : 'col-toast'
  el.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    el.hidden = true
  }, 4200)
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

const COL_UI = {
  hr: {
    lanHead: 'Lokalni LAN način',
    lanSub: 'Kolekcije se spremaju u ovaj preglednik dok radiš lokalno.',
    signedPrefix: 'Prijavljen kao',
    signedSub: 'Kolekcije su privatne i sinkroniziraju se na tvojim uređajima.',
    syncLocal: (n: number) => `Sinkroniziraj lokalne (${n})`,
    anonHead: 'Nisi prijavljen — sprema se samo u ovaj preglednik',
    anonSub:
      'Prijavi se u MercuryPitch račun da sinkroniziraš kolekcije na svim uređajima.',
    signInBtn: 'Prijavi se za sinkronizaciju',
    emptyHead: 'Odaberi ili napravi kolekciju',
    emptySub:
      'Složi privatni pub kviz ili vlastite debate, uredi bilo koju stavku naknadno i učitaj sve jednim dodirom u TV sobu.',
    saveDirty: 'Spremi promjene *',
    saveClean: 'Spremi kolekciju',
    exportBtn: 'Izvezi JSON',
    delBtn: 'Obriši',
    delConfirm: 'Potvrdi brisanje',
    untitled: 'Nova kolekcija',
    nameLabel: 'Naziv kolekcije',
    namePh: 'Npr. Petak pub kviz #1',
    langLabel: 'Jezik',
    descLabel: 'Opis / bilješka (opcionalno)',
    editEntry: (n: number) => `Uređivanje stavke #${n}`,
    addQuiz: 'Dodaj pitanje',
    addDebate: 'Dodaj temu debate',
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
    syncLocal: (n: number) => `Sync ${n} local draft(s)`,
    anonHead: 'Not signed in — saving locally in this browser',
    anonSub:
      'Sign in with MercuryPitch to sync private collections across phone and desktop.',
    signInBtn: 'Sign in to sync',
    emptyHead: 'Pick or create a collection',
    emptySub:
      'Build private pub-quiz rounds or custom debate decks, edit any entry anytime, and load them straight into a live TV lobby.',
    saveDirty: 'Save changes *',
    saveClean: 'Save collection',
    exportBtn: 'Export JSON',
    delBtn: 'Delete',
    delConfirm: 'Click again to delete',
    untitled: 'Untitled collection',
    nameLabel: 'Collection name',
    namePh: 'e.g. Friday Pub Quiz #1',
    langLabel: 'Language',
    descLabel: 'Notes / description (optional)',
    editEntry: (n: number) => `Editing entry #${n}`,
    addQuiz: 'Add question',
    addDebate: 'Add debate prompt',
    updateEntry: 'Update entry',
    addEntry: 'Add to collection',
    cancelEdit: 'Cancel edit',
    entries: 'Entries',
  },
} as const

function renderAccountBar(): void {
  const c = COL_UI[locale]
  const { api } = readGamesRuntime()
  if (api === '') {
    byId('col-account-bar').innerHTML =
      `<div class="col-account-meta"><strong>${escapeHtml(c.lanHead)}</strong><span>${escapeHtml(c.lanSub)}</span></div>`
    return
  }
  if (account.signedIn) {
    const locals = readLocalCollections().length
    const syncBtn =
      locals > 0
        ? `<button type="button" class="col-btn is-sm" data-acct-sync="1">${escapeHtml(c.syncLocal(locals))}</button>`
        : ''
    byId('col-account-bar').innerHTML = `
      <div class="col-account-meta">
        <strong>${escapeHtml(`${c.signedPrefix} ${account.name ?? 'MercuryPitch'}`)}</strong>
        <span>${escapeHtml(c.signedSub)}</span>
      </div>
      <div class="col-account-actions">${syncBtn}</div>`
    return
  }
  const loginHref = loginReturnUrl(
    window.location.pathname + window.location.search,
  )
  byId('col-account-bar').innerHTML = `
    <div class="col-account-meta">
      <strong>${escapeHtml(c.anonHead)}</strong>
      <span>${escapeHtml(c.anonSub)}</span>
    </div>
    <div class="col-account-actions">
      <a class="col-btn is-primary" href="${escapeHtml(loginHref)}">${escapeHtml(c.signInBtn)}</a>
    </div>`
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

  if (visible.length === 0) {
    byId('col-list').innerHTML = `<p class="col-empty">${escapeHtml(
      en() ? 'No collections yet.' : 'Još nema kolekcija.',
    )}</p>`
    return
  }
  byId('col-list').innerHTML = visible
    .map((c) => {
      const sel = c.id === selectedId ? 'is-selected' : ''
      const gameLbl =
        c.gameId === 'quiz'
          ? en()
            ? 'Pub Quiz'
            : 'Kviz na Eks'
          : en()
            ? 'No Filter Debate'
            : 'Bez Filtera'
      const syncTag =
        c.source === 'account'
          ? en()
            ? 'Synced'
            : 'Račun'
          : en()
            ? 'Local'
            : 'Lokalno'
      return `
        <button type="button" class="col-card ${sel}" data-select-col="${escapeHtml(c.id)}">
          <span class="col-card-title">${escapeHtml(c.title)}</span>
          <span class="col-card-meta">${escapeHtml(`${gameLbl} · ${c.items.length} · ${c.locale.toUpperCase()} · ${syncTag}`)}</span>
        </button>`
    })
    .join('')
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
        )
      : renderDebateItemComposer(
          editingItem as CustomDebatePrompt | null,
          locale,
        )

  const saveLabel = dirty ? c.saveDirty : c.saveClean
  const addHead = draft.gameId === 'quiz' ? c.addQuiz : c.addDebate
  const composerTitle =
    editingItemIdx !== null ? c.editEntry(editingItemIdx + 1) : addHead
  const commitLabel = editingItemIdx !== null ? c.updateEntry : c.addEntry
  const cancelBtn =
    editingItemIdx !== null
      ? `<button type="button" class="col-btn" data-item-cancel="1">${escapeHtml(c.cancelEdit)}</button>`
      : ''
  const delBtn =
    draft.id !== ''
      ? `<button type="button" class="col-btn is-danger" data-col-delete="1">${escapeHtml(Date.now() < deleteArmedUntil ? c.delConfirm : c.delBtn)}</button>`
      : ''

  el.innerHTML = `
    <div class="col-section-head">
      <h2 id="col-editor-heading">${escapeHtml(draft.title || c.untitled)}</h2>
      <div class="col-btn-row">
        <button type="button" class="col-btn is-primary" data-col-save="1">${escapeHtml(saveLabel)}</button>
        <button type="button" class="col-btn" data-col-export="1">${escapeHtml(c.exportBtn)}</button>
        ${delBtn}
      </div>
    </div>

    <div class="col-row-2">
      <div class="col-field">
        <label for="col-title">${escapeHtml(c.nameLabel)}</label>
        <input id="col-title" type="text" maxlength="80" value="${escapeHtml(draft.title)}" placeholder="${escapeHtml(c.namePh)}" />
      </div>
      <div class="col-field">
        <label for="col-locale">${escapeHtml(c.langLabel)}</label>
        <select id="col-locale">
          <option value="hr" ${draft.locale === 'hr' ? 'selected' : ''}>Hrvatski (HR)</option>
          <option value="en" ${draft.locale === 'en' ? 'selected' : ''}>English (EN)</option>
        </select>
      </div>
    </div>

    <div class="col-field">
      <label for="col-desc">${escapeHtml(c.descLabel)}</label>
      <input id="col-desc" type="text" maxlength="240" value="${escapeHtml(draft.description)}" />
    </div>

    <div class="col-composer">
      <h3>${escapeHtml(composerTitle)}</h3>
      ${composerBody}
      <div class="col-btn-row">
        <button type="button" class="col-btn is-primary" data-item-commit="1">${escapeHtml(commitLabel)}</button>
        ${cancelBtn}
      </div>
    </div>

    <div class="col-items-head">
      <h3>${escapeHtml(`${c.entries} (${draft.items.length} / 50)`)}</h3>
    </div>
    <div id="col-items-list">
      ${renderCollectionItemsList(draft.gameId, draft.items, editingItemIdx, locale)}
    </div>`
}

function syncMetaInputsToDraft(): void {
  if (draft === null) return
  const t = document.getElementById('col-title') as HTMLInputElement | null
  const d = document.getElementById('col-desc') as HTMLInputElement | null
  const l = document.getElementById('col-locale') as HTMLSelectElement | null
  if (t !== null) draft.title = t.value
  if (d !== null) draft.description = d.value
  if (l !== null && (l.value === 'hr' || l.value === 'en'))
    draft.locale = l.value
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
  dirty = true
  renderList()
  renderEditor()
}

async function persistDraft(): Promise<void> {
  if (draft === null) return
  syncMetaInputsToDraft()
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
    showToast(result.error, true)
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
  dirty = true
  renderEditor()
}

function exportDraftJson(): void {
  if (draft === null) return
  syncMetaInputsToDraft()
  const blob = new Blob([serializeCollectionExport(draft)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const slug = (draft.title || 'collection')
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

function handleItemListClick(target: Element): boolean {
  if (draft === null) return false
  const editBtn = target.closest('[data-item-edit]')
  if (editBtn !== null) {
    const idx = parseInt(editBtn.getAttribute('data-item-edit') ?? '', 10)
    if (!Number.isNaN(idx) && draft.items[idx] !== undefined) {
      syncMetaInputsToDraft()
      editingItemIdx = idx
      if (draft.gameId === 'quiz') {
        quizKind = (draft.items[idx] as CustomQuizQuestion).kind
      }
      renderEditor()
    }
    return true
  }
  const delBtn = target.closest('[data-item-del]')
  if (delBtn !== null) {
    const idx = parseInt(delBtn.getAttribute('data-item-del') ?? '', 10)
    if (!Number.isNaN(idx)) {
      syncMetaInputsToDraft()
      draft.items.splice(idx, 1)
      if (editingItemIdx === idx) editingItemIdx = null
      else if (editingItemIdx !== null && editingItemIdx > idx) {
        editingItemIdx -= 1
      }
      dirty = true
      renderEditor()
    }
    return true
  }
  const upBtn = target.closest('[data-item-up]')
  if (upBtn !== null) {
    const idx = parseInt(upBtn.getAttribute('data-item-up') ?? '', 10)
    if (!Number.isNaN(idx)) moveDraftItem(idx, -1)
    return true
  }
  const downBtn = target.closest('[data-item-down]')
  if (downBtn !== null) {
    const idx = parseInt(downBtn.getAttribute('data-item-down') ?? '', 10)
    if (!Number.isNaN(idx)) moveDraftItem(idx, 1)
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

function handleCollectionClick(target: Element): void {
  if (handleToolbarClick(target)) return
  const kindBtn = target.closest('[data-item-kind]')
  if (kindBtn !== null) {
    const val = kindBtn.getAttribute('data-item-kind')
    if (
      val === 'choice' ||
      val === 'type' ||
      val === 'two_lies' ||
      val === 'estimate'
    ) {
      syncMetaInputsToDraft()
      quizKind = val
      renderEditor()
    }
    return
  }
  if (target.closest('[data-item-commit]') !== null) {
    commitItem()
    return
  }
  if (target.closest('[data-item-cancel]') !== null) {
    syncMetaInputsToDraft()
    editingItemIdx = null
    renderEditor()
    return
  }
  handleItemListClick(target)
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

  const onMetaChange = (event: Event): void => {
    const target = event.target as HTMLElement | null
    if (
      target?.id === 'col-title' ||
      target?.id === 'col-desc' ||
      target?.id === 'col-locale'
    ) {
      syncMetaInputsToDraft()
      dirty = true
      const c = COL_UI[locale]
      const heading = document.getElementById('col-editor-heading')
      if (heading !== null && draft !== null) {
        heading.textContent = draft.title.trim() || c.untitled
      }
      const saveBtn = document.querySelector('[data-col-save]')
      if (saveBtn !== null) saveBtn.textContent = c.saveDirty
    }
  }
  byId('col-editor').addEventListener('input', onMetaChange)
  byId('col-editor').addEventListener('change', onMetaChange)
}

async function boot(): Promise<void> {
  initPartyTheme()
  mountThemeSwitcher(byId('btn-theme'))
  mountGamesGuideAndSettings(byId('btn-guide'), {
    showCollectionsLink: false,
    getLocale: () => locale,
    onChange: (prefs) => {
      locale = prefs.locale
      renderChromeLocale()
      renderAccountBar()
      renderList()
      renderEditor()
    },
  })

  const paramGame = new URLSearchParams(window.location.search).get('game')
  if (paramGame === 'quiz' || paramGame === 'debate') filterGame = paramGame

  renderChromeLocale()
  bindEvents()

  account = await fetchAccountIdentity()
  const listed = await listPartyCollections(account)
  collections = listed.collections
  renderAccountBar()
  if (collections.length > 0) {
    const firstMatch =
      filterGame === 'all'
        ? collections[0]
        : (collections.find((c) => c.gameId === filterGame) ?? collections[0])
    if (firstMatch !== undefined) selectCollection(firstMatch.id)
  } else {
    renderList()
    renderEditor()
  }
}

void boot()
