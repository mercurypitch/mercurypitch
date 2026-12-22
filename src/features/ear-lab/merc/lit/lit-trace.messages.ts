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

export const LIT_TRACE = /* @__PURE__ */ defineCopy('i18n:ear-lit-trace', EN)
