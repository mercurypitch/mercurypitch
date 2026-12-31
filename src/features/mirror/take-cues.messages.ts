// ============================================================
// Around a take, the messages: get ready, and what to sing
// ============================================================
//
// TRANSLATOR NOTE. The words beside the canvas on which somebody sees their
// voice while they sing for Voice Mirror. They read them with one eye and
// sing, so each is as short as it can be. The same words stand under the
// small animated demos of the tasks, which the website's welcome shows too.
//
//   Ready           before a take, while it counts down
//   Your turn       the take is on: sing now

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  ready: 'Ready…',
  // What to do, while the take is on: slide the voice up or down like a
  // siren, hold one note, sing back the note that just sounded, or sing
  // anything at all.
  yourTurn: select({
    'glide-up': 'Your turn. Slide up.',
    'glide-down': 'Your turn. Slide down.',
    hold: 'Your turn. Hold it.',
    match: 'Your turn. Sing it back.',
    free: 'Your turn. Sing anything.',
  }),
  // While a note sounds that is to be sung back: under a demo, and alone and
  // large in the middle of the screen.
  demoListen: 'Listen…',
  listen: 'listen…',
  // The bar that rises with the sound coming in, when a pointer rests on it.
  level: 'Microphone input level',
} as const

export type TakeCuesMessages = typeof EN

/**
 * The longest text each slot holds on one line of 350 px at 390 px, found by
 * drawing English and Spanish in the web build (the page draws in the
 * device's own font: here Inter). A second line pushes the canvas down as the
 * take begins.
 *
 *   ready, yourTurn   over the canvas, 400 and 600 at 22.4 px (10.9 px a
 *                     character). Under a demo they stand small, and hold 46
 *   demoListen        under a demo, 400 at 13.6 px, 316 px wide (6.5 px)
 *   listen            in the middle of the screen, 400 at 25.6 px (12.3 px)
 */
const BUDGETS = {
  ready: 30,
  yourTurn: 30,
  demoListen: 46,
  listen: 27,
} as const

export const TAKE_CUES = /* @__PURE__ */ defineCopy(
  'i18n:take-cues',
  EN,
  {
    es: () => import('./take-cues.messages.es'),
    de: () => import('./take-cues.messages.de'),
    fr: () => import('./take-cues.messages.fr'),
    it: () => import('./take-cues.messages.it'),
    hr: () => import('./take-cues.messages.hr'),
  },
  { budgets: BUDGETS },
)
