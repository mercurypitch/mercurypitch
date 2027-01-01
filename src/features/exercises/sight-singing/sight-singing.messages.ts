// ============================================================
// Sight-Singing, the messages
// ============================================================
//
// TRANSLATOR NOTE. Sight-Singing is a drill of the website's Exercises page:
// to sing a line of music from the page, without hearing it first. A short
// line of notes stands on a staff, and the singer holds each note until the
// next one lights up. The words for the staff, its clef and the places of its
// notes are in staff-words.messages.ts, beside Read the Note.
//
//   do, re, mi     the syllables that singers give the notes of a key. They
//                  are written the same in every language
//   octave         the same note higher or lower: a low voice may sing a
//                  high note an octave down
//   {root}         the note a key is built on, "C" or "B♭", written the same
//                  in every language

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Read the line, then sing it note by note: hold each note to light the next. Any octave counts.',
  // Under it, small: "6 notes · C major". {key} is `key` below.
  facts: plural({ other: '{n} notes · {key}' }),
  // Over the staff, small, at its left: the line to sing, or, after a run, the
  // one that comes next. {key} is `inKey` below: "The line · in C major". At
  // the right of the same row stands how many notes it has.
  theLine: 'The line · {key}',
  nextLine: 'Next line · {key}',
  notes: plural({ other: '{n} notes' }),
  // A row of three small buttons with its label: what is printed under each
  // note. The choices are "Letters" (staff-words.messages.ts), "Do re mi",
  // the syllables, and nothing. The drill's help tells the singer to choose
  // "under Names" (drill-help.messages.ts).
  names: 'Names',
  namesOff: 'Off',
  // Merc's line while he plays the key and never the line itself: do, held,
  // and then three notes of the key up and down. {notes} is their syllables:
  // "Listen: do, then do, mi, so, mi, do, in D major."
  example: 'Listen: do, then {notes}, {key}.',

  // ── The key: alone, and after "in" ──
  // `named` is a scale the singer built, {scale} the name they gave it, and
  // `unnamed` one without a name.
  key: select({
    major: '{root} major',
    'natural-minor': '{root} minor',
    'harmonic-minor': '{root} harmonic minor',
    'melodic-minor': '{root} melodic minor',
    'pentatonic-major': '{root} major pentatonic',
    'pentatonic-minor': '{root} minor pentatonic',
    blues: '{root} blues',
    chromatic: '{root} chromatic',
    dorian: '{root} dorian',
    phrygian: '{root} phrygian',
    lydian: '{root} lydian',
    mixolydian: '{root} mixolydian',
    locrian: '{root} locrian',
    named: '{root} {scale}',
    unnamed: '{root} own scale',
  }),
  inKey: select({
    major: 'in {root} major',
    'natural-minor': 'in {root} minor',
    'harmonic-minor': 'in {root} harmonic minor',
    'melodic-minor': 'in {root} melodic minor',
    'pentatonic-major': 'in {root} major pentatonic',
    'pentatonic-minor': 'in {root} minor pentatonic',
    blues: 'in {root} blues',
    chromatic: 'in {root} chromatic',
    dorian: 'in {root} dorian',
    phrygian: 'in {root} phrygian',
    lydian: 'in {root} lydian',
    mixolydian: 'in {root} mixolydian',
    locrian: 'in {root} locrian',
    named: 'in {root} {scale}',
    unnamed: 'in {root} own scale',
  }),

  // ── A run ──
  // Over the staff, small, at its right: the singer may sing in any octave.
  anyOctave: 'Any octave',
  // In Merc's bubble: which note is lit, and what to do with it, before the
  // singer has found it and while it is being held.
  read: 'Note {n} of {all}: read it, then sing.',
  held: 'Note {n} of {all}: hold it.',
  // Under the staff, beside a bar that fills while the note is held: with the
  // note's name, and, where the singer has the names off, without.
  hold: 'Hold {note} to continue',
  holdLit: 'Hold the lit note to continue',

  // ── After a run ──
  // One line under the score: how many notes were sung, how well those went
  // on average, and the best of them.
  summary: '{sung} of {all} notes sung · {average}% on those · Best: {best}%',

  // ── The staff, for a screen reader ──
  // Two sentences, one after the other: "Treble staff in C major, no key
  // signature. 3 notes: C, E, G." {key} is `inKey`, {signature} the key
  // signature in words (staff-words.messages.ts), and {notes} a list.
  staff: select({
    treble: 'Treble staff {key}, {signature}.',
    bass: 'Bass staff {key}, {signature}.',
  }),
  onStaff: plural({ other: '{n} notes: {notes}.' }),
} as const

export type SightSingingMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app:
 *
 *   namesOff   the last of three small buttons in a row at 390 px, beside
 *              `letters` of staff-words.messages.ts and "Do re mi": 75 px of
 *              Inter 600 at 13.76 px (7.1 px a letter)
 *   anyOctave  one line at the right of the key's name, which never wraps:
 *              133 px of JetBrains Mono 500 at 10.56 px (7.4). At a window of
 *              320 px the key then has 125 px and takes a second line
 */
const BUDGETS = {
  namesOff: 10,
  anyOctave: 18,
} as const

export const SIGHT_SINGING = /* @__PURE__ */ defineCopy(
  'i18n:sight-singing',
  EN,
  {},
  { budgets: BUDGETS },
)
