// ============================================================
// Games guest phone chrome helpers (player strip, fold, game switcher, QR copy)
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { QrScannerCopy } from '../../party-shared/client/qr-scan'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'

export const GAMES_QR_COPY: QrScannerCopy = {
  title: 'Skeniraj QR kod',
  hint: 'Usmjeri kameru na QR kod prikazan na TV-u.',
  close: 'Zatvori',
  denied: 'Pristup kameri je odbijen. Upiši kod ručno.',
  unavailable: 'Kamera nije dostupna. Upiši kod ručno.',
  wrongQr: 'Ovo nije MercuryPitch kod sobe. Usmjeri na QR na TV-u.',
}

export const GAMES_QR_COPY_EN: QrScannerCopy = {
  title: 'Scan QR code',
  hint: 'Point your camera at the QR code shown on the TV.',
  close: 'Close',
  denied: 'Camera access was denied. Enter the code manually.',
  unavailable: 'Camera is unavailable. Enter the code manually.',
  wrongQr: 'Not a MercuryPitch room code. Point at the TV QR code.',
}

export function qrCopyForLocale(locale: GamesLocale): QrScannerCopy {
  return locale === 'en' ? GAMES_QR_COPY_EN : GAMES_QR_COPY
}

export function renderPlayersFoldHtml(
  state: PublicRoomState,
  isHost: boolean,
): string {
  const copy = copyForLocale(state.locale)
  return state.players
    .map((p) => {
      const canPromote = isHost && !p.isHost
      return `
        <li class="player-row">
          <span class="player-row-left">
            <strong class="player-row-name">${escapeHtml(p.name)}</strong>
            ${p.isHost ? `<span class="me-host-pill">${escapeHtml(copy.hostBadge)}</span>` : ''}
          </span>
          <span class="player-row-right">
            <strong class="player-row-pts">${escapeHtml(copy.pointsShort(p.points))}</strong>
            ${canPromote ? `<button type="button" class="host-pass-btn" data-make-host="${escapeHtml(p.id)}" aria-label="${escapeHtml(copy.makeHost)}" title="${escapeHtml(copy.makeHost)}">${partyIconSvg('hostCrown', 'mp-ic')}</button>` : ''}
          </span>
        </li>`
    })
    .join('')
}

export function renderPlayerStripHtml(
  state: PublicRoomState,
  self: PublicPlayer,
  isHost: boolean,
): string {
  const copy = copyForLocale(state.locale)
  const flavorChip =
    state.gameId === 'quiz'
      ? `<img class="me-avatar" src="${escapeHtml(FLAVOR_BY_ID[self.flavorId].image)}" alt="" style="border-color:${FLAVOR_BY_ID[self.flavorId].accent}" />`
      : ''
  return `
    <div class="me-badge">
      ${flavorChip}
      <span class="me-name">${escapeHtml(self.name)}</span>
      ${isHost ? `<span class="me-host-pill">${escapeHtml(copy.hostBadge)}</span>` : ''}
    </div>
    <div class="me-points">${escapeHtml(copy.pointsShort(self.points))}</div>`
}

export function renderGameSwitchBarHtml(state: PublicRoomState): string {
  const copy = copyForLocale(state.locale)
  const aria = state.locale === 'en' ? 'Choose game' : 'Odaberi igru'
  return (
    `<div class="game-switch-bar" role="tablist" aria-label="${escapeHtml(aria)}">` +
    `<button type="button" class="game-switch-btn${state.gameId === 'debate' ? ' is-active' : ''}" role="tab" aria-selected="${String(state.gameId === 'debate')}" data-select-game="debate">${escapeHtml(copy.debate.title)}</button>` +
    `<button type="button" class="game-switch-btn${state.gameId === 'quiz' ? ' is-active' : ''}" role="tab" aria-selected="${String(state.gameId === 'quiz')}" data-select-game="quiz">${escapeHtml(copy.quiz.title)}</button>` +
    `</div>`
  )
}

const DRAFT_INPUT_IDS = [
  'quiz-type-input',
  'quiz-estimate-input',
  'quiz-estimate-range',
] as const

interface SavedInputDraft {
  values: Record<string, string>
  focusedId: string | null
  selStart: number | null
  selEnd: number | null
}

function captureDraftInputs(container: HTMLElement): SavedInputDraft {
  const values: Record<string, string> = {}
  const active = document.activeElement
  let focusedId: string | null = null
  let selStart: number | null = null
  let selEnd: number | null = null
  for (const id of DRAFT_INPUT_IDS) {
    const el = container.querySelector(`#${id}`)
    if (!(el instanceof HTMLInputElement)) continue
    values[id] = el.value
    if (active === el) {
      focusedId = id
      try {
        selStart = el.selectionStart
        selEnd = el.selectionEnd
      } catch {
        // Range / number inputs may not support selectionStart.
      }
    }
  }
  return { values, focusedId, selStart, selEnd }
}

function restoreDraftInputs(
  container: HTMLElement,
  draft: SavedInputDraft,
): void {
  for (const id of DRAFT_INPUT_IDS) {
    const val = draft.values[id]
    if (val === undefined) continue
    const el = container.querySelector(`#${id}`)
    if (!(el instanceof HTMLInputElement)) continue
    el.value = val
    if (draft.focusedId === id) {
      el.focus()
      if (draft.selStart !== null && draft.selEnd !== null) {
        try {
          el.setSelectionRange(draft.selStart, draft.selEnd)
        } catch {
          // Ignore on non-text input types.
        }
      }
    }
  }
}

export function renderRoomBodyWithFolds(
  container: HTMLElement,
  bodyHtml: string,
  phaseChanged: boolean,
  preserveDraft = false,
): void {
  const openFolds: string[] = []
  const existingFolds = container.querySelectorAll('details[data-fold]')
  for (let i = 0; i < existingFolds.length; i += 1) {
    const f = existingFolds[i] as HTMLDetailsElement
    if (f.open) {
      const key = f.getAttribute('data-fold')
      if (key !== null) openFolds.push(key)
    }
  }
  const draft = preserveDraft ? captureDraftInputs(container) : null
  container.innerHTML = bodyHtml
  if (draft !== null) restoreDraftInputs(container, draft)
  if (!phaseChanged && openFolds.length > 0) {
    const nextFolds = container.querySelectorAll('details[data-fold]')
    for (let i = 0; i < nextFolds.length; i += 1) {
      const f = nextFolds[i] as HTMLDetailsElement
      const key = f.getAttribute('data-fold')
      if (key !== null && openFolds.indexOf(key) !== -1) f.open = true
    }
  }
}
