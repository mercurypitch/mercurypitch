// ============================================================
// Leap's words: two notes sound, and what is the interval between them?
// ============================================================
//
// TRANSLATOR NOTE. Leap is a drill of the Ear Lab about intervals, the
// distance from one note to another. Two notes sound, one after the other, up
// or down and in no key, and the singer names the interval on one of twelve
// pads, from a minor second to an octave. It is not the exercise Leap of the
// Sing screen, where the singer sings the leap.
//
// The names on the pads ("Minor 2nd", and "m2" for short) are in
// src/lib/ear/banks.messages.ts. The same intervals stand here as a sentence
// has them.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Shape), and what of it.
  measures: '{faculty} · interval',
  // Home is the drill that asks for a note's place in its key, the hearing
  // that helps with real music ("that transfers"), and the spans are the
  // intervals. A drill is called by the name it has in
  // src/lib/ear/drills.messages.ts.
  description:
    'Two notes, one distance. Name the interval. The supporting vocabulary drill: Home trains the hearing that transfers, Leap names the spans inside it.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'Two notes. Name the distance between them.',

  // ── The answer is due ──
  // Said over the stage; also the pads' name to a screen reader.
  question: 'Which interval was that?',

  // ── An interval in a sentence ──
  // After "That was" and "answered" (identification-drill.messages.ts), in
  // Merc's line over the plate, "Perfect 5th slipped to Perfect 4th twice."
  // (merc/merc-lines.messages.ts), and in the Ear Report's, "Minor 3rd slips
  // to Major 3rd the most." (merc/report.messages.ts). In those two lines it
  // is the second name of the pair: the first opens the line, and is the
  // pad's own. English keeps the pad's name everywhere. A language may want
  // an article, small letters or whole words here.
  inLine: select({
    'leap:m2': 'Minor 2nd',
    'leap:M2': 'Major 2nd',
    'leap:m3': 'Minor 3rd',
    'leap:M3': 'Major 3rd',
    'leap:P4': 'Perfect 4th',
    'leap:TT': 'Tritone',
    'leap:P5': 'Perfect 5th',
    'leap:m6': 'Minor 6th',
    'leap:M6': 'Major 6th',
    'leap:m7': 'Minor 7th',
    'leap:M7': 'Major 7th',
    'leap:P8': 'Octave',
  }),

  // ── After a miss ──
  // The button that plays the two intervals side by side says them in its
  // name to a screen reader, "Compare: the fifth, then your fourth"
  // (merc/merc-lines.messages.ts): the right one here, with its article, and
  // under it the one the singer named, after "your". A musician leaves
  // "perfect" out of the fourth and the fifth.
  compareAnswer: select({
    'leap:m2': 'the minor second',
    'leap:M2': 'the major second',
    'leap:m3': 'the minor third',
    'leap:M3': 'the major third',
    'leap:P4': 'the fourth',
    'leap:TT': 'the tritone',
    'leap:P5': 'the fifth',
    'leap:m6': 'the minor sixth',
    'leap:M6': 'the major sixth',
    'leap:m7': 'the minor seventh',
    'leap:M7': 'the major seventh',
    'leap:P8': 'the octave',
  }),
  comparePick: select({
    'leap:m2': 'minor second',
    'leap:M2': 'major second',
    'leap:m3': 'minor third',
    'leap:M3': 'major third',
    'leap:P4': 'fourth',
    'leap:TT': 'tritone',
    'leap:P5': 'fifth',
    'leap:m6': 'minor sixth',
    'leap:M6': 'major sixth',
    'leap:m7': 'minor seventh',
    'leap:M7': 'major seventh',
    'leap:P8': 'octave',
  }),
  // How the right one differs from the one named, by its semitones: under the
  // verdict, before "Compare plays the two side by side."
  wider: select({
    '1': 'One semitone wider.',
    '2': 'Two semitones wider.',
    '3': 'Three semitones wider.',
    '4': 'Four semitones wider.',
    '5': 'Five semitones wider.',
    '6': 'Six semitones wider.',
    '7': 'Seven semitones wider.',
    '8': 'Eight semitones wider.',
    '9': 'Nine semitones wider.',
    '10': 'Ten semitones wider.',
    '11': 'Eleven semitones wider.',
  }),
  narrower: select({
    '1': 'One semitone narrower.',
    '2': 'Two semitones narrower.',
    '3': 'Three semitones narrower.',
    '4': 'Four semitones narrower.',
    '5': 'Five semitones narrower.',
    '6': 'Six semitones narrower.',
    '7': 'Seven semitones narrower.',
    '8': 'Eight semitones narrower.',
    '9': 'Nine semitones narrower.',
    '10': 'Ten semitones narrower.',
    '11': 'Eleven semitones narrower.',
  }),
} as const

export type LeapDrillMessages = typeof EN

export const LEAP_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-leap-drill',
  EN,
  {
    es: () => import('./leap-drill.messages.es'),
    de: () => import('./leap-drill.messages.de'),
    fr: () => import('./leap-drill.messages.fr'),
    it: () => import('./leap-drill.messages.it'),
    hr: () => import('./leap-drill.messages.hr'),
  },
)
