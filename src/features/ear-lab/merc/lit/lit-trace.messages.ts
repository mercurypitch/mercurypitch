// ============================================================
// The pen's words: Contour's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Contour plays two short tones and asks which way the second
// one went. In Merc's room its instrument is a pen on a sheet of glass. It
// draws the first tone as a level line while it sounds, then waits beside a
// dashed box, since the second tone is the question. At the verdict it draws
// the second line where the tone went: up, down, or level with the first.
//
// How far apart the two were is counted in cents, hundredths of a semitone:
// 400, 200, 100, 50 or 25.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn on the sheet, in lower case ──
  // Over the start of the first line:
  firstTone: 'first tone',
  // Under the dashed box, until the verdict: you say which way it went.
  secondTone: 'the second tone: your call',
  // Over the second line's end, at the verdict: which way it went, by its name
  // in contour-drill.messages.ts, and how far, with its sign, written by code:
  // "Up · 100¢". A tone that was the same has its name alone there.
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  // Before the tones, and as each of the two sounds:
  atRest: 'A pen trace at rest',
  sounding: select({
    first: 'A pen trace, the first tone drawing',
    second: 'A pen trace, the second tone sounding',
  }),
  // While the answer is due:
  waiting: 'A pen trace waiting at the second tone',
  // At the verdict: which way the second tone went, and by how many cents.
  toldUp: plural({
    other: 'A pen trace: the second tone went up, {n} cents',
  }),
  toldDown: plural({
    other: 'A pen trace: the second tone went down, {n} cents',
  }),
  toldSame: 'A pen trace: the second tone was the same',
  // The same where nobody says how far. No drill draws this today.
  toldWay: select({
    up: 'A pen trace: the second tone went up',
    down: 'A pen trace: the second tone went down',
  }),
} as const

export type LitTraceMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   firstTone     over the first line, before the dashes that climb from its
 *                 end to a second tone that went up: 128 px of Inter 500 at
 *                 11 px (5.48 px a character), 22 as drawn. Longer, it stands
 *                 across them
 *   secondTone    under the dashed box and centered on it: 184 px of the same,
 *                 to the padding of the glass
 *   went          over the second line, whose right end it ends at: 128 px of
 *                 Inter 600 at 13 px (6.53), 19 drawn. The way has 12 of them
 *                 (`alone` in contour-drill.messages.ts) and " · 400¢" 7
 *
 * `{way}` and `{cents}` count 12 together as written, so went has 3 for what
 * stands between the two.
 */
const BUDGETS = {
  firstTone: 22,
  secondTone: 33,
  went: 15,
} as const

export const LIT_TRACE = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-trace',
  EN,
  {
    es: () => import('./lit-trace.messages.es'),
    de: () => import('./lit-trace.messages.de'),
    fr: () => import('./lit-trace.messages.fr'),
    it: () => import('./lit-trace.messages.it'),
    hr: () => import('./lit-trace.messages.hr'),
  },
  { budgets: BUDGETS },
)
