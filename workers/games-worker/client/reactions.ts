// ============================================================
// TV Live Crowd Reactions — textless glowing SVG medallions along the stage
// ============================================================
//
// Zero emojis and zero text captions (no player name or sound label on screen):
// pure visual burst in the guest's light color paired with synthesized TV audio.

import { byId, movesLess } from '../../party-shared/client/dom'
import { inkOf } from '../../party-shared/client/guest-light'
import type { ReactionKind } from '../games/debate/types'

const MAX_ACTIVE_BURSTS = 18
const DRIFT_CLASSES = ['is-drift-l', 'is-drift-c', 'is-drift-r'] as const

function reactionSvg(kind: ReactionKind): string {
  if (kind === 'fire') {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 2.2c.4 3.2 4.6 5.4 4.6 10.1a5.2 5.2 0 0 1-10.4 0c0-2.1 1-4.1 2.4-5.6.2 1.5 1 2.4 2.1 2.4-1-2.5-.2-5.1 1.3-6.9z"/></svg>'
  }
  if (kind === 'nonsense') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15c2-4 4 4 6 0s4 4 6 0 4 4 4 0"/><path d="M6 8l2.5 2.5M18 8l-2.5 2.5M12 6v3"/></svg>'
  }
  // Applause: radiating celebratory burst lines + double spark
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/></svg>'
}

export function spawnReactionBurst(guestId: string, kind: ReactionKind): void {
  const layer = byId('reactions-layer')
  if (layer.childElementCount >= MAX_ACTIVE_BURSTS) {
    const oldest = layer.firstElementChild
    if (oldest !== null) layer.removeChild(oldest)
  }
  const el = document.createElement('div')
  const drift =
    DRIFT_CLASSES[Math.floor(Math.random() * DRIFT_CLASSES.length)] ??
    'is-drift-c'
  el.className = `reaction-burst is-${kind} ${drift}`
  const color = inkOf(guestId)
  el.style.color = color
  el.style.borderColor = color
  const lane = 10 + Math.floor(Math.random() * 80)
  el.style.left = `${lane}%`
  el.innerHTML = reactionSvg(kind)
  layer.appendChild(el)
  window.setTimeout(
    () => {
      if (el.parentNode === layer) layer.removeChild(el)
    },
    movesLess() ? 1300 : 2500,
  )
}
