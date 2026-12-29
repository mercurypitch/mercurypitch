// ============================================================
// Host Lobby Custom Collections picker — loads saved account/local packs
// ============================================================
//
// Shown inside Quiz and Debate host setup ONLY when GAMES_DEV_FEATURES === '1'.

import { escapeHtml } from '../../party-shared/client/dom'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { GamesClientMessage } from '../src/protocol'
import type { AccountIdentity, PartyCollection } from './collections-store'
import { fetchAccountIdentity, listPartyCollections, loginReturnUrl, } from './collections-store'
import { readGamesRuntime } from './games-runtime'

let accountState: AccountIdentity = { signedIn: false, name: null, token: '' }
let loadedCollections: PartyCollection[] = []
let loadState: 'idle' | 'loading' | 'ready' = 'idle'
let customOnlyMode = true
let onStoreUpdate: (() => void) | null = null

export function setCollectionsUpdateHandler(fn: () => void): void {
  onStoreUpdate = fn
}

export function isCustomOnlyMode(): boolean {
  return customOnlyMode
}

export function toggleCustomOnlyMode(): void {
  customOnlyMode = !customOnlyMode
}

export function getSavedCollectionById(
  id: string,
): PartyCollection | undefined {
  return loadedCollections.find((c) => c.id === id)
}

export function refreshHostCollections(force = false): void {
  if (!readGamesRuntime().devFeatures) return
  if (loadState === 'loading') return
  if (loadState === 'ready' && !force) return
  loadState = 'loading'
  void fetchAccountIdentity()
    .then((identity) => {
      accountState = identity
      return listPartyCollections(identity)
    })
    .then(({ collections }) => {
      loadedCollections = collections
      loadState = 'ready'
      onStoreUpdate?.()
    })
    .catch(() => {
      loadState = 'ready'
      onStoreUpdate?.()
    })
}

const LOBBY_COL_COPY = {
  hr: {
    heading: 'Moje kolekcije',
    signInPrompt: 'Prijavi se za svoje sinkronizirane MercuryPitch kolekcije.',
    signInBtn: 'Prijava',
    onlyLabel: 'Samo kolekcija',
    mixLabel: 'Pomiješano s paketom',
    unload: 'Makni',
    modePrompt: 'Igraj samo kolekciju (bez ugrađenog paketa)',
    modeOnly: 'Samo',
    modeMix: 'Miks',
    loading: 'Učitavam kolekcije...',
    empty: 'Još nemaš spremljenih kolekcija za ovu igru.',
    entries: 'stavki',
    load: 'Učitaj',
    openMaker: 'Otvori uređivač kolekcija',
    refresh: 'Osvježi',
  },
  en: {
    heading: 'My collections',
    signInPrompt: 'Sign in to load synced MercuryPitch collections.',
    signInBtn: 'Sign in',
    onlyLabel: 'Collection only',
    mixLabel: 'Mixed with pack',
    unload: 'Unload',
    modePrompt: 'Play collection only (no built-in pack)',
    modeOnly: 'Only',
    modeMix: 'Mix',
    loading: 'Loading collections...',
    empty: 'No saved collections for this game yet.',
    entries: 'entries',
    load: 'Load',
    openMaker: 'Open Collection Maker',
    refresh: 'Refresh',
  },
} as const

function renderCollectionRowsHtml(
  matching: readonly PartyCollection[],
  c: (typeof LOBBY_COL_COPY)[GamesLocale],
): string {
  if (loadState === 'loading') {
    return `<p class="status">${escapeHtml(c.loading)}</p>`
  }
  if (matching.length === 0) {
    return `<p class="status">${escapeHtml(c.empty)}</p>`
  }
  const items = matching
    .map(
      (col) => `
      <li class="col-lobby-row">
        <div class="col-lobby-meta">
          <strong>${escapeHtml(col.title)}</strong>
          <span>${escapeHtml(`${col.items.length} ${c.entries} · ${col.locale.toUpperCase()}`)}</span>
        </div>
        <button type="button" class="col-load-btn" data-col-load="${escapeHtml(col.id)}">${escapeHtml(c.load)}</button>
      </li>`,
    )
    .join('')
  return `<ul class="col-lobby-list">${items}</ul>`
}

