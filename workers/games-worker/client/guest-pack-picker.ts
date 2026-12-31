// ============================================================
// Phone host picker — packs, collections and topics in one list to tick
// ============================================================
//
// A tap shows at once and goes to the room as a config patch. Until the room
// answers, the next tap builds on the pending patch, so quick taps add up.

import { escapeHtml } from '../../party-shared/client/dom'
import type { PartyIconName } from '../../party-shared/client/icons'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { DebateConfig } from '../games/debate/types'
import { presetsForPack } from '../games/quiz/topics'
import type { QuizConfig, QuizPresetId } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesClientMessage, PublicRoomState } from '../src/protocol'
import { readGamesRuntime } from './games-runtime'
import { renderFreshnessRow } from './guest-freshness'
import { openPackSheet } from './guest-pack-sheet'
import { livePacksFor, livePacksStatus, refreshLivePacks, } from './live-packs-store'
import type { ContentRow, LobbyContent, QuickSet } from './pack-selection'
import { chooseQuestionFilter, countSelected, isEverythingOn, isPacksOnly, itemsText, lobbyContentOf, quickSelect, selectionOf, toggleRow, } from './pack-selection'

const PENDING_MS = 3_000

const COPY = {
  hr: {
    title: 'Paketi i teme',
    quick: 'Brzi odabir',
    all: 'Sve',
    packsOnly: 'Samo paketi',
    none: 'Očisti',
    selected: (n: number) => `${n} odabrano`,
    nothing: 'Ništa nije odabrano',
    packs: 'Paketi',
    topics: 'Teme',
    official: 'Službeni',
    collection: 'Kolekcija',
    loading: 'Učitavam pakete',
    failed: 'Paketi se nisu učitali',
    retry: 'Pokušaj opet',
    refresh: 'Osvježi pakete',
    remove: 'Ukloni',
    edit: 'Uredi',
    addCollection: 'Učitaj kolekciju',
    addItem: { quiz: 'Dodaj pitanje', debate: 'Dodaj tvrdnju' },
    filter: 'Vrsta pitanja',
    anyKind: 'Sve vrste pitanja',
  },
  en: {
    title: 'Packs & topics',
    quick: 'Quick select',
    all: 'All',
    packsOnly: 'Packs only',
    none: 'Clear',
    selected: (n: number) => `${n} selected`,
    nothing: 'Nothing selected',
    packs: 'Packs',
    topics: 'Topics',
    official: 'Official',
    collection: 'Collection',
    loading: 'Loading packs',
    failed: 'The packs did not load',
    retry: 'Try again',
    refresh: 'Refresh packs',
    remove: 'Remove',
    edit: 'Edit',
    addCollection: 'Load a collection',
    addItem: { quiz: 'Add a question', debate: 'Add a prompt' },
    filter: 'Kind of questions',
    anyKind: 'All kinds of questions',
  },
} as const

type PickerCopy = (typeof COPY)[keyof typeof COPY]
type ConfigPatch = Partial<QuizConfig> & Partial<DebateConfig>

interface PendingPatch {
  gameId: PlayableGameId
  patch: ConfigPatch
  timer: number
}

export interface PackPickerCtx {
  room: PublicRoomState | null
  send: (msg: GamesClientMessage) => void
  rerender: () => void
}

let pending: PendingPatch | null = null

export function dropPendingSelection(): void {
  if (pending !== null) window.clearTimeout(pending.timer)
  pending = null
}

/** The room as the host sees it: its last state plus the taps still on their way. */
export function withPendingSelection(room: PublicRoomState): PublicRoomState {
  if (pending === null || pending.gameId !== room.gameId) return room
  return room.gameId === 'quiz'
    ? { ...room, quizConfig: { ...room.quizConfig, ...pending.patch } }
    : { ...room, debateConfig: { ...room.debateConfig, ...pending.patch } }
}

function isSameValue(a: unknown, b: unknown): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return a === b
  return a.length === b.length && a.every((v) => b.indexOf(v) !== -1)
}

/** Forgets the pending taps once the room's state has them all. */
export function settlePendingSelection(room: PublicRoomState): void {
  if (pending === null) return
  const saved: ConfigPatch =
    room.gameId === 'quiz' ? room.quizConfig : room.debateConfig
  const { patch } = pending
  const fields = Object.keys(patch) as (keyof ConfigPatch)[]
  const isSaved =
    pending.gameId === room.gameId &&
    fields.every((field) => isSameValue(saved[field], patch[field]))
  if (isSaved) dropPendingSelection()
}

