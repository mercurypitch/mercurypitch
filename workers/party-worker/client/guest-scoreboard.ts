// ============================================================
// Party phone scoreboard — the host's button, and the top card while it stands
// ============================================================
//
// Between two songs a host can put everybody who sang tonight on the TV. The
// button sits beside "End party"; while the scoreboard stands, the card at the
// top says so to everybody, and gives hosts the way back.

import type { ClientMessage, PublicState } from '../src/protocol'
import { byId, setHtml } from './common'

const ICON_ATTRS =
  'class="act-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const ICON_POWER = `<svg ${ICON_ATTRS}><path d="M18.1 6.2a8.4 8.4 0 1 1-12.2 0" /><line x1="12" y1="2.2" x2="12" y2="11.6" /></svg>`
/** Three steps of a podium. */
const ICON_BOARD = `<svg ${ICON_ATTRS}><path d="M9 21V6h6v15M3 21v-9h6M15 21v-6h6v6M2 21h20" /></svg>`

/** The scoreboard stands on the TV. */
export function boardStands(state: PublicState): boolean {
  return state.scoreboard !== undefined
}

/** A host may put it up: somebody sang, nothing is on stage, and the TV can
 * show it. An older room says none of that, and gets no button. */
export function canShowBoard(state: PublicState, host: boolean): boolean {
  if (!host || state.status !== 'open') return false
  if (boardStands(state)) return true
  return (
    state.current === null &&
    state.tvScoreboard !== false &&
    (state.singers ?? 0) > 0
  )
}

/** The button's face: what a tap does now. */
export function boardButtonHtml(state: PublicState): string {
  const label = boardStands(state) ? 'Close scoreboard' : 'Show scoreboard'
  return `${ICON_BOARD}<span>${label}</span>`
}

/** What a tap on the button says to the room. */
export function boardMessage(id: string): ClientMessage {
  return { t: 'scoreboard', open: id === 'open' }
}

/** The hosts' row at the foot of the page: the scoreboard's button when it
 * can do something, and "End party", which asks for a second tap. */
export function renderEndRow(
  state: PublicState,
  host: boolean,
  armed: boolean,
): void {
  byId('end-row').hidden = !host
  byId('end').hidden = !host
  const end = armed ? 'Tap again to end the party' : 'End party'
  setHtml('end', `${ICON_POWER}<span>${end}</span>`)
  const button = byId('scoreboard')
  const shown = canShowBoard(state, host)
  button.hidden = !shown
  if (!shown) return
  const html = boardButtonHtml(state)
  if (button.getAttribute('data-html') !== html) {
    button.setAttribute('data-html', html)
    button.innerHTML = html
  }
  button.setAttribute('data-id', boardStands(state) ? 'close' : 'open')
}

/** The top card while the scoreboard stands: the same for everybody, with
 * the one way back for hosts. `hint` says what is wrong with the TV. */
export function boardCardHtml(host: boolean, hint = ''): string {
  const close = host
    ? `<div class="actions"><button type="button" class="primary" data-act="scoreboard" data-id="close">Close scoreboard</button></div>`
    : ''
  return `<div class="now-kicker">On the TV</div><div class="now-title">Scoreboard</div>${hint}${close}`
}
