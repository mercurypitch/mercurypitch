// ============================================================
// Break glass with your voice, the messages of the takes
// ============================================================
//
// TRANSLATOR NOTE. Every rep is recorded, and stands on a small card beside
// the glass: to hear it again, to keep it, or to remove it.
//
//   a take         one rep, recorded. Takes are numbered from 1
//   Keep           save the take on this device, in Hear Yourself, the place
//                  in the app that holds the kept takes. Without it, a take is
//                  gone when the singer leaves the page
//   your numbers   what was measured in the take, which stays when the
//                  recording is removed

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The row of cards, to a screen reader.
  takes: 'Your recorded takes',

  // ── On a card ──
  // The stylesheet writes it in capitals.
  take: 'Take {n}',
  // After it: for the take that broke the glass, in capitals too (the
  // stylesheet's)...
  shattered: 'Shattered',
  // ...and for every other one how long it is, in seconds with one decimal:
  // "4.2s". The results say so how long a note was held.
  seconds: '{n}s',
  // The card itself, to a screen reader: it plays the take, and stops it.
  play: select({ play: 'Play take {n}', pause: 'Pause take {n}' }),
  // The button in the card's corner, in capitals (the stylesheet's): before it
  // is pressed, while the take is saved, once it is, and when it could not be.
  keep: select({
    idle: 'Keep',
    saving: 'Saving',
    saved: 'Kept',
    error: 'Retry keep',
  }),
  // The same button to a screen reader. The history is Hear Yourself.
  keepName: select({
    keep: 'Keep take {n} in voice history',
    kept: 'Kept take {n} in voice history',
    retry: 'Retry keeping take {n} in voice history',
  }),
  // The cross on the card, to a screen reader, and its tip.
  remove: 'Remove take {n}',
  removeHint: 'Remove this take (your numbers stay)',
  // Under the cards, when saving takes longer than a moment. To re-index is to
  // sort again what is already kept.
  slowSave:
    'Still saving: the first save after an update re-indexes the recordings kept on this device. It can take a minute; nothing is lost.',

  // ── Notices, after Keep ──
  kept: 'Take kept in Hear Yourself on this device.',
  // The browser gives the website too little room on the disk.
  noRoom:
    'This device is too low on browser storage to keep the take. Export or clear space, then retry.',
  // Glass is this room (glass-landing.messages.ts `name`).
  notKept:
    'The take could not be kept. Your session copy is still here; retry before leaving Glass.',
} as const

export type GlassTakesMessages = typeof EN

/**
 * The longest text each tight place holds. A card is 200 px wide on a phone, a
 * row of them to swipe, and 172 px in the column beside the glass, in a window
 * of 880 px and more. The head of a card, over its waveform, has 122 px there
 * and 94 px here for two texts and the 8 px between them:
 *
 *   take       capitals of Inter at 11 px. {n} is drawn with one or two
 *              characters
 *   seconds    a typewriter face at 10.5 px, {n} with three ("4.2")
 *   shattered  capitals of Inter at 10 px behind a small picture. The English
 *              gives `take` a second line, and in the column it runs under the
 *              card's cross: no longer than it is
 *   keep       the button under the waveform, capitals of the browser's own
 *              button face at 13.3 px, in 134 px
 */
const BUDGETS = {
  take: 8,
  shattered: 9,
  seconds: 6,
  keep: 14,
} as const

export const GLASS_TAKES = /* @__PURE__ */ defineCopy(
  'i18n:glass-takes',
  EN,
  {
    es: () => import('./glass-takes.messages.es'),
    de: () => import('./glass-takes.messages.de'),
    fr: () => import('./glass-takes.messages.fr'),
    it: () => import('./glass-takes.messages.it'),
    hr: () => import('./glass-takes.messages.hr'),
  },
  { budgets: BUDGETS },
)
