// ============================================================
// Two tabs of the website and one library, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer's songs and takes are kept in the browser, and
// every tab of the website reads them. When a new version of the website
// changes how they are kept, one tab does it and the others have to let go.
// A notice at the top of the page then says so, in one of two ways. Each
// begins in bold with its first key and goes on with the second.
//
//   your library   the songs and takes this browser keeps

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // This tab is the old one: nothing works in it until it is loaded again.
  outOfDate: 'This tab is out of date.',
  outOfDateText:
    'Another tab updated Mercury Pitch while you were here. Reload to carry on. Nothing has been lost.',
  // The button beside it.
  reload: 'Reload',
  // This tab is the new one and waits for the old one to be closed.
  waiting: 'Waiting on another tab.',
  waitingText:
    'Mercury Pitch is open somewhere else on an older version, and it is holding your library while this one updates. Close the other tabs and this will carry on. Nothing has been lost.',
} as const

export type DatabaseLifecycleMessages = typeof EN

/**
 * The longest text the tight slot holds, measured in the web build:
 *
 *   reload    Inter 600 at 13 px (6.35 px a character), beside the two lines
 *             of `outOfDate` on the desktop. More, and those take a third. On
 *             a phone it has a row of its own, for 45
 */
const BUDGETS = {
  reload: 23,
} as const

export const DATABASE_LIFECYCLE = /* @__PURE__ */ defineCopy(
  'i18n:database-lifecycle',
  EN,
  {
    es: () => import('./database-lifecycle.messages.es'),
    de: () => import('./database-lifecycle.messages.de'),
    fr: () => import('./database-lifecycle.messages.fr'),
    it: () => import('./database-lifecycle.messages.it'),
    hr: () => import('./database-lifecycle.messages.hr'),
  },
  { budgets: BUDGETS },
)
