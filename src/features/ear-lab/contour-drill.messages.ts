// ============================================================
// Contour's words: two quick tones, and which way did the second one go?
// ============================================================
//
// TRANSLATOR NOTE. Contour is a drill of the Ear Lab about direction. Two
// short tones sound, one after the other, and the singer says whether the
// second one went up, went down or was the same. The gap between the two
// shrinks as the answers come right, to a quarter tone and less. The words on
// its three pads, "Up", "Down" and "Same", are in
// contour-directions.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Shape), and what of it.
  measures: '{faculty} · direction',
  // The top tier is the hardest group of questions, and its "moves" are the
  // gaps between the two tones. Raw discrimination is telling two tones apart
  // at all, as the drill Hairline asks.
  description:
    'Two quick tones: up, down or the same? Easy until the gaps shrink: the top tier plays quarter-tone and finer moves, where contour hearing meets raw discrimination.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'Two quick tones. Which way did the second one go?',

  // ── The answer is due ──
  // Said over the stage; also the pads' name to a screen reader.
  question: 'Which way did it move?',

  // ── The answer, in the verdict and after it ──
  // Standing alone: after "Yes." and on a round's mark
  // (identification-drill.messages.ts), and over the line that the pen draws
  // for the second tone, before the gap: "Up · 100¢"
  // (merc/lit/lit-trace.messages.ts).
  alone: select({ up: 'Up', down: 'Down', same: 'The same' }),
  // Inside a sentence: after "That was" and "answered", in Merc's line over
  // the plate, "Up slipped to the same twice." (merc/merc-lines.messages.ts),
  // and in the Ear Report's, "Same slips to up the most."
  // (merc/report.messages.ts).
  inLine: select({ up: 'up', down: 'down', same: 'the same' }),

  // ── After a miss ──
  // The button that plays the two pairs side by side says them in its name to
  // a screen reader, "Compare: the rise, then your fall"
  // (merc/merc-lines.messages.ts): the right one here, with its article, and
  // under it the one the singer named, after "your". A pair is called by the
  // way it goes: a rise, a fall, a note played twice.
  compareAnswer: select({
    up: 'the rise',
    down: 'the fall',
    same: 'the repeated note',
  }),
  comparePick: select({ up: 'rise', down: 'fall', same: 'repeated note' }),
} as const

export type ContourDrillMessages = typeof EN

export const CONTOUR_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-contour-drill',
  EN,
)
