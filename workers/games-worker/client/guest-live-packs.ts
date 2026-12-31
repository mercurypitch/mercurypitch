// ============================================================
// Host Lobby Official Published Packs picker — works on dev & prod
// ============================================================
//
// Reads published admin-authored packs from GET /api/games/live-packs and lets
// the host load any pack directly into the room (verified server-side by
// GameRoom via loadOfficialPack).

import type { PublicPartyGamePackSummary } from '../../../src/lib/party-game-packs'
import { escapeHtml } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'
import type { GamesClientMessage } from '../src/protocol'

let officialPacks: PublicPartyGamePackSummary[] = []
let loadState: 'idle' | 'loading' | 'ready' | 'error' = 'idle'
let packOnlyMode = true
let onPacksUpdate: (() => void) | null = null

export function setOfficialPacksUpdateHandler(fn: () => void): void {
  onPacksUpdate = fn
}

export function refreshOfficialPacks(force = false): void {
  if (loadState === 'loading') return
  if ((loadState === 'ready' || loadState === 'error') && !force) return
  loadState = 'loading'
  const url = force
    ? '/api/games/live-packs?refresh=1'
    : '/api/games/live-packs'
  void fetch(url)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('http'))))
    .then((body: { packs?: PublicPartyGamePackSummary[] } | null) => {
      if (body && Array.isArray(body.packs)) {
        officialPacks = body.packs
        loadState = 'ready'
      } else {
        loadState = 'error'
      }
      onPacksUpdate?.()
    })
    .catch(() => {
      loadState = 'error'
      onPacksUpdate?.()
    })
}

const PACK_COPY = {
  hr: {
    heading: 'Službeni paketi',
    onlyLabel: 'Samo paket',
    mixLabel: 'Pomiješano s ugrađenim',
    unload: 'Makni',
    modePrompt: 'Igraj samo odabrani paket',
    modeOnly: 'Samo',
    modeMix: 'Miks',
    entries: 'stavki',
    load: 'Učitaj',
    refresh: 'Osvježi',
    autoNote: 'Objavljeni paketi automatski ulaze u miks čim pokreneš igru.',
    unavailable: 'Službeni paketi trenutno nisu dostupni.',
  },
  en: {
    heading: 'Official packs',
    onlyLabel: 'Pack only',
    mixLabel: 'Mixed with built-in',
    unload: 'Unload',
    modePrompt: 'Play selected pack only',
    modeOnly: 'Only',
    modeMix: 'Mix',
    entries: 'entries',
    load: 'Load',
    refresh: 'Refresh',
    autoNote:
      'Published packs join the default mix automatically when you start.',
    unavailable: 'Official packs could not be loaded right now.',
  },
} as const

export function renderOfficialPacksFold(
  gameId: PlayableGameId,
  locale: GamesLocale,
  contentPack: GamesLocale,
  activeTitle: string | undefined,
  activeCount: number,
  activeCustomOnly: boolean,
  activeOfficialPackId?: string,
): string {
  const matching = officialPacks
    .filter((p) => p.gameId === gameId)
    .sort((a, b) => {
      const aMatch = a.locale === contentPack ? 0 : 1
      const bMatch = b.locale === contentPack ? 0 : 1
      return aMatch - bMatch || a.title.localeCompare(b.title)
    })
  const hasActiveOfficial =
    activeOfficialPackId !== undefined &&
    activeOfficialPackId !== '' &&
    activeTitle !== undefined &&
    activeTitle !== ''
  if (matching.length === 0 && !hasActiveOfficial && loadState !== 'error') {
    return ''
  }

  const c = PACK_COPY[locale]
  const summary = hasActiveOfficial
    ? `${c.heading}: ${activeTitle} (${activeCount})`
    : matching.length > 0
      ? `${c.heading} (${matching.length})`
      : c.heading
  const activeMode = activeCustomOnly ? c.onlyLabel : c.mixLabel
  const activeBanner = hasActiveOfficial
    ? `<div class="col-active-bar"><div><strong>${escapeHtml(activeTitle)}</strong><span>${escapeHtml(`${activeCount} · ${activeMode}`)}</span></div><button type="button" class="custom-del" data-pack-clear="${gameId}">${escapeHtml(c.unload)}</button></div>`
    : ''

  const rows = matching
    .map(
      (pack) => `
      <li class="col-lobby-row">
        <div class="col-lobby-meta">
          <strong>${escapeHtml(pack.title)}</strong>
          <span>${escapeHtml(`${pack.itemCount} ${c.entries} · ${pack.locale.toUpperCase()} · v${pack.schemaVersion}`)}</span>
        </div>
        <button type="button" class="col-load-btn" data-pack-load="${escapeHtml(pack.id)}">${escapeHtml(c.load)}</button>
      </li>`,
    )
    .join('')
  const bodyHtml =
    matching.length > 0
      ? `<div class="toggle-row" style="margin-bottom:0.55rem">
          <span>${escapeHtml(c.modePrompt)}</span>
          <button type="button" class="toggle-pill ${packOnlyMode ? 'is-on' : ''}" data-pack-mode="1">${escapeHtml(packOnlyMode ? c.modeOnly : c.modeMix)}</button>
        </div>
        <ul class="col-lobby-list">${rows}</ul>`
      : `<p class="status">${escapeHtml(c.unavailable)}</p>`

  return `
    <details class="fold" data-fold="${gameId}-official-packs" style="margin-top:0.75rem">
      <summary>${escapeHtml(summary)}</summary>
      <div style="margin-top:0.65rem">
        ${activeBanner}
        ${bodyHtml}
        <div class="col-lobby-actions">
          <span class="status" style="margin:0;flex:1">${escapeHtml(c.autoNote)}</span>
          <button type="button" class="link-btn" data-pack-refresh="1">${escapeHtml(c.refresh)}</button>
        </div>
      </div>
    </details>`
}

export function handleOfficialPackClick(
  target: Element,
  send: (msg: GamesClientMessage) => void,
  onUiRefresh: () => void,
  showToast: (text: string, isOk?: boolean) => void,
  locale: GamesLocale,
): boolean {
  const en = locale === 'en'
  if (target.closest('[data-pack-mode]') !== null) {
    packOnlyMode = !packOnlyMode
    onUiRefresh()
    return true
  }
  if (target.closest('[data-pack-refresh]') !== null) {
    refreshOfficialPacks(true)
    return true
  }
  const clearBtn = target.closest('[data-pack-clear]')
  if (clearBtn !== null) {
    const game = clearBtn.getAttribute('data-pack-clear')
    if (game === 'quiz') send({ t: 'clearCustomQuizCollection' })
    else if (game === 'debate') send({ t: 'clearCustomDebateCollection' })
    return true
  }
  const loadBtn = target.closest('[data-pack-load]')
  if (loadBtn === null) return false
  const packId = loadBtn.getAttribute('data-pack-load') ?? ''
  const pack = officialPacks.find((p) => p.id === packId)
  if (pack === undefined) return true
  send({ t: 'loadOfficialPack', packId: pack.id, customOnly: packOnlyMode })
  showToast(
    en
      ? `Loading "${pack.title}" (${pack.itemCount})...`
      : `Učitavam "${pack.title}" (${pack.itemCount})...`,
    true,
  )
  return true
}
