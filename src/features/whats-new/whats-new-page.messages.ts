// ============================================================
// The release page, the messages: what stands around the news
// ============================================================
//
// TRANSLATOR NOTE. A page over the whole website that says once what a new
// version brought. The news themselves are in whats-new-content.tsx and stay
// in English; these are the lines around them. Read them together: "New in
// 0.9 / What's new / Try it: Start with the Daily Sprint."

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Small, over the title. {version} is a number such as 0.9.
  newIn: 'New in {version}',
  title: "What's new",
  // The cross in the corner, to a screen reader.
  close: "Close what's new",
  // At the foot of each card, in bold, before a sentence that says where to
  // begin.
  tryIt: 'Try it:',
  // Over a list of smaller changes.
  also: 'Also in this release',
  // The button that closes the page.
  start: 'Start singing',
  // Under it. {date} is the release's month, as the news write it.
  footnote:
    '{date} · this page is in the Home header whenever you want it again.',
} as const

export type WhatsNewPageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build:
 *
 *   newIn    284 px of Inter 650 at 11.52 px in capitals, 0.58 px apart
 *            (7.48 px a character)
 *   title    314 px of Inter 700 at 20 px (9.85)
 *   also     332 px of Inter 650 at 16 px (7.85)
 *   start    316 px of Inter 650 at 13.6 px (6.67)
 */
const BUDGETS = {
  newIn: 37,
  title: 30,
  also: 41,
  start: 46,
} as const

export const WHATS_NEW_PAGE = /* @__PURE__ */ defineCopy(
  'i18n:whats-new-page',
  EN,
  {
    es: () => import('./whats-new-page.messages.es'),
    de: () => import('./whats-new-page.messages.de'),
    fr: () => import('./whats-new-page.messages.fr'),
    it: () => import('./whats-new-page.messages.it'),
    hr: () => import('./whats-new-page.messages.hr'),
  },
  { budgets: BUDGETS },
)
