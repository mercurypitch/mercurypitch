// ============================================================
// Break glass with your voice, what changed since the last visit
// ============================================================
//
// TRANSLATOR NOTE. One line under the results of a session, and on the card a
// singer can send: "Since Tue: target +2 semitones · lock -1.2s · 52¢
// tighter". The words of the game are explained in
// src/features/glass/glass-room.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // {day} is the day of the last visit, cut short as the language does it
  // ("Tue"), and {changes} is one to three of the lines below, with " · "
  // between two.
  since: 'Since {day}: {changes}',
  // How much higher or lower the glass's note is. {n} has its sign: "+2" or
  // "-2".
  target: plural({
    one: 'target {n} semitone',
    other: 'target {n} semitones',
  }),
  // How much longer or shorter the note was held, in seconds with one decimal.
  // {seconds} has its sign: "+0.8".
  lock: 'lock {seconds}s',
  // How much closer to the note, or further from it. {cents} has its sign
  // for cents: "52¢".
  precision: select({ tighter: '{cents} tighter', looser: '{cents} looser' }),
} as const

export type GlassSinceMessages = typeof EN

/**
 * The longest text each part holds, so that all four stand on the card's one
 * line together, 1080 px in Inter 500 at 32 px: it neither wraps nor is cut
 * short, and a longer one leaves the picture. Under the results the line
 * wraps.
 *
 *   since       {day} is drawn with 3 or 4 characters. {changes} is the three
 *               below, and takes nothing from this one
 *   target      {n} with 2 or 3
 *   lock        {seconds} with 4 or 5
 *   precision   {cents} with 3 to 5
 */
const BUDGETS = {
  since: 23,
  target: 21,
  lock: 17,
  precision: 17,
} as const

export const GLASS_SINCE = /* @__PURE__ */ defineCopy(
  'i18n:glass-since',
  EN,
  {
    es: () => import('./glass-since.messages.es'),
    de: () => import('./glass-since.messages.de'),
    fr: () => import('./glass-since.messages.fr'),
    it: () => import('./glass-since.messages.it'),
    hr: () => import('./glass-since.messages.hr'),
  },
  { budgets: BUDGETS },
)
