// ============================================================
// Scale Runner, the messages
// ============================================================
//
// TRANSLATOR NOTE. Scale Runner is a drill of the website's Exercises page.
// The website plays a scale one note at a time, and the singer sings each
// note back before the next one comes. What such drills share is in
// drill-words.messages.ts.
//
// The list of scales has seven names. Four are the guitar's (`scaleName` in
// src/components/guitar/guitar-modes.messages.ts): Major, Harmonic Minor,
// Melodic Minor and Chromatic. The other three are below, because the guitar
// calls them "Natural Minor", "Pentatonic Major" and "Pentatonic Minor".

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Sing each note of the scale in tune. Build your scale fluency note by note.',
  // Under it, small, what is picked: "8 notes · Harmonic Minor · up". {way}
  // is `wayFact` in drill-words.messages.ts.
  facts: plural({ other: '{n} notes · {scale} · {way}' }),
  // The natural minor scale, and the two scales of five notes: the one that
  // belongs to a major key, called "Pentatonic" alone, and the one that
  // belongs to a minor key. They stand in a list. Where it is closed, many
  // wide screens show about 12 letters of a name and cut the rest, in English
  // too; open, it shows every name whole.
  scaleName: select({
    minor: 'Minor',
    pentatonic: 'Pentatonic',
    'pentatonic-minor': 'Minor Pentatonic',
  }),
  // Merc's line while he plays the run as an example. {scale} is one of the
  // seven below it.
  example: select({
    up: 'Listen: {scale}, up from {note}.',
    down: 'Listen: {scale}, down to {note}.',
  }),
  theScale: select({
    major: 'the Major scale',
    minor: 'the Minor scale',
    'harmonic-minor': 'the Harmonic Minor scale',
    'melodic-minor': 'the Melodic Minor scale',
    pentatonic: 'the Pentatonic scale',
    'pentatonic-minor': 'the Minor Pentatonic scale',
    chromatic: 'the Chromatic scale',
  }),
} as const

export type ScaleRunnerMessages = typeof EN

export const SCALE_RUNNER = /* @__PURE__ */ defineCopy('i18n:scale-runner', EN)