function applyPatch(
  ctx: PackPickerCtx,
  gameId: PlayableGameId,
  patch: ConfigPatch,
): void {
  const earlier = pending?.gameId === gameId ? pending.patch : {}
  dropPendingSelection()
  pending = {
    gameId,
    patch: { ...earlier, ...patch },
    timer: window.setTimeout(() => {
      dropPendingSelection()
      ctx.rerender()
    }, PENDING_MS),
  }
  ctx.send(
    gameId === 'quiz'
      ? { t: 'configQuiz', patch }
      : { t: 'configDebate', patch },
  )
  ctx.rerender()
}

/** What the host can pick right now, with official packs in the room's language. */
export function hostContentOf(room: PublicRoomState): LobbyContent {
  return lobbyContentOf(room, livePacksFor(room.gameId, room.contentPack))
}

function renderRow(row: ContentRow, c: PickerCopy, meta: string): string {
  const side =
    row.kind === 'collection'
      ? sideButton(
          `data-src-drop="${escapeHtml(row.id)}"`,
          'close',
          `${c.remove}: ${row.title}`,
        )
      : row.kind === 'own'
        ? sideButton(
            'data-src-act="own-list"',
            'pencil',
            `${c.edit}: ${row.title}`,
          )
        : ''
  return `
    <li class="pick-item">
      <button type="button" class="pick-row${row.on ? ' is-on' : ''}" role="checkbox" aria-checked="${String(row.on)}" data-src="${escapeHtml(row.key)}">
        <span class="pick-check" aria-hidden="true">${partyIconSvg('check')}</span>
        <span class="pick-name">${escapeHtml(row.title)}</span>
        ${meta === '' ? '' : `<span class="pick-meta">${escapeHtml(meta)}</span>`}
      </button>${side}
    </li>`
}

function sideButton(attr: string, icon: PartyIconName, label: string): string {
  return `<button type="button" class="pick-side" ${attr} aria-label="${escapeHtml(label)}">${partyIconSvg(icon)}</button>`
}

function renderPackRows(content: LobbyContent, c: PickerCopy): string {
  const rows = content.packs
    .map((row) => {
      const badge =
        row.kind === 'official'
          ? `${c.official} · `
          : row.kind === 'collection'
            ? `${c.collection} · `
            : ''
      return renderRow(row, c, `${badge}${row.count}`)
    })
    .join('')
  if (content.arePacksKnown) return rows
  const { hasFailed, isLoading } = livePacksStatus()
  const note =
    hasFailed && !isLoading
      ? `<span>${escapeHtml(c.failed)}</span><button type="button" class="pick-retry" data-src-act="refresh">${escapeHtml(c.retry)}</button>`
      : `<span>${escapeHtml(c.loading)}</span>`
  return `${rows}<li class="pick-item pick-note" role="status">${note}</li>`
}

function renderQuickPills(content: LobbyContent, c: PickerCopy): string {
  const pills: { set: QuickSet; label: string; isActive: boolean }[] = [
    { set: 'all', label: c.all, isActive: isEverythingOn(content) },
    { set: 'packs', label: c.packsOnly, isActive: isPacksOnly(content) },
    { set: 'none', label: c.none, isActive: false },
  ]
  return pills
    .filter((p) => p.set !== 'packs' || content.packs.length > 0)
    .map(
      (p) =>
        `<button type="button" class="pick-pill${p.isActive ? ' is-on' : ''}" aria-pressed="${String(p.isActive)}" data-src-set="${p.set}">${escapeHtml(p.label)}</button>`,
    )
    .join('')
}

function renderQuestionFilter(room: PublicRoomState, c: PickerCopy): string {
  if (room.gameId !== 'quiz') return ''
  const en = room.locale === 'en'
  const options = presetsForPack(room.contentPack)
    .map((p) => {
      const name = p.id === 'all' ? c.anyKind : en ? p.enName : p.name
      const isPicked = p.id === room.quizConfig.preset
      return `<option value="${p.id}"${isPicked ? ' selected' : ''}>${escapeHtml(name)}</option>`
    })
    .join('')
  return `<span class="pick-filter"><select id="quiz-filter" aria-label="${escapeHtml(c.filter)}">${options}</select>${partyIconSvg('chevronDown')}</span>`
}

