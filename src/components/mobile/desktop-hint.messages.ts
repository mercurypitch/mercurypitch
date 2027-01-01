// ============================================================
// The line that a phone has less than a computer, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website on a phone leaves out what needs a wide
// window. At the foot of the sheet behind More, and of two others, a line
// says so, with a button that copies the website's address, to be opened on
// a computer. The studio is the website's place to write and record music.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The line behind More. The other sheets bring a line of their own.
  studio:
    'The full studio (piano-roll editor, vocal analysis, stem mixing) lives on desktop.',
  // The button beside it, on one line.
  copyLink: 'Copy link',
  // A notice once the address is copied.
  copied: 'Link copied. Open it on your computer',
} as const

export type DesktopHintMessages = typeof EN

/**
 * The longest text the tight slot holds, measured in the web app:
 *
 *   copyLink   101 px of Inter 700 at 12.48 px (7.2 px a letter), in a button
 *              that never wraps. At 320 px wide that leaves the line beside it
 *              117 px
 */
const BUDGETS = {
  copyLink: 14,
} as const

export const DESKTOP_HINT = /* @__PURE__ */ defineCopy(
  'i18n:desktop-hint',
  EN,
  {
    es: () => import('./desktop-hint.messages.es'),
    de: () => import('./desktop-hint.messages.de'),
    fr: () => import('./desktop-hint.messages.fr'),
    it: () => import('./desktop-hint.messages.it'),
    hr: () => import('./desktop-hint.messages.hr'),
  },
  { budgets: BUDGETS },
)
