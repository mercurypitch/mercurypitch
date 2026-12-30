// ============================================================
// Party host singer assignment — host-only Assign control and guest picker
// ============================================================
//
// Lets a host assign any song (on stage or waiting in the queue) to another
// guest in the party. Hidden completely from non-hosts and from one-person
// parties.

import type { PublicGuest, PublicItem, PublicState } from '../src/protocol'
import { escapeHtml } from './common'
import { inkAttr } from './guest-light'
import { isMine, phone } from './guest-state'

const ASSIGN_ICON_ATTRS =
  'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'

export const ICON_ASSIGN = `<svg ${ASSIGN_ICON_ATTRS}><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /><path d="M16 11h6M19 8v6" /></svg>`

const ICON_CHECK = `<svg class="assign-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polyline points="20 6 9 17 4 12" /></svg>`

/** True when this host can assign a song to someone else in the party. */
export function canAssign(state: PublicState, host: boolean): boolean {
  return host && state.guests.length > 1
}

/** Online guests first, then offline guests, preserving join order within each group. */
export function orderedGuests(guests: readonly PublicGuest[]): PublicGuest[] {
  const online: PublicGuest[] = []
  const offline: PublicGuest[] = []
  for (const guest of guests) {
    if (guest.online) online.push(guest)
    else offline.push(guest)
  }
  return online.concat(offline)
}

const ICON_ASSIGN_SM = `<svg class="assign-chip-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /><path d="M16 11h6M19 8v6" /></svg>`

/** True when this phone's guest is actually the bound singer for `item` (not unassigned or planned for another name). */
export function isSingingIt(
  item: PublicItem,
  state: PublicState | null = phone.party,
): boolean {
  if (!isMine(item) || item.unassigned === true) return false
  const me =
    state === null
      ? undefined
      : state.guests.find((g) => g.id === phone.guestId)
  return me !== undefined && item.guestName === me.name
}

/** Inline "Assign" pill shown on unassigned queue rows for hosts. */
export function queueAssignButtonHtml(
  state: PublicState,
  item: PublicItem,
  host: boolean,
): string {
  if (item.unassigned !== true || !canAssign(state, host)) return ''
  return `<button type="button" class="q-assign" data-act="assign-open" data-id="${escapeHtml(item.id)}">${ICON_ASSIGN}<span>Assign</span></button>`
}

/** Compact "Assign" button beside the singer's name on the active stage card (#now). */
export function nowAssignButtonHtml(
  state: PublicState,
  item: PublicItem,
  host: boolean,
  open: boolean,
): string {
  if (!canAssign(state, host) || (state.tvOnline && state.tvBehind)) return ''
  return (
    `<button type="button" class="assign-chip${open ? ' is-open' : ''}" data-act="assign-open" ` +
    `data-id="${escapeHtml(item.id)}" aria-expanded="${String(open)}">${ICON_ASSIGN_SM}<span>Assign</span></button>`
  )
}

/** Guest list for assigning `item`, rendered either inside a queue popover menu
 * (`menu`) or inline inside the stage card (`panel`). */
export function assignPickerHtml(
  state: PublicState,
  item: PublicItem,
  variant: 'menu' | 'panel',
): string {
  const itemId = escapeHtml(item.id)
  const rows = orderedGuests(state.guests)
    .map((guest) => {
      const selected =
        item.unassigned !== true &&
        guest.id === item.guestId &&
        guest.name === item.guestName
      const name = guest.id === phone.guestId ? 'You' : escapeHtml(guest.name)
      const off = guest.online ? '' : '<span class="assign-off">Offline</span>'
      const check = selected ? ICON_CHECK : ''
      return (
        `<button type="button" class="assign-guest" data-act="assign" ` +
        `data-id="${itemId}" data-guest="${escapeHtml(guest.id)}" ` +
        `aria-pressed="${String(selected)}">` +
        `<span class="assign-name" ${inkAttr(guest.id)}>${name}</span>` +
        `${off}${check}</button>`
      )
    })
    .join('')
  const cls = variant === 'menu' ? 'menu assign-menu' : 'assign-panel'
  return (
    `<div class="${cls}" role="group" aria-label="Assign song to a guest">` +
    `<div class="assign-head">Assign to</div>` +
    `<div class="assign-list">${rows}</div></div>`
  )
}
