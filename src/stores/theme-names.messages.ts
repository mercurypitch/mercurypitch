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

/**
 * The longest name the end of the Appearance row holds, measured in a
 * store-contents build in Inter 400 at 14 px (6.88 px a character): it never
 * wraps, and is cut off with "…" at half the row, 160 px on a phone 390 px
 * wide and 125 px on one of 320, where 15 letters stand whole. The list the
 * row opens has twice the room.
 */
const BUDGETS = {
  dark: 15,
  light: 15,
  midnight: 15,
  forest: 15,
  ocean: 15,
  cyberpunk: 15,
  rose: 15,
  amber: 15,
  slate: 15,
  timeOfDay: 15,
} as const

export const THEME_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:theme-names',
  EN,
  {
    es: () => import('./theme-names.messages.es'),
    de: () => import('./theme-names.messages.de'),
    fr: () => import('./theme-names.messages.fr'),
    it: () => import('./theme-names.messages.it'),
    hr: () => import('./theme-names.messages.hr'),
  },
  { budgets: BUDGETS },
)
