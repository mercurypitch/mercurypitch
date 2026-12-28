// ============================================================
// TV Live Crowd Reactions — floating SVG bursts along the stage edge
// ============================================================
//
// Zero emojis: uses crisp inline SVG icons tinted with each player's neon color.

import { byId, escapeHtml, movesLess } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import type { ReactionKind } from '../games/debate/types'
import { COPY_HR } from '../src/i18n-hr'

const MAX_ACTIVE_BURSTS = 18

function reactionSvg(kind: ReactionKind): string {
  if (kind === 'fire') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 5 6 5 10.5a5 5 0 0 1-10 0c0-2 .9-3.9 2.2-5.4.2 1.6 1 2.4 2.1 2.4C10.5 7.2 11 4.4 12 2z"/></svg>'
  }
  if (kind === 'nonsense') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>'
}

function reactionLabel(kind: ReactionKind): string {
  if (kind === 'fire') return COPY_HR.debate.reactFire
  if (kind === 'nonsense') return COPY_HR.debate.reactNonsense
  return COPY_HR.debate.reactApplause
}

export function spawnReactionBurst(
  guestId: string,
  guestName: string,
  kind: ReactionKind,
): void {
  const layer = byId('reactions-layer')
  if (layer.childElementCount >= MAX_ACTIVE_BURSTS) {
    const oldest = layer.firstElementChild
    if (oldest !== null) layer.removeChild(oldest)
  }
  const el = document.createElement('div')
  el.className = 'reaction-burst'
  const color = inkOf(guestId)
  el.style.color = color
  el.style.borderColor = color
  const lane = 8 + Math.floor(Math.random() * 76)
  el.style.left = `${lane}%`
  el.innerHTML = `${reactionSvg(kind)}<span>${escapeHtml(guestName)} · ${escapeHtml(reactionLabel(kind))}</span>`
  layer.appendChild(el)
  window.setTimeout(
    () => {
      if (el.parentNode === layer) layer.removeChild(el)
    },
    movesLess() ? 1400 : 2850,
  )
}
