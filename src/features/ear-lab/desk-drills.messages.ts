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
  // The verdict, said over the stage. After a right answer, with nothing of
  // the next one: the boost shrinks after two in a row, and the line under
  // this says where it goes (`levelHolds`, `levelMoves` in
  // threshold-drill.messages.ts).
  colorRight: 'Right. The {band} band, up {level}.',
  // And after a miss:
  colorWrong: 'It was {band}, up {level}.',
  // Said right after `colorWrong` when the next one is made easier to hear. At
  // its widest the boost stays, and this is left out.
  colorWidens: 'The boost widens.',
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
    first: 'Right. The first had the weight, a {level} shelf under 120 Hz.',
    second: 'Right. The second had the weight, a {level} shelf under 120 Hz.',
  }),
  weightWrong: select({
    first: 'It was the first, a {level} shelf under 120 Hz.',
    second: 'It was the second, a {level} shelf under 120 Hz.',
  }),
  // Said right after `weightWrong`, but not where the shelf is at its thickest.
  weightWidens: 'The shelf thickens.',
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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   colorCaption, weightCaption
 *                 in the run's pill, before the level: 16 beside a level of 7,
 *                 "24.0 dB" (`runLevel` in threshold-drill.messages.ts)
 *   colorLift     over the band's strip, centered on it in Inter 600 at 15 px
 *                 (7.53 px a character). With the level and a band's word as
 *                 long as it may be (`bandWord` in src/lib/ear/desk.messages.ts)
 *                 there is no room for more than the English has around them
 *   weightPad     one line of a pad, two of them side by side: 136.1 px of
 *                 Inter 600 at 23 px (11.32)
 *   weightStrip   under its strip, 60 px from the middle of one to the other's,
 *                 in Inter 500 at 12 px (5.98). The English pair takes 58 of
 *                 the 60; a longer pair runs together
 *   weightTold    over the strip, centered on it: 298 px of Inter 600 at 15 px
 *                 between the screen's 16 px margins
 */
const BUDGETS = {
  colorCaption: 16,
  colorLift: 17,
  weightPad: 12,
  weightStrip: 10,
  weightCaption: 16,
  weightTold: 39,
} as const

export const AT_THE_DESK = /* @__PURE__ */ defineCopy(
  'i18n:ear-desk-drills',
  EN,
  {
    es: () => import('./desk-drills.messages.es'),
    de: () => import('./desk-drills.messages.de'),
    fr: () => import('./desk-drills.messages.fr'),
    it: () => import('./desk-drills.messages.it'),
    hr: () => import('./desk-drills.messages.hr'),
  },
  { budgets: BUDGETS },
)