export function renderHostCollectionsFold(
  gameId: PlayableGameId,
  locale: GamesLocale,
  activeTitle: string | undefined,
  activeCount: number,
  activeCustomOnly: boolean,
): string {
  if (!readGamesRuntime().devFeatures) return ''
  const c = LOBBY_COL_COPY[locale]
  const matching = loadedCollections.filter((col) => col.gameId === gameId)
  const { api } = readGamesRuntime()
  const hasActive = activeTitle !== undefined && activeTitle !== ''
  const summary = hasActive
    ? `${c.heading}: ${activeTitle} (${activeCount})`
    : `${c.heading} (${matching.length})`

  const signInNote =
    api !== '' && !accountState.signedIn
      ? `<div class="col-lobby-note"><span>${escapeHtml(c.signInPrompt)}</span><a class="col-lobby-link" href="${escapeHtml(loginReturnUrl(window.location.pathname))}">${escapeHtml(c.signInBtn)}</a></div>`
      : ''

  const activeMode = activeCustomOnly ? c.onlyLabel : c.mixLabel
  const activeBanner = hasActive
    ? `<div class="col-active-bar"><div><strong>${escapeHtml(activeTitle)}</strong><span>${escapeHtml(`${activeCount} · ${activeMode}`)}</span></div><button type="button" class="custom-del" data-col-clear="${gameId}">${escapeHtml(c.unload)}</button></div>`
    : ''

  const modeToggle =
    matching.length === 0
      ? ''
      : `<div class="toggle-row" style="margin-bottom:0.55rem"><span>${escapeHtml(c.modePrompt)}</span><button type="button" class="toggle-pill ${customOnlyMode ? 'is-on' : ''}" data-col-mode="1">${escapeHtml(customOnlyMode ? c.modeOnly : c.modeMix)}</button></div>`

  return `
    <details class="fold" data-fold="${gameId}-collections" style="margin-top:0.75rem">
      <summary>${escapeHtml(summary)}</summary>
      <div style="margin-top:0.65rem">
        ${signInNote}
        ${activeBanner}
        ${modeToggle}
        ${renderCollectionRowsHtml(matching, c)}
        <div class="col-lobby-actions">
          <a class="secondary col-manage-btn" href="/games/collections?game=${gameId}" target="_blank" rel="noopener">${escapeHtml(c.openMaker)}</a>
          <button type="button" class="link-btn" data-col-refresh="1">${escapeHtml(c.refresh)}</button>
        </div>
      </div>
    </details>`
}

