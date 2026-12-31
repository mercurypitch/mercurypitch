// ============================================================
// The Ear Lab's item banks, the messages: intervals, chords, gaps,
// rhythms and phrases by name
// ============================================================
//
// TRANSLATOR NOTE. Each of these drills asks about a set of things a
// musician can name, and answers with their names: Leap's twelve
// intervals, Stack's six chords, Contour's gaps, Pulse's and the Chart's
// rhythms, Echo's phrases. Use the words a music teacher uses in your
// language.
//
// A name has two forms, side by side below: the name in full, and
// `...Short`, the few characters a musician writes for it. Leap's and
// Stack's answer pads show the short form large with the name under it,
// and a list may give the short form alone ("Only P4, TT, P5 and P8 this
// time"). The Ear Report puts a name in a sentence as it is written here:
// "You answer Minor 3rd as Major 3rd twice."

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Leap: the interval between two notes ──
  // The short forms are an interval's own signs: m is minor, M is major,
  // P is perfect, TT the tritone, and the figure is its size. Write the
  // ones your language's musicians write.
  minorSecond: 'Minor 2nd',
  minorSecondShort: 'm2',
  majorSecond: 'Major 2nd',
  majorSecondShort: 'M2',
  minorThird: 'Minor 3rd',
  minorThirdShort: 'm3',
  majorThird: 'Major 3rd',
  majorThirdShort: 'M3',
  perfectFourth: 'Perfect 4th',
  perfectFourthShort: 'P4',
  tritone: 'Tritone',
  tritoneShort: 'TT',
  perfectFifth: 'Perfect 5th',
  perfectFifthShort: 'P5',
  minorSixth: 'Minor 6th',
  minorSixthShort: 'm6',
  majorSixth: 'Major 6th',
  majorSixthShort: 'M6',
  minorSeventh: 'Minor 7th',
  minorSeventhShort: 'm7',
  majorSeventh: 'Major 7th',
  majorSeventhShort: 'M7',
  octave: 'Octave',
  octaveShort: 'P8',

  // ── Stack: a chord's quality ──
  // The name is an adjective of the chord ("a major chord"). The short
  // forms are chord signs.
  major: 'Major',
  majorShort: 'Maj',
  minor: 'Minor',
  minorShort: 'Min',
  diminished: 'Diminished',
  diminishedShort: 'Dim',
  augmented: 'Augmented',
  augmentedShort: 'Aug',
  suspendedFourth: 'Suspended 4th',
  suspendedFourthShort: 'Sus4',
  dominantSeventh: 'Dominant 7th',
  dominantSeventhShort: '7',

  // ── Contour: how far apart its two tones are ──
  // No screen draws these today: the drill asks only up, down or level.
  wideLeaps: 'Wide leaps',
  wholeSteps: 'Whole steps',
  halfSteps: 'Half steps',
  quarterTones: 'Quarter tones',
  // A hair's breadth, as in the drill Hairline.
  hairlineGaps: 'Hairline gaps',

  // ── Pulse and the Chart: a bar of rhythm ──
  // What to tap, named by where it falls in a bar of four beats. A screen
  // reader says the full name on each dot of a finished run: "A gallop:
  // right". Quarters, eighths and sixteenths are note values; a triplet is
  // three notes in one beat; "one" and "two" are beats, and "the and of
  // two" is the half beat after the second. "Air" is the empty space after
  // a figure, a second bar to rest in. No screen draws the short forms
  // today.
  threeQuarters: 'Three quarters',
  threeQuartersShort: '3 quarters',
  fourQuarters: 'Four quarters',
  fourQuartersShort: '4 quarters',
  restOnTwo: 'A rest on two',
  restOnTwoShort: 'rest on 2',
  andOfTwo: 'The and of two',
  andOfTwoShort: 'and of 2',
  eighthsOnOne: 'Eighths on one',
  eighthsOnOneShort: 'eighths on 1',
  offTheBeat: 'Off the beat',
  offTheBeatShort: 'off the beat',
  eighthRun: 'An eighth run',
  eighthRunShort: 'eighth run',
  tripletOnOne: 'A triplet on one',
  tripletOnOneShort: 'triplet on 1',
  tripletOnTwo: 'A triplet on two',
  tripletOnTwoShort: 'triplet on 2',
  sixteenthsOnOne: 'Sixteenths on one',
  sixteenthsOnOneShort: '16ths on 1',
  // A long and a short, as a horse gallops.
  gallop: 'A gallop',
  gallopShort: 'gallop',
  mixedSubdivisions: 'Mixed subdivisions',
  mixedSubdivisionsShort: 'mixed',
  // A figure that crosses from one bar into the next.
  overTheBarline: 'Over the barline',
  overTheBarlineShort: '2 bars · and',
  tripletWithAir: 'A triplet with air',
  tripletWithAirShort: '2 bars · triplet',
  sixteenthsWithAir: 'Sixteenths with air',
  sixteenthsWithAirShort: '2 bars · 16ths',

  // ── Echo: a phrase to tap back, by its length and its shape ──
  // The figure is how many notes it has. No screen draws these today: a
  // phrase is named by its notes' syllables ("Do Mi Sol"), which are data
  // and not messages.
  echoSteps: '3 · steps',
  echoTriad: '3 · triad',
  echoStepsDown: '3 · steps down',
  echoTurn: '4 · turn',
  echoScaleDown: '5 · scale down',
  echoWalkUp: '4 · walk up',
  echoFifth: '4 · fifth',
  echoArch: '5 · arch',
  echoToHome: '4 · to home',
  echoLeaps: '4 · leaps',
  echoFall: '5 · fall',
  echoSixth: '6 · sixth',
  echoCascade: '6 · cascade',
  echoWide: '6 · wide',
} as const

