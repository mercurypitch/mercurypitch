// ============================================================
// Color, Weight and Critique: the mixing desk's three drills, asked about a
// mix
// ============================================================
//
// TRANSLATOR NOTE. The desk plays a few seconds of a mix, a song of the
// singer's own or a loop of the app's, with one thing done to it, and asks
// what was done.
//
//   Color     one of six bands of the mix was made louder, or boosted: which?
//             Each band is an octave wide, and they run from 125 Hz to 4 kHz.
//   Weight    the same few seconds play twice (two renders), and one of them
//             has more of everything under 120 Hz, the low end: which? The two
//             are equally loud, so only the weight tells them apart.
//   Critique  one of six faults is in the mix: which?
//
// In Color and Weight what was done grows smaller while the answers come
// right and larger after a miss, and where it settles is the reading, in
// decibels. A shelf is what an engineer calls lifting everything under one
// frequency by the same amount: drawn, the filter looks like a shelf.
//
// The last sentences of each description say where a run counts. The desk
// keeps its readings to itself, "on its own plate". "The Column" is the column
// of mercury of the Mercury Index, the Ear Lab's one number over the other
// stations; what the desk asks never moves it.
//
// The bands' words, the faults' names and the drills' own are in
// src/lib/ear/desk.messages.ts. `{band}` is a band by its frequency, "250 Hz",
// and `{word}` the engineer's word for it, "low-mid". `{level}` is an amount
// in decibels, "6.0 dB".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On each drill's "?" sheet ──
  // What it trains: the faculty, by its own name (Color), and what with.
  measures: '{faculty} · the desk',

  // ── Color: which band was boosted? ──
  colorDescription:
    'A slice of the mix plays with one octave band boosted (125 Hz to 4 kHz, six bands). Name the band. The boost shrinks while you are right and widens when you slip; the reading is the smallest boost you still place. Practice only: the desk reads on its own plate and the Column never moves for it.',
  // What it asks, said by Merc beside the pad that begins it.
  colorPrompt: 'One band is boosted. Which?',
  // The answer is due, said over the stage.
  colorQuestion: 'Which band was boosted?',
  // The six pads' name to a screen reader.
  colorPadsName: 'Which band?',
  // What its staircase moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Boost 12.0 dB".
  colorCaption: 'Boost',
  // The verdict, said over the stage. After a right answer:
  colorRight: 'Right. The {band} band, up {level}. The boost shrinks.',
  // And after a miss, when the next one is made easier to hear:
  colorWrong: 'It was {band}, up {level}. The boost widens.',
  // On the desk at the verdict: the band, to a screen reader, and written over
  // its strip how far it was up.
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'The same slice of the mix twice; one carries a low shelf under 120 Hz, the two matched for loudness. Say which is heavier. The shelf thins while you are right and thickens when you slip; the reading is the thinnest shelf you still hear. Practice only: the desk reads on its own plate and the Column never moves for it.',
  weightPrompt: 'Two renders. Which has the weight?',
  weightQuestion: 'Which carried the heavier low end?',
  weightPadsName: 'Which was heavier?',
  // The two pads: the first render and the second.
  weightPad: select({ first: 'The first', second: 'The second' }),
  // The same two under the desk's two strips, small, one beside the other. A
  // language whose words for the pads are longer needs shorter ones here.
  weightStrip: select({ first: 'The first', second: 'The second' }),
  weightCaption: 'Shelf',
  weightRight: select({
    first:
      'Right. The first had the weight, a {level} shelf under 120 Hz. The shelf thins.',
    second:
      'Right. The second had the weight, a {level} shelf under 120 Hz. The shelf thins.',
  }),
  weightWrong: select({
    first:
      'It was the first, a {level} shelf under 120 Hz. The shelf thickens.',
    second:
      'It was the second, a {level} shelf under 120 Hz. The shelf thickens.',
  }),
  // At the verdict, over the strip of the heavier one, and to a screen reader:
  // this one had the shelf.
  weightTold: select({
    first: 'The first (the shelf)',
    second: 'The second (the shelf)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    "A slice of the mix with one thing wrong: mud around 250 Hz, box around 500, harshness at 3 kHz, sibilance from 8 kHz, a compressor pumping, or the stereo folded narrow. Name the fault. A miss plays it again. Rated on the desk's own track; the Column never moves for it.",
  critiquePrompt: 'One thing is wrong with this mix. What?',
  // Said over the stage; also the six pads' name to a screen reader.
  critiqueQuestion: 'Name the fault.',
} as const

export type DeskDrillsMessages = typeof EN

export const AT_THE_DESK = /* @__PURE__ */ defineCopy(
  'i18n:ear-desk-drills',
  EN,
)
