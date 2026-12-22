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
  // At its right end, at the verdict: what the tempo did. `{percent}` is by
  // how much, with its sign, written by code: "10%".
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

export const LIT_PENDULUM = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-pendulum',
  EN,
)
