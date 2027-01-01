// ============================================================
// Arpeggio Jumper, the messages
// ============================================================
//
// TRANSLATOR NOTE. Arpeggio Jumper is a drill of the website's Exercises
// page. An arpeggio is a chord sung one note after the other: its root, the
// third, the fifth and the octave, which a singer has to leap between. The
// website plays the notes, and the singer sings them back. What such drills
// share is in drill-words.messages.ts, and the chords' names in the list come
// from the Ear Lab (src/lib/ear/banks.messages.ts).
//
//   note by note   each note is played and sung back before the next one
//   echo           all of it is played first and then sung from memory
//   guide tone     the notes as the website played them
//
// A note's name, "E3", is written the same in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // What one does, in each of the two ways.
  brief: select({
    steps:
      'Sing chord tones one at a time. Master the leaps between root, third, fifth, and octave.',
    echo: 'Hear the whole arpeggio, then sing it back from memory. It trains your inner ear, not just your pitch.',
  }),
  // Under it, small, what is picked: "4 notes · major · up · note by note".
  // {way} is `wayFact` in drill-words.messages.ts, and the other two are the
  // words below.
  facts: '4 notes · {chord} · {way} · {mode}',
  chordFact: select({
    major: 'major',
    minor: 'minor',
    diminished: 'diminished',
    augmented: 'augmented',
  }),
  modeFact: select({ steps: 'note by note', echo: 'echo the phrase' }),
  // Two small buttons, the two ways, with a tip for each where the pointer
  // rests on it. A screen reader says what the pair is for. The drill's help
  // names both ways by these words (drill-help.messages.ts).
  modes: 'Interaction mode',
  mode: select({ steps: 'Note by note', echo: 'Echo the phrase' }),
  modeTip: select({
    steps: 'One note plays, you sing it back, then the next',
    echo: 'The whole arpeggio plays first, then you repeat it from memory',
  }),
  // Merc's line while he plays an example. {arpeggio} is one of the four
  // below it.
  example: select({
    up: 'Listen: {arpeggio}, up from {note}.',
    down: 'Listen: {arpeggio}, down to {note}.',
  }),
  theArpeggio: select({
    major: 'the Major arpeggio',
    minor: 'the Minor arpeggio',
    diminished: 'the Diminished arpeggio',
    augmented: 'the Augmented arpeggio',
  }),

  // ── A run, from memory ──
  // In Merc's bubble: while all of it plays, and when it is the singer's turn.
  listenAll: 'Listen to the whole arpeggio...',
  singAll: 'Now sing it all back!',

  // ── After a run ──
  // One line under the score: the best of the notes, how many of them were
  // hit, and, where the singer left some out, how many.
  summary: 'Best note: {best}% · Landed: {landed} of {notes}',
  notSung: plural({ other: 'Not sung: {n}' }),
  // A line under that, for a singer whose voice sits an octave from the notes
  // as they were played.
  octave: select({
    above: 'Scored an octave above the guide tone.',
    below: 'Scored an octave below the guide tone.',
  }),
  // In the place of a score.
  notHeard:
    "We didn't hear any singing, so this run was not scored. Check the microphone, then try again.",
} as const

export type ArpeggioJumperMessages = typeof EN

/**
 * The longest text a tight slot holds, measured in the web app. A button of
 * `mode` never wraps. On many wide screens the two stand one over the other
 * in a column of 110 px, with 92 px inside for Inter 600 at 13.12 px (7 px a
 * letter): 13 letters. Today's English has 15 there and passes the edge by a
 * pixel, so no language may be longer. On a phone each has 115 px and more.
 */
const BUDGETS = {
  mode: 15,
} as const

export const ARPEGGIO_JUMPER = /* @__PURE__ */ defineCopy(
  'i18n:arpeggio-jumper',
  EN,
  {},
  { budgets: BUDGETS },
)
