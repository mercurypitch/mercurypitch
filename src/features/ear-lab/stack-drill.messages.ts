// ============================================================
// Stack's words: one chord sounds, and what is its quality?
// ============================================================
//
// TRANSLATOR NOTE. Stack is a drill of the Ear Lab about chords, and a chord is
// a stack of notes, one over another. One chord sounds, built on a different
// note each time, and the singer names its quality on one of six pads: major,
// minor, diminished, augmented, suspended fourth or dominant seventh.
//
// The names on the pads ("Dominant 7th", and "7" for short) are in
// src/lib/ear/banks.messages.ts. The same six stand here as a sentence has
// them.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Color), and what of it.
  measures: '{faculty} · chord quality',
  // The root is the note a chord is built on; roved, it moves from one
  // question to the next. The color of a chord is how it feels to the ear.
  description:
    'One chord, roved root. Name its quality. Color hearing starts here: major and minor first, then the qualities that take years by accident and weeks on purpose.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'One chord. Name its quality.',
  // A lesson's set of some of the six names them in a list, beside Begin, "12
  // rounds · major and dominant 7th", and under it, "Only major and dominant
  // 7th this time, two of the six." (src/lib/ear/subsets.messages.ts).
  inList: select({
    'stack:maj': 'major',
    'stack:min': 'minor',
    'stack:dim': 'diminished',
    'stack:aug': 'augmented',
    'stack:sus4': 'suspended 4th',
    'stack:dom7': 'dominant 7th',
  }),

  // ── The answer is due ──
  // Said over the stage; also the pads' name to a screen reader.
  question: 'Which quality was that?',

  // ── A quality in a sentence ──
  // After "That was" and "answered" (identification-drill.messages.ts), in
  // Merc's line over the plate, "Major slipped to Dominant 7th twice."
  // (merc/merc-lines.messages.ts), and in the Ear Report's, "Major slips to
  // Minor the most." (merc/report.messages.ts). In those two lines it is the
  // second name of the pair: the first opens the line, and is the pad's own.
  // English keeps the pad's name everywhere. A language may want an article,
  // small letters or whole words here.
  inLine: select({
    'stack:maj': 'Major',
    'stack:min': 'Minor',
    'stack:dim': 'Diminished',
    'stack:aug': 'Augmented',
    'stack:sus4': 'Suspended 4th',
    'stack:dom7': 'Dominant 7th',
  }),

  // ── After a miss ──
  // The button that plays the two chords side by side says them in its name to
  // a screen reader, "Compare: the major chord, then your minor chord"
  // (merc/merc-lines.messages.ts): the right one here, with its article, and
  // under it the one the singer named, after "your".
  compareAnswer: select({
    'stack:maj': 'the major chord',
    'stack:min': 'the minor chord',
    'stack:dim': 'the diminished chord',
    'stack:aug': 'the augmented chord',
    'stack:sus4': 'the suspended fourth chord',
    'stack:dom7': 'the dominant seventh chord',
  }),
  comparePick: select({
    'stack:maj': 'major chord',
    'stack:min': 'minor chord',
    'stack:dim': 'diminished chord',
    'stack:aug': 'augmented chord',
    'stack:sus4': 'suspended fourth chord',
    'stack:dom7': 'dominant seventh chord',
  }),
} as const

export type StackDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   inList        a set's names beside Begin on its pad, after the rounds: the
 *                 line has 36 of Inter 500 at 14 px (6.97 px a character), as
 *                 every drill's (`roundsAsking` in
 *                 identification-drill.messages.ts), and "12 rounds · " takes
 *                 12. The one set a lesson asks is major and dominant 7th: the
 *                 two names and the word between them have 24. A longer list
 *                 goes under Begin
 */
const BUDGETS = {
  inList: 16,
} as const

export const STACK_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-stack-drill',
  EN,
  {
    es: () => import('./stack-drill.messages.es'),
    de: () => import('./stack-drill.messages.de'),
    fr: () => import('./stack-drill.messages.fr'),
    it: () => import('./stack-drill.messages.it'),
    hr: () => import('./stack-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
