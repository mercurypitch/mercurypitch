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

export const EAR_DESK = /* @__PURE__ */ defineCopy('i18n:ear-desk', EN)
