// ============================================================
// Voice Mirror, the messages: an account to keep the voiceprints in
// ============================================================
//
// TRANSLATOR NOTE. The last thing under the results of Voice Mirror, for a
// visitor who has no account. Nothing is held back to make the case: their
// voiceprint (the picture of their voice) stays saved in this browser either
// way.
//
// What the launch gift is and does is said in words of their own, which stand
// under `gift` here.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  title: 'Keep your voiceprints',
  body: 'A free account keeps every one you make, this one included, on any device you sign in on.',
  // The button, and in its place while the form it opens is loading.
  create: 'Create my free account',
  opening: 'Opening…',
  // The form could not be loaded: the network is gone, or the website was
  // updated in the meantime.
  noForm:
    "The sign-up form didn't load. Check your connection and reload the page; your voiceprint stays saved here.",
  // Over what a new account is given at the moment, small, with the day it
  // ends after it where there is one: "Launch gift · until 1 January".
  gift: 'Launch gift',
  until: 'until {date}',
  // The visitor went to sign in with Google, changed their mind there and is
  // back. In the corner of the page, for a few seconds.
  canceled: 'Google sign-in was canceled.',
} as const

export type MirrorAccountMessages = typeof EN

/**
 * The longest text each tight slot holds, found by drawing English and
 * Spanish in the web build. The page draws in the device's own font: here
 * Inter.
 *
 *   title    one line of 308 px at 390 px, 700 at 19.2 px (9.5 px a
 *            character)
 *   create,  a button on one line of 308 px, 600 at 16.8 px (8.2 px)
 *   opening
 *   gift     700 at 12 px in capitals. The day goes under it where the two do
 *            not fit side by side
 *   until    the same, and it never wraps, so it was measured at 320 px: 224
 *            px hold 26 characters, a dot before it and the longest day among
 *            them ("23 de septiembre", 16)
 */
const BUDGETS = {
  title: 30,
  create: 30,
  opening: 30,
  gift: 27,
  until: 15,
} as const

export const MIRROR_ACCOUNT = /* @__PURE__ */ defineCopy(
  'i18n:mirror-account',
  EN,
  {
    es: () => import('./mirror-account.messages.es'),
    de: () => import('./mirror-account.messages.de'),
    fr: () => import('./mirror-account.messages.fr'),
    it: () => import('./mirror-account.messages.it'),
    hr: () => import('./mirror-account.messages.hr'),
  },
  { budgets: BUDGETS },
)