function summaryText(
  room: PublicRoomState,
  content: LobbyContent,
  c: PickerCopy,
): string {
  const picked = countSelected(content)
  if (picked === 0) return c.nothing
  const share = isEverythingOn(content) ? c.all : c.selected(picked)
  return content.unseenPacks > 0
    ? share
    : `${share} · ${itemsText(content.total, room.gameId, room.locale)}`
}

/** The picker card. `room` and `content` already include the pending taps. */
export function renderPackPicker(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  const c = COPY[room.locale]
  const isQuiz = room.gameId === 'quiz'
  const addCollection = readGamesRuntime().devFeatures
    ? `<button type="button" class="pick-add" data-src-act="collections">${partyIconSvg('plus')}<span>${escapeHtml(c.addCollection)}</span></button>`
    : ''
  const topicRows = content.topics
    .map((row) => renderRow(row, c, isQuiz ? String(row.count) : ''))
    .join('')
  return `
    <section class="card pick-card" aria-labelledby="pick-title">
      <div class="pick-head">
        <h2 id="pick-title" class="card-title">${escapeHtml(c.title)}</h2>
        <p class="pick-sum">${escapeHtml(summaryText(room, content, c))}</p>
      </div>
      ${renderFreshnessRow(room, content)}
      <div class="pick-quick" role="group" aria-label="${escapeHtml(c.quick)}">${renderQuickPills(content, c)}</div>
      <div class="pick-sec">
        <h3 class="kicker">${escapeHtml(c.packs)}</h3>
        <button type="button" class="pick-side${livePacksStatus().isLoading ? ' is-busy' : ''}" data-src-act="refresh" aria-label="${escapeHtml(c.refresh)}">${partyIconSvg('refresh')}</button>
      </div>
      <ul class="pick-list">${renderPackRows(content, c)}</ul>
      <div class="pick-actions">
        ${addCollection}
        <button type="button" class="pick-add" data-src-act="own-add">${partyIconSvg('plus')}<span>${escapeHtml(c.addItem[room.gameId])}</span></button>
      </div>
      <div class="pick-sec">
        <h3 class="kicker">${escapeHtml(c.topics)}</h3>
        ${renderQuestionFilter(room, c)}
      </div>
      <ul class="pick-list${isQuiz ? '' : ' is-grid'}">${topicRows}</ul>
    </section>`
}

function handleSourceAction(act: string | null): void {
  if (act === 'refresh') refreshLivePacks(true)
  else if (act === 'collections') openPackSheet('collections')
  else if (act === 'own-add') openPackSheet('own-add')
  else if (act === 'own-list') openPackSheet('own-list')
}

export function handlePackPickerClick(
  target: Element,
  ctx: PackPickerCtx,
): boolean {
  const btn = target.closest(
    '[data-src],[data-src-set],[data-src-drop],[data-src-act]',
  )
  if (btn === null) return false
  if (ctx.room === null) return true
  const room = withPendingSelection(ctx.room)
  const { gameId } = room
  const key = btn.getAttribute('data-src')
  const set = btn.getAttribute('data-src-set') as QuickSet | null
  const dropId = btn.getAttribute('data-src-drop')
  if (key !== null) {
    applyPatch(
      ctx,
      gameId,
      toggleRow(hostContentOf(room), selectionOf(room), key),
    )
  } else if (set !== null) {
    applyPatch(
      ctx,
      gameId,
      quickSelect(hostContentOf(room), selectionOf(room), set),
    )
  } else if (dropId !== null) {
    ctx.send(
      gameId === 'quiz'
        ? { t: 'clearCustomQuizCollection', collectionId: dropId }
        : { t: 'clearCustomDebateCollection', collectionId: dropId },
    )
  } else {
    handleSourceAction(btn.getAttribute('data-src-act'))
    ctx.rerender()
  }
  return true
}

export function handlePackPickerChange(
  target: EventTarget | null,
  ctx: PackPickerCtx,
): void {
  if (!(target instanceof HTMLSelectElement) || target.id !== 'quiz-filter') {
    return
  }
  const preset = target.value as QuizPresetId
  // The body isn't redrawn under an open select, so close it first.
  target.blur()
  if (ctx.room === null) return
  const room = withPendingSelection(ctx.room)
  const published = livePacksFor('quiz', room.contentPack)
  applyPatch(ctx, 'quiz', chooseQuestionFilter(room, published, preset))
}
