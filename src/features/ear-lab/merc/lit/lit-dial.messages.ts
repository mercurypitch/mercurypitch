// ============================================================
// The dial's words: Leap's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Leap plays two notes and asks for the interval between
// them. In Merc's room its instrument is a dial: an arc with a mark for each
// of the twelve semitones of an octave, and a needle that hunts across it
// while the answer is due. At the verdict the needle sweeps to the interval,
// whose name is drawn over the arc (src/lib/ear/banks.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── Drawn, in lower case ──
  // Under the two ends of the arc. The root is the lower of the two notes,
  // where every interval is measured from, and the octave is twelve semitones
  // over it.
  root: 'root',
  octave: 'octave',
  // Under the interval's name, at the verdict: how wide it is, 1 to 12.
  semitones: plural({ one: '{n} semitone', other: '{n} semitones' }),

  // ── The instrument's name, to a screen reader ──
  // Before the notes:
  atRest: 'An arc of twelve semitones at rest',
  // As each of the two sounds. `{note}` is 1 or 2.
  sounding: 'An arc of twelve semitones, note {note} sounding',
  // While the answer is due:
  hunting: 'An arc of twelve semitones, the needle hunting',
  // At the verdict: the interval by its name, "Perfect 5th", and how wide it
  // is. English says "1 semitones" of a minor second here today. A language
  // that has a form for one gives it.
  told: plural({
    other: 'An arc of twelve semitones: {name}, {n} semitones',
  }),
} as const

export type LitDialMessages = typeof EN

export const LIT_DIAL = /* @__PURE__ */ defineCopy('i18n:ear-lit-dial', EN)
