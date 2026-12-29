// ============================================================
// Games guest phone chrome helpers (player strip, fold, game switcher, QR copy)
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import type { QrScannerCopy } from '../../party-shared/client/qr-scan'
import { FLAVOR_BY_ID } from '../games/quiz/flavors'
import { COPY_HR } from '../src/i18n-hr'
import type { PublicPlayer, PublicRoomState } from '../src/protocol'

export const GAMES_QR_COPY: QrScannerCopy = {
  title: 'Skeniraj QR kod',
  hint: 'Usmjeri kameru na QR kod prikazan na TV-u.',
  close: 'Zatvori',
  denied: 'Pristup kameri je odbijen. Upiši kod ručno.',
  unavailable: 'Kamera nije dostupna. Upiši kod ručno.',
  wrongQr: 'Ovo nije MercuryPitch kod sobe. Usmjeri na QR na TV-u.',
}

export function renderPlayersFoldHtml(
  state: PublicRoomState,
  isHost: boolean,
): string {
  return state.players
    .map((p) => {
      const canPromote = isHost && !p.isHost
      return `
        <li class="player-row">
          <span class="player-row-left">
            <strong class="player-row-name">${escapeHtml(p.name)}</strong>
            ${p.isHost ? `<span class="me-host-pill">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
          </span>
          <span class="player-row-right">
            <strong class="player-row-pts">${escapeHtml(COPY_HR.pointsShort(p.points))}</strong>
            ${canPromote ? `<button type="button" class="host-pass-btn" data-make-host="${escapeHtml(p.id)}" aria-label="${escapeHtml(COPY_HR.makeHost)}" title="${escapeHtml(COPY_HR.makeHost)}">${partyIconSvg('hostCrown', 'mp-ic')}</button>` : ''}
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
  const flavorChip =
    state.gameId === 'quiz'
      ? `<img class="me-avatar" src="${escapeHtml(FLAVOR_BY_ID[self.flavorId].image)}" alt="" style="border-color:${FLAVOR_BY_ID[self.flavorId].accent}" />`
      : ''
  return `
    <div class="me-badge">
      ${flavorChip}
      <span class="me-name">${escapeHtml(self.name)}</span>
      ${isHost ? `<span class="me-host-pill">${escapeHtml(COPY_HR.hostBadge)}</span>` : ''}
    </div>
    <div class="me-points">${escapeHtml(COPY_HR.pointsShort(self.points))}</div>`
}

export function renderGameSwitchBarHtml(state: PublicRoomState): string {
  return (
    `<div class="game-switch-bar" role="tablist" aria-label="Odaberi igru">` +
    `<button type="button" class="game-switch-btn${state.gameId === 'debate' ? ' is-active' : ''}" role="tab" aria-selected="${String(state.gameId === 'debate')}" data-select-game="debate">${escapeHtml(COPY_HR.debate.title)}</button>` +
    `<button type="button" class="game-switch-btn${state.gameId === 'quiz' ? ' is-active' : ''}" role="tab" aria-selected="${String(state.gameId === 'quiz')}" data-select-game="quiz">${escapeHtml(COPY_HR.quiz.title)}</button>` +
    `</div>`
  )
}

export function renderRoomBodyWithFolds(
  container: HTMLElement,
  bodyHtml: string,
  phaseChanged: boolean,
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
  container.innerHTML = bodyHtml
  if (!phaseChanged && openFolds.length > 0) {
    const nextFolds = container.querySelectorAll('details[data-fold]')
    for (let i = 0; i < nextFolds.length; i += 1) {
      const f = nextFolds[i] as HTMLDetailsElement
      const key = f.getAttribute('data-fold')
      if (key !== null && openFolds.indexOf(key) !== -1) f.open = true
    }
  }
}
