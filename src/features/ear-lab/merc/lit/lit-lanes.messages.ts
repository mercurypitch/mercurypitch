// ============================================================
// The drum lanes' words: Subdivide's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Subdivide plays two bars on a drum kit and asks for the
// meter. In Merc's room its instrument is three lanes of glass, one under the
// other: the hi-hat, the snare drum and the kick drum. While the bars play
// each hit passes along its lane, and at the verdict the two bars stand there
// whole, with the meter's name ("7/8") over them and, under that, how its
// beats fall.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn ──
  // At each lane's left end, all the time: which drum it is, by the short
  // word a drummer has for it, in lower case.
  lane: select({ hat: 'hat', snare: 'snare', kick: 'kick' }),
  // Under the meter's name, at the verdict. A meter in eighths by the groups
  // its beats fall in, written by code: "two bars of 2 + 2 + 3". One in
  // quarters by its beats, three, four or five of them.
  barsOfGroups: 'two bars of {groups}',
  barsOfBeats: plural({ other: 'two bars of {n} beats' }),

  // ── The instrument's name, to a screen reader ──
  // Before the bars, and while the answer is due:
  atRest: 'The kit on three lanes, hats, snare and kick',
  // While they play:
  playing: 'The kit on three lanes, playing',
  // At the verdict: the meter, and one of the two lines drawn under it.
  told: 'The kit on three lanes: {metre}, {bars}',
} as const

export type LitLanesMessages = typeof EN

export const LIT_LANES = /* @__PURE__ */ defineCopy('i18n:ear-lit-lanes', EN)
