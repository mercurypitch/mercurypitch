// ============================================================
// Party guest light — the colour each player has across TV and phones
// ============================================================

import { byId, escapeHtml } from './dom'

export type Rgb = readonly [number, number, number]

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

/** Which colour a guest has (g1, g2, ...): the first six all get distinct ones. */
export function placeOf(guestId: string): number {
  const n = parseInt(guestId.slice(1), 10)
  return (n > 0 ? n - 1 : 0) % GUEST_LIGHTS.length
}

export const lightOf = (guestId: string): Rgb =>
  GUEST_LIGHTS[placeOf(guestId)] ?? GUEST_LIGHTS[0]

export const inkOf = (guestId: string): string =>
  `rgb(${lightOf(guestId).join()})`

export const inkAttr = (guestId: string): string =>
  `style="color:${inkOf(guestId)}"`

export interface Named {
  guestId: string
  guestName: string
}

export function setName(id: string, { guestId, guestName }: Named): void {
  const host = byId(id)
  host.textContent = guestName
  host.style.color = inkOf(guestId)
}

export const nameHtml = ({ guestId, guestName }: Named): string =>
  `<span ${inkAttr(guestId)}>${escapeHtml(guestName)}</span>`

/** "Marta, Ivo and 3 more" (or custom connector/more labels for i18n). */
export function namesHtml(
  people: readonly Named[],
  andWord = 'and',
  moreWord = 'more',
): string {
  const [first, second, third] = people.map(nameHtml)
  if (first === undefined) return ''
  if (second === undefined) return first
  if (third === undefined) return `${first} ${andWord} ${second}`
  const last =
    people.length === 3
      ? third
      : `${people.length - 2}\u00a0${escapeHtml(moreWord)}`
  return `${first}, ${second} ${andWord} ${last}`
}
