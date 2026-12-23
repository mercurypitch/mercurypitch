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

export const CONSTELLATION_CURTAIN = /* @__PURE__ */ defineCopy(
  'i18n:constellation-curtain',
  EN,
)