export function handleHostCollectionClick(
  target: Element,
  send: (msg: GamesClientMessage) => void,
  onUiRefresh: () => void,
  showToast: (text: string, isOk?: boolean) => void,
  locale: GamesLocale,
): boolean {
  const en = locale === 'en'
  if (target.closest('[data-col-mode]') !== null) {
    toggleCustomOnlyMode()
    onUiRefresh()
    return true
  }
  if (target.closest('[data-col-refresh]') !== null) {
    refreshHostCollections(true)
    return true
  }
  const clearBtn = target.closest('[data-col-clear]')
  if (clearBtn !== null) {
    const game = clearBtn.getAttribute('data-col-clear')
    if (game === 'quiz') send({ t: 'clearCustomQuizCollection' })
    else if (game === 'debate') send({ t: 'clearCustomDebateCollection' })
    return true
  }
  const loadBtn = target.closest('[data-col-load]')
  if (loadBtn === null) return false
  const id = loadBtn.getAttribute('data-col-load') ?? ''
  const col = getSavedCollectionById(id)
  if (col === undefined || col.items.length === 0) {
    showToast(
      en
        ? 'That collection has no entries yet.'
        : 'Ova kolekcija još nema stavki.',
    )
    return true
  }
  if (col.gameId === 'debate') {
    const prompts = (col.items as CustomDebatePrompt[]).map((p) => ({
      statement: p.statement,
      stanceA: p.stanceA,
      stanceB: p.stanceB,
      ...(p.hintsA && p.hintsA.length > 0 ? { hintsA: [...p.hintsA] } : {}),
      ...(p.hintsB && p.hintsB.length > 0 ? { hintsB: [...p.hintsB] } : {}),
    }))
    send({
      t: 'loadCustomDebateCollection',
      title: col.title,
      prompts,
      customOnly: isCustomOnlyMode(),
    })
  } else {
    const questions = (col.items as CustomQuizQuestion[]).map((q) => ({
      kind: q.kind,
      prompt: q.prompt,
      ...(q.options !== undefined ? { options: [...q.options] } : {}),
      ...(q.correctIndex !== undefined ? { correctIndex: q.correctIndex } : {}),
      ...(q.answerText !== undefined ? { answerText: q.answerText } : {}),
      ...(q.answer !== undefined ? { answer: q.answer } : {}),
      ...(q.unit !== undefined ? { unit: q.unit } : {}),
      ...(q.min !== undefined ? { min: q.min } : {}),
      ...(q.max !== undefined ? { max: q.max } : {}),
      ...(q.hint !== undefined ? { hint: q.hint } : {}),
      ...(q.explanation !== undefined ? { explanation: q.explanation } : {}),
    }))
    send({
      t: 'loadCustomQuizCollection',
      title: col.title,
      questions,
      customOnly: isCustomOnlyMode(),
    })
  }
  showToast(
    en
      ? `Loaded "${col.title}" (${col.items.length})`
      : `Učitano "${col.title}" (${col.items.length})`,
    true,
  )
  return true
}

export function submitQuickCustomQuizFromDom(
  send: (msg: GamesClientMessage) => void,
  showToast: (text: string) => void,
  locale: GamesLocale,
): boolean {
  const en = locale === 'en'
  const readVal = (id: string): string =>
    (document.getElementById(id) as HTMLInputElement | null)?.value ?? ''
  const prompt = readVal('quiz-custom-prompt').trim()
  const answer = readVal('quiz-custom-answer').trim()
  const wrongRaw = readVal('quiz-custom-wrong')
  const hint = readVal('quiz-custom-hint')
  if (prompt.length < 6) {
    showToast(
      en
        ? 'Enter a question of at least 6 characters.'
        : 'Upiši pitanje od barem 6 znakova.',
    )
    return false
  }
  if (answer.length < 1) {
    showToast(en ? 'Enter the correct answer.' : 'Upiši točan odgovor.')
    return false
  }
  const wrongs = wrongRaw
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s !== '')
  if (wrongs.length > 0) {
    const opts = [answer, ...wrongs.slice(0, 3)]
    const insertAt = Math.floor(Math.random() * opts.length)
    const swapped = opts[insertAt] as string
    opts[insertAt] = answer
    opts[0] = swapped
    send({
      t: 'addCustomQuizQuestion',
      kind: 'choice',
      prompt,
      options: opts,
      correctIndex: insertAt,
      hint,
    })
  } else {
    send({
      t: 'addCustomQuizQuestion',
      kind: 'type',
      prompt,
      answerText: answer,
      hint,
    })
  }
  return true
}

export function submitQuickCustomDebateFromDom(
  send: (msg: GamesClientMessage) => void,
  showToast: (text: string) => void,
  locale: GamesLocale,
): boolean {
  const en = locale === 'en'
  const readVal = (id: string): string =>
    (document.getElementById(id) as HTMLInputElement | null)?.value ?? ''
  const statement = readVal('custom-statement').trim()
  const stanceA = readVal('custom-stance-a')
  const stanceB = readVal('custom-stance-b')
  if (statement.length < 6) {
    showToast(
      en
        ? 'Enter a statement of at least 6 characters.'
        : 'Upiši tvrdnju od barem 6 znakova.',
    )
    return false
  }
  send({ t: 'addCustomPrompt', statement, stanceA, stanceB })
  return true
}
