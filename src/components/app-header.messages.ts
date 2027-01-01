// ============================================================
// The bar over every page of the website's app, the messages
// ============================================================
//
// TRANSLATOR NOTE. At the top of the page stand a menu button, the website's
// name with a line under it, the tabs, the account, and at the far right a
// small pill: the version's number and a heart. On the tabs to sing or play
// from, the line under the name gives way to what is loaded there.
//
// MercuryPitch is a name.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The button with three lines, which opens the side panel.
  menu: 'Menu',
  // The tip over the website's name, which leads to the tab where one sings,
  // and the name's own words to a screen reader.
  toPractice: 'Go to Practice',
  toPracticeName: 'MercuryPitch: go to Practice',
  // Under the name: what the website is for.
  tagline: 'Voice Pitch Practice',
  // The tip over what is loaded. {song} is its title, and {character} the
  // singer who sings it for you, by name.
  loaded: 'Now loaded: {song} (Click to change)',
  loadedWith: 'Now loaded: {song} · {character} (Click to change)',
  // For a melody that nobody has named.
  untitled: 'Untitled',

  // ── The pill at the far right ──
  // The version's tip: its number, and the build in letters and figures.
  whatsNew: "MercuryPitch v{version} ({build}): what's new",
  // The version, to a screen reader. A changelog lists what each version
  // changed.
  changelog: 'Show the changelog',
  // The heart: it leads to the ways to pay for the website's upkeep.
  support: 'Support MercuryPitch',
} as const

export type AppHeaderMessages = typeof EN

/**
 * The longest text the tight slot holds, measured in the web build:
 *
 *   tagline    260 px of Inter 400 at 12.8 px (6.14 px a character), from
 *              769 px up. A phone's header has no line under the name
 */
const BUDGETS = {
  tagline: 41,
} as const

export const APP_HEADER = /* @__PURE__ */ defineCopy(
  'i18n:app-header',
  EN,
  {
    es: () => import('./app-header.messages.es'),
    de: () => import('./app-header.messages.de'),
    fr: () => import('./app-header.messages.fr'),
    it: () => import('./app-header.messages.it'),
    hr: () => import('./app-header.messages.hr'),
  },
  { budgets: BUDGETS },
)