export type EarBanksMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   an interval   the line under its short form on Leap's pads, four to a
 *                 row: 77.5 px of Inter 500 at 13 px (6.48 px a character).
 *                 One line: a second pushes the short form out of the pad's
 *                 52 px
 *   its Short     the head of a column in the Ear Report's map of Leap,
 *                 twelve to the map: 26 px of Inter 500 at 13 px
 *   a chord       the same line on Stack's pads, three to a row: 104 px.
 *                 These pads are 64 px tall and hold two lines
 *   its Short     the head of a column in the report's map of Stack, six to
 *                 the map: 41.7 px. On its pad it has 104 px of Inter 600
 *                 at 20 px (9.85)
 */
const BUDGETS = {
  minorSecond: 11,
  minorSecondShort: 4,
  majorSecond: 11,
  majorSecondShort: 4,
  minorThird: 11,
  minorThirdShort: 4,
  majorThird: 11,
  majorThirdShort: 4,
  perfectFourth: 11,
  perfectFourthShort: 4,
  tritone: 11,
  tritoneShort: 4,
  perfectFifth: 11,
  perfectFifthShort: 4,
  minorSixth: 11,
  minorSixthShort: 4,
  majorSixth: 11,
  majorSixthShort: 4,
  minorSeventh: 11,
  minorSeventhShort: 4,
  majorSeventh: 11,
  majorSeventhShort: 4,
  octave: 11,
  octaveShort: 4,
  major: 16,
  majorShort: 6,
  minor: 16,
  minorShort: 6,
  diminished: 16,
  diminishedShort: 6,
  augmented: 16,
  augmentedShort: 6,
  suspendedFourth: 16,
  suspendedFourthShort: 6,
  dominantSeventh: 16,
  dominantSeventhShort: 6,
} as const

export const EAR_BANKS = /* @__PURE__ */ defineCopy(
  'i18n:ear-banks',
  EN,
  {
    es: () => import('./banks.messages.es'),
    de: () => import('./banks.messages.de'),
    fr: () => import('./banks.messages.fr'),
    it: () => import('./banks.messages.it'),
    hr: () => import('./banks.messages.hr'),
  },
  { budgets: BUDGETS },
)
