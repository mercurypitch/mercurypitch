// ============================================================
// How fast two tones beat
// ============================================================
//
// TRANSLATOR NOTE. Two tones almost in tune swell and fade together: they
// beat. The wider they are apart, the faster. The Ear Lab's Beat Hunt says how
// fast at the verdict, inside its own sentence ("The first pair was beating,
// 5.6 beats a second at 40.0¢.", beat-hunt-drill.messages.ts), and beside the
// two strings of light that draw the pair ("Beating · 5.6 beats a second",
// merc/lit/lit-strings.messages.ts). It follows a comma or a dot there.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // One beat a second or more. `{n}` has at most one decimal, "5.6", and
  // is whole from ten up.
  second: plural({
    one: '{n} beat a second',
    other: '{n} beats a second',
  }),
  // Slower than that: the time from one beat to the next, in seconds, "1.4".
  every: 'a beat every {seconds} s',
  // The two tones are in tune. No screen draws this today: the pair in the
  // question is always a little out.
  none: 'no beating',
} as const

export type BeatRateMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   second, every beside the string that was beating, after the words around
 *                 it ("Beating · ", 18 at most): of 322 px of Inter 600 at 13
 *                 px (6.53 px a character), 48 drawn, 30 are the rate's. The
 *                 verdict, which says it too, wraps
 *
 * `{seconds}` is 4 characters as drawn at the most ("31.5") and counts 9 as
 * written: every gets back the difference.
 */
const BUDGETS = {
  second: 30,
  every: 35,
} as const

export const BEAT_RATE = /* @__PURE__ */ defineCopy(
  'i18n:ear-beat-rate',
  EN,
  {
    es: () => import('./beat-rate.messages.es'),
    de: () => import('./beat-rate.messages.de'),
    fr: () => import('./beat-rate.messages.fr'),
    it: () => import('./beat-rate.messages.it'),
    hr: () => import('./beat-rate.messages.hr'),
  },
  { budgets: BUDGETS },
)
