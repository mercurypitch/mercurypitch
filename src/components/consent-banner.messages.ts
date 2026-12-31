// ============================================================
// The cookie banner and Cookie settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. The bar at the foot of the website that asks whether
// Google may set cookies there. The same bar opens again from "Cookie
// settings" in a page's legal line (legal-links.messages.ts), and then says
// first what this browser holds as the visitor's choice. It is a legal text:
// say what the English says, no more and no less, and let neither answer
// sound like the better one.
//
//   cookies          as other websites in the language call them
//   Pitch detection  the page hearing which note somebody sings, which it
//                    does without sending the sound anywhere
//   either way       whichever of the two buttons is pressed
//
// Google is a name.

import { defineCopy } from '@/lib/i18n/copy'

// `\u00a0` is a space that no line breaks at.

const EN = {
  // The bar's name, to a screen reader.
  name: 'Cookie consent',
  // The question, and right after it in bold `onDevice`. They are one
  // paragraph, and it ends in a link to the document of that name.
  ask: "We'd like to use Google cookies to measure our ads and see how the site is used.",
  onDevice: 'Pitch detection runs on your device either way.',
  privacyNotice: 'Privacy\u00a0Notice',
  // The two answers, of the same size and weight side by side.
  decline: 'Decline',
  accept: 'Accept',

  // ── Cookie settings ──
  // The cross in the corner, to a screen reader.
  close: 'Close cookie settings',
  // Over the question, one of these: what this browser holds. {date} is a
  // whole day, "9 October 2026".
  unchosen: 'You haven\u2019t made a choice for this site yet.',
  accepted: 'You accepted cookies on {date}.',
  declined: 'You declined cookies on {date}.',
  // For a choice whose day is not known.
  acceptedUndated: 'You accepted cookies on this site.',
  declinedUndated: 'You declined cookies on this site.',
  // Right after Decline was pressed here.
  off: 'Google cookies are off for this site.',
} as const

export type ConsentBannerMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build:
 *
 *   decline, accept    86 px each of Inter 600 at 13.6 px (6.64 px a
 *                      character), at 320 px. The two are as wide as each
 *                      other there, and 121 px each at 390
 */
const BUDGETS = {
  decline: 12,
  accept: 12,
} as const

export const CONSENT_BANNER = /* @__PURE__ */ defineCopy(
  'i18n:consent-banner',
  EN,
  {
    es: () => import('./consent-banner.messages.es'),
    de: () => import('./consent-banner.messages.de'),
    fr: () => import('./consent-banner.messages.fr'),
    it: () => import('./consent-banner.messages.it'),
    hr: () => import('./consent-banner.messages.hr'),
  },
  { budgets: BUDGETS },
)
