// ============================================================
// A staff in words, the messages
// ============================================================
//
// TRANSLATOR NOTE. Two drills of the website's Exercises page write notes on
// a staff, the five lines music is written on: Read the Note shows one note
// at a time and asks for its letter, and Sight-Singing shows a short line to
// sing. These are the words both use: for the clef, and for a screen reader,
// which says what the picture shows.
//
//   clef            the sign at the left end of a staff, which says what
//                   notes its lines stand for. Higher voices read the treble
//                   clef and lower ones the bass clef
//   place           where a note sits: on one of the five lines, or in the
//                   space between two. Both are counted from the bottom up
//   ledger line     a short line over or under the staff, added for a note
//                   that lies past its five
//   key signature   the sharps or the flats right after the clef, which
//                   count for every note of the line
//
// Use the words a music teacher uses in your language. A note's letter, C to
// B, is written the same in every language, and the word for its sign is
// translated: {letter} in "F sharp" is the F.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Two rows of small buttons, each with a label ──
  // Which staff to read from. "Both", in Read the Note, takes some notes from
  // one and some from the other.
  clef: 'Clef',
  clefName: select({ treble: 'Treble', bass: 'Bass', both: 'Both' }),
  // In the second row: to call notes by their letters, C to B. The other
  // choices there are a piano's keys, the syllables "Do re mi", or nothing.
  letters: 'Letters',

  // ── The picture of one note, for a screen reader ──
  // {place} is one of the places below.
  oneNote: select({
    treble: 'Treble staff. A note: {place}.',
    bass: 'Bass staff. A note: {place}.',
  }),

  // ── Where a note sits ──
  // Said by the screen reader, and by Merc after a wrong answer: "That is G:
  // the second line."
  place: select({
    justBelow: 'just below the bottom line',
    bottomLine: 'the bottom line',
    bottomSpace: 'the bottom space',
    secondLine: 'the second line',
    secondSpace: 'the second space',
    middleLine: 'the middle line',
    thirdSpace: 'the third space',
    fourthLine: 'the fourth line',
    topSpace: 'the top space',
    topLine: 'the top line',
    justAbove: 'just above the top line',
  }),
  // On a ledger line: the first, the second and so on, counted out from the
  // staff. Few notes lie past the second.
  linesBelow: select({
    '1': 'one ledger line below',
    '2': 'two ledger lines below',
    '3': 'three ledger lines below',
    '4': 'four ledger lines below',
    '5': 'five ledger lines below',
    '6': 'six ledger lines below',
  }),
  linesBelowMany: plural({ other: '{n} ledger lines below' }),
  linesAbove: select({
    '1': 'one ledger line above',
    '2': 'two ledger lines above',
    '3': 'three ledger lines above',
    '4': 'four ledger lines above',
    '5': 'five ledger lines above',
    '6': 'six ledger lines above',
  }),
  linesAboveMany: plural({ other: '{n} ledger lines above' }),
  // In the space past the last of so many ledger lines.
  belowLines: select({
    '1': 'below one ledger line',
    '2': 'below two ledger lines',
    '3': 'below three ledger lines',
    '4': 'below four ledger lines',
    '5': 'below five ledger lines',
    '6': 'below six ledger lines',
  }),
  belowLinesMany: plural({ other: 'below {n} ledger lines' }),
  aboveLines: select({
    '1': 'above one ledger line',
    '2': 'above two ledger lines',
    '3': 'above three ledger lines',
    '4': 'above four ledger lines',
    '5': 'above five ledger lines',
    '6': 'above six ledger lines',
  }),
  aboveLinesMany: plural({ other: 'above {n} ledger lines' }),

  // ── A note with a sign ──
  signed: select({
    sharp: '{letter} sharp',
    flat: '{letter} flat',
    doubleSharp: '{letter} double sharp',
    doubleFlat: '{letter} double flat',
  }),

  // ── A key signature, inside a sentence ──
  // After the key's name: "Treble staff in D major, key signature: two
  // sharps, F sharp and C sharp." {signs} is the list of them.
  noSignature: 'no key signature',
  sharps: select({
    '1': 'key signature: one sharp, {signs}',
    '2': 'key signature: two sharps, {signs}',
    '3': 'key signature: three sharps, {signs}',
    '4': 'key signature: four sharps, {signs}',
    '5': 'key signature: five sharps, {signs}',
    '6': 'key signature: six sharps, {signs}',
    '7': 'key signature: seven sharps, {signs}',
  }),
  flats: select({
    '1': 'key signature: one flat, {signs}',
    '2': 'key signature: two flats, {signs}',
    '3': 'key signature: three flats, {signs}',
    '4': 'key signature: four flats, {signs}',
    '5': 'key signature: five flats, {signs}',
    '6': 'key signature: six flats, {signs}',
    '7': 'key signature: seven flats, {signs}',
  }),
} as const

export type StaffWordsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app: small
 * buttons in a row of 330 px at 390 px, in Inter 600 at 13.76 px (7.1 px a
 * letter). The three clefs of Read the Note have 30 letters between them, and
 * past that the last one moves to a row of its own.
 */
const BUDGETS = {
  clefName: 12,
  letters: 12,
} as const

export const STAFF_WORDS = /* @__PURE__ */ defineCopy(
  'i18n:staff-words',
  EN,
  {},
  { budgets: BUDGETS },
)
