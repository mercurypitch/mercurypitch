// ============================================================
// The pendulum's words: Drift's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Drift plays a train of eleven clicks: five hold their
// tempo, and the six after them gain a little, lose a little, or hold. In
// Merc's room its instrument is a pendulum over a row of eleven beads, one
// for each click, with a bracket under the first five and one under the other
// six. Under those a line stands for the tempo, and at the verdict it bends
// the way the tempo went. The train is always this long, so its numbers are
// written here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn, all of it in lower case but the verdict ──
  // Under the first bracket, and under the second:
  fiveSteady: 'five steady',
  thenSix: 'then six more',
  // Over the line's left end.
  tempo: 'tempo',
  // Over its right end, or under it for a tempo that gained, at the verdict:
  // what the tempo did. `{percent}` is by how much, with its sign, written by
  // code: "10%".
  went: select({
    steady: 'Held steady',
    faster: 'Gained {percent}',
    slower: 'Lost {percent}',
  }),

  // ── The instrument's name, to a screen reader ──
  // Before a train, and while the answer is due:
  atRest: 'A pendulum over eleven beads at rest',
  // While it plays: which of its clicks has sounded last.
  click: 'A pendulum over eleven beads, click {click} of 11',
  // At the verdict. `{number}` is by how much, without its sign: "10".
  told: select({
    steady: 'A pendulum over eleven beads: the tempo held steady',
    faster: 'A pendulum over eleven beads: the tempo gained {number} percent',
    slower: 'A pendulum over eleven beads: the tempo lost {number} percent',
  }),
} as const

export type LitPendulumMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   fiveSteady    under the first bracket: 147 px of Inter 500 at 12 px (5.98
 *                 px a character)
 *   thenSix       under the second: 180 px
 *   went          at the tempo line's right end, on the side the line bends
 *                 away from: 180 px of Inter 600 at 13 px (6.53), as wide as
 *                 the bracket over it, 27 drawn
 *
 * `{percent}` is 4 characters as drawn ("2.4%"), and the budget gets back what
 * it counts over that as written: went 32.
 */
const BUDGETS = {
  fiveSteady: 24,
  thenSix: 30,
  went: 32,
} as const

export const LIT_PENDULUM = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-pendulum',
  EN,
  {
    es: () => import('./lit-pendulum.messages.es'),
    de: () => import('./lit-pendulum.messages.de'),
    fr: () => import('./lit-pendulum.messages.fr'),
    it: () => import('./lit-pendulum.messages.it'),
    hr: () => import('./lit-pendulum.messages.hr'),
  },
  { budgets: BUDGETS },
)
