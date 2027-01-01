// ============================================================
// An orb of the Ascent, the messages
// ============================================================
//
// TRANSLATOR NOTE. A week of the Ascent, the website's guided path, is drawn
// as an orb with a ring of seven segments around it, one for each practice
// day. It stands on the Path page and, small, on a card on Home. These are
// its names to a screen reader: nobody sees them.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // How far the week is: `{done}` of its seven days are done, or all of them.
  days: plural({ other: 'Week {done} of {n} days' }),
  complete: 'Week complete',
} as const

export type PathOrbMessages = typeof EN

export const PATH_ORB = /* @__PURE__ */ defineCopy('i18n:path-orb', EN, {})
