// ============================================================
// The mixing desk's names, the messages: its bands, its faults and its
// drills
// ============================================================
//
// TRANSLATOR NOTE. The desk is the Ear Lab's mixing desk, the table of
// sliders a sound engineer works at. It plays a mix, a song of the singer's
// own or a loop of the app's, with one thing done to it, and asks what was
// done: Color makes one band of its frequencies louder, Weight makes one of
// two renders heavier in the low end, and Critique spoils the mix in one of
// six ways an engineer has a name for. Use the words a mixing engineer uses
// in your language.
//
// The page's own words are in src/features/ear-lab/desk-view.messages.ts and
// the drills' in desk-drills.messages.ts beside it.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The six bands ──
  // What an engineer calls each band, from the lowest: 125 Hz, 250 Hz,
  // 500 Hz, 1 kHz, 2 kHz and 4 kHz. Small, under the frequency on Color's
  // pads, and after it where the answer is told: "+6.0 dB · low-mid",
  // "250 Hz (low-mid)". Small letters.
  bandWord: select({
    b125: 'low',
    b250: 'low-mid',
    b500: 'mid',
    b1k: 'upper-mid',
    b2k: 'presence',
    b4k: 'air',
  }),

  // ── The six faults ──
  // The one word for each, on Critique's pads and under the desk's strips:
  //   mud        too much around 250 Hz: everything thick and unclear
  //   box        a hump around 500 Hz: the mix sounds inside a box
  //   harsh      too much around 3 kHz: it hurts the ear
  //   sibilance  too much from 8 kHz up: every "s" hisses
  //   pumping    a compressor pulls the whole mix down at each beat and lets
  //              it up again
  //   narrow     the left and the right have nearly the same in them
  fault: select({
    mud: 'Mud',
    box: 'Box',
    harsh: 'Harsh',
    sibilance: 'Sibilance',
    pumping: 'Pumping',
    narrow: 'Narrow',
  }),
  // The same inside a sentence, the second of the two in Merc's line over the
  // plate: "Mud slipped to Box twice." (merc/merc-lines.messages.ts). English
  // keeps the pad's word. A language may want an article or small letters
  // here.
  faultInLine: select({
    mud: 'Mud',
    box: 'Box',
    harsh: 'Harsh',
    sibilance: 'Sibilance',
    pumping: 'Pumping',
    narrow: 'Narrow',
  }),

  // Each with what it is, once the answer is told. Standing alone: over the
  // fault's strip on the desk, after "Yes." and on a round's mark.
  faultTold: select({
    mud: 'Mud: a build-up around 250 Hz',
    box: 'Box: a hump around 500 Hz',
    harsh: 'Harsh: a peak around 3 kHz',
    sibilance: 'Sibilance: a shelf of air from 8 kHz',
    pumping: 'Pumping: a compressor breathing on the beat',
    narrow: 'Narrow: the stereo folded to the middle',
  }),
  // And inside a sentence, after "That was" and "answered"
  // (src/features/ear-lab/identification-drill.messages.ts): "That was Mud: a
  // build-up around 250 Hz. Listen again."
  faultToldInLine: select({
    mud: 'Mud: a build-up around 250 Hz',
    box: 'Box: a hump around 500 Hz',
    harsh: 'Harsh: a peak around 3 kHz',
    sibilance: 'Sibilance: a shelf of air from 8 kHz',
    pumping: 'Pumping: a compressor breathing on the beat',
    narrow: 'Narrow: the stereo folded to the middle',
  }),

  // ── The drills ──
  // The second and the third; Color, the first, is in drills.messages.ts with
  // the bench's. A drill's coined name. The glossary says whether a language
  // translates it or keeps it.
  weight: 'Weight',
  critique: 'Critique',

  // ── Weight's reading, its unit in full ──
  // On the plate that ends a run: under the number, "dB shelf · lower is
  // finer", and after it in Merc's line, "3.5 dB shelf. A first reading." A
  // shelf is what an engineer calls lifting everything under one frequency by
  // the same amount.
  unitShelf: 'dB shelf',
} as const

export type EarDeskMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   bandWord      over the band's strip, after how far it was up ("+24.0 dB ·
 *                 upper-mid", `colorLift` in desk-drills.messages.ts):
 *                 centered there in Inter 600 at 15 px (7.53 px a character).
 *                 The first strip and the last have 160 px between the
 *                 screen's 16 px margins, a word of 10; one of 12 reaches 7 px
 *                 into the margin and is drawn whole. The four between have
 *                 room for 12 and more: French's "hauts-médiums", of 13, makes
 *                 the line 191.9 px of the 298 over its strip, and Croatian's
 *                 "visoke sredine", of 14, 183.0. Color's pads have 16 for it
 *   fault         one of Critique's six pads, 104 px of Inter 600 at 20 px
 *                 (9.85), where a wider word breaks in two; and under its
 *                 strip, 60 px from the middle of one to the next, Inter 500
 *                 at 12 px (5.98), where two wide words side by side run
 *                 together. 10 in both
 *   weight, critique
 *                 as long as a drill's name may be (drills.messages.ts): the
 *                 lines they stand in count on that. French's "Écoute
 *                 critique", of 15, is 109.3 px where those have 111.8
 *   faultTold     over its strip, moved in as far as the screen asks: 358 px
 *                 of Inter 600 at 15 px (7.77) between the screen's 16 px
 *                 margins
 */
const BUDGETS = {
  bandWord: 14,
  fault: 10,
  faultTold: 46,
  weight: 14,
  critique: 15,
} as const

export const EAR_DESK = /* @__PURE__ */ defineCopy(
  'i18n:ear-desk',
  EN,
  {
    es: () => import('./desk.messages.es'),
    de: () => import('./desk.messages.de'),
    fr: () => import('./desk.messages.fr'),
    it: () => import('./desk.messages.it'),
    hr: () => import('./desk.messages.hr'),
  },
  { budgets: BUDGETS },
)
