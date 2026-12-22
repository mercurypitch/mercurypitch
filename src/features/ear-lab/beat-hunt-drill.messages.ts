// ============================================================
// Beat Hunt's words: two pairs of tones, and which pair was beating?
// ============================================================
//
// TRANSLATOR NOTE. Beat Hunt is a drill of the Ear Lab. Two tones that are
// almost in tune, sounding together, swell and fade as their waves fall in
// and out of step: they beat, and this is the beat the drill is named after,
// not the beat of a rhythm. Two pairs of tones sound, one in tune and one a
// little out, and the singer says which pair was beating, the first or the
// second. How far out it is, the detune, shrinks as the answers come right,
// and where it settles is the reading, in cents, hundredths of a semitone.
//
// `{detune}` is how far out of tune the pair was, with its sign, written by
// code: "12.5¢". `{rate}` is how fast it was beating, whole, from
// beat-rate.messages.ts: "5.6 beats a second", "a beat every 1.4 s".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Resolution), and what the
  // ear listens for.
  measures: '{faculty} · beats',
  description:
    'Two pairs of tones. One pair is in tune with itself; in the other, one tone is pulled a few cents off, and the pair beats: a slow swell and fade where the two waves fall in and out of step. Find the beating pair. The detune shrinks toward the finest beat your ear still catches; that number, in cents, is your reading.',

  // ── Before the first question ──
  // What it asks, said by Merc.
  prompt: 'Two pairs of tones. Which pair was beating?',

  // ── The answer is due ──
  // Said over the stage.
  question: 'Which pair was beating: the first, or the second?',
  // The two pads' name to a screen reader, and the pads: the first pair and
  // the second.
  padsName: 'Which pair was beating?',
  pad: select({ first: 'The first', second: 'The second' }),

  // ── The staircase's level ──
  // What moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Detune 12.5¢".
  caption: 'Detune',

  // ── The verdict, said over the stage ──
  // Which pair it was, after a right answer:
  right: select({
    first: 'Right. The first pair was beating, {rate} at {detune}.',
    second: 'Right. The second pair was beating, {rate} at {detune}.',
  }),
  // And after a miss, when the next one is made easier to hear:
  wrong: select({
    first: 'The first pair was beating, {rate} at {detune}. The detune widens.',
    second:
      'The second pair was beating, {rate} at {detune}. The detune widens.',
  }),
} as const

export type BeatHuntDrillMessages = typeof EN

export const BEAT_HUNT_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-beat-hunt-drill',
  EN,
)
