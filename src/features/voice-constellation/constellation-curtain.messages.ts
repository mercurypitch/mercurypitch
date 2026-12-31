// ============================================================
// The constellation's curtain, the messages: it is on its way
// ============================================================
//
// TRANSLATOR NOTE. Voice Constellation is the map of famous singers in a
// night sky, lit by the matches a singer has saved in Voice Mirror (a name,
// kept in English). Its own words are in voice-constellation.messages.ts:
// call it here what it is called there. These stand on a small card over the
// page while the map loads, mostly for less than a second, or when it could
// not. The card has a symbol before its words and a round button after them.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // It loads: a heading, a line under it, and the button's name.
  opening: 'Opening your voice constellation',
  restoring: 'Restoring your saved Voice Mirror history…',
  cancel: 'Cancel opening voice constellation',
  // It could not load.
  failed: 'The constellation could not open',
  tryAgain: 'Close this view and try again.',
  close: 'Close voice constellation',
} as const

export type ConstellationCurtainMessages = typeof EN

/**
 * The longest text the card holds on two lines, measured in the website's
 * build at 390 by 844 (the app has a screen of its own for the map): 176 px
 * between the symbol and the button.
 *
 *   opening, failed      Inter 650 at 16 px (8.07 px a character)
 *   restoring, tryAgain  Inter 400 at 13.12 px (6.48 px)
 *
 * The card grows with a longer one. `cancel` and `close` are the button's
 * names to a screen reader.
 */
const BUDGETS = {
  opening: 42,
  restoring: 52,
  failed: 42,
  tryAgain: 52,
} as const

export const CONSTELLATION_CURTAIN = /* @__PURE__ */ defineCopy(
  'i18n:constellation-curtain',
  EN,
  {
    es: () => import('./constellation-curtain.messages.es'),
    de: () => import('./constellation-curtain.messages.de'),
    fr: () => import('./constellation-curtain.messages.fr'),
    it: () => import('./constellation-curtain.messages.it'),
    hr: () => import('./constellation-curtain.messages.hr'),
  },
  { budgets: BUDGETS },
)
