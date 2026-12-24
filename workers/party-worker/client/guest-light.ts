// ============================================================
// Party guest light — the colour each guest has
// ============================================================
//
// Every screen writes their name in it, and their cheers go up in it: a light
// on the TV says whose it is.

import { byId, escapeHtml } from './common'
import type { Rgb } from './fireworks'

/** Far enough apart for colour-blind eyes too. Blue is for buttons, gold for
 * scores and red for trouble, so nobody has those. */
export const GUEST_LIGHTS: readonly Rgb[] = [
  [255, 107, 176],
  [99, 242, 220],
  [184, 240, 74],
  [157, 134, 255],
  [255, 122, 31],
  [63, 212, 106],
]

/** Which of them a guest has (g1, g2 and so on): the first few to come all have
 * another one. */
export function placeOf(guestId: string): number {
  const n = parseInt(guestId.slice(1), 10)
  return (n > 0 ? n - 1 : 0) % GUEST_LIGHTS.length
}

export const lightOf = (guestId: string): Rgb => GUEST_LIGHTS[placeOf(guestId)]

/** The same as CSS takes it, */
export const inkOf = (guestId: string): string =>
  `rgb(${lightOf(guestId).join()})`
/** and as an element does. */
export const inkAttr = (guestId: string): string =>
  `style="color:${inkOf(guestId)}"`

export interface Named {
  guestId: string
  guestName: string
}

/** Writes a name in its colour, where nothing else stands. */
export function setName(id: string, { guestId, guestName }: Named): void {
  const host = byId(id)
  host.textContent = guestName
  host.style.color = inkOf(guestId)
}

/** The same within a line. */
export const nameHtml = ({ guestId, guestName }: Named): string =>
  `<span ${inkAttr(guestId)}>${escapeHtml(guestName)}</span>`

/** "Marta, Ivo and 3 more". */
export function namesHtml(people: readonly Named[]): string {
  const [first, second, third] = people.map(nameHtml)
  if (first === undefined) return ''
  if (second === undefined) return first
  if (third === undefined) return `${first} and ${second}`
  const last = people.length === 3 ? third : `${people.length - 2}\u00a0more`
  return `${first}, ${second} and ${last}`
}
