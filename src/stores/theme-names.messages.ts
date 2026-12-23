// ============================================================
// The appearances, the messages: the name of each
// ============================================================
//
// TRANSLATOR NOTE. The app has nine sets of colors to be drawn in, and each
// has a name. A phone offers the first two, Dark and Light, in Settings,
// under Appearance. The other seven, and Time of day, are chosen on the
// website, and stand on a phone only as the choice that is in force. A name
// stands alone, in a list or at the end of the Appearance row. The screen's
// own words are in appearance.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The two a phone offers. `appearance.messages.ts` says "Dark or light" in
  // a sentence: use the same two words.
  dark: 'Dark',
  light: 'Light',
  // Seven more, each after its colors: dark with a red glow, green, deep
  // blue, neon on black, dark pink, dark gold, blue-gray. Names more than
  // descriptions: a language may keep Cyberpunk.
  midnight: 'Midnight',
  forest: 'Forest',
  ocean: 'Ocean',
  cyberpunk: 'Cyberpunk',
  rose: 'Rose',
  amber: 'Amber',
  slate: 'Slate',
  // No set of colors but a way to choose: one by day, another by night.
  timeOfDay: 'Time of day',
} as const

export type ThemeNamesMessages = typeof EN

export const THEME_NAMES = /* @__PURE__ */ defineCopy('i18n:theme-names', EN)
