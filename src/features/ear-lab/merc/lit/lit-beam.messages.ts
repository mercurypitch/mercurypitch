// ============================================================
// The beam's words: The Pull's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. The Pull sounds two notes of a key and asks which one
// leans harder, wanting to move on to the note beside it. In Merc's room its
// instrument is a balance: a beam of light with a pan for each note, the
// first on the left and the second on the right. It stays level while the
// notes sound, and at the verdict it tips toward the note that leans harder.
// Nearly all of these words are the instrument's name, which a screen reader
// says as the question goes; the two pans' names are drawn.
//
// `{leaning}` is what the harder note does and `{other}` what the other does,
// each whole, from src/lib/ear/tendency.messages.ts: "Ti leaning to Do′",
// "Mi at rest".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Before the notes, and while the answer is due:
  level: 'A beam with two pans, level',
  // While each of the two sounds:
  sounding: select({
    first: 'A beam with two pans, the first note sounding',
    second: 'A beam with two pans, the second note sounding',
  }),
  // At the verdict, by which of the two leans harder:
  tipped: select({
    first: 'A beam tipped toward the first note: {leaning}; {other}',
    second: 'A beam tipped toward the second note: {leaning}; {other}',
  }),
  // The same where the other note says nothing of itself. No drill draws
  // this today.
  tippedAlone: select({
    first: 'A beam tipped toward the first note: {leaning}',
    second: 'A beam tipped toward the second note: {leaning}',
  }),

  // Under each pan, all the time: which of the two notes it holds.
  pan: select({ first: 'First', second: 'Second' }),
} as const

export type LitBeamMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   pan           centered under its pan, 63 px from the screen's edge while
 *                 the beam is level, and never on two lines: 94 px between
 *                 that edge's 16 px margin and as far the other way, in Inter
 *                 600 at 13 px (6.53 px a character)
 */
const BUDGETS = {
  pan: 14,
} as const

export const LIT_BEAM = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-beam',
  EN,
  {
    es: () => import('./lit-beam.messages.es'),
    de: () => import('./lit-beam.messages.de'),
    fr: () => import('./lit-beam.messages.fr'),
    it: () => import('./lit-beam.messages.it'),
    hr: () => import('./lit-beam.messages.hr'),
  },
  { budgets: BUDGETS },
)
