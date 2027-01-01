// ============================================================
// What the parts of a daily routine are called, the messages
// ============================================================
//
// TRANSLATOR NOTE. A daily routine is a few drills to sing one after another,
// and it begins and ends with a guided warm-up. There are six of those, and
// this says which. The drills' own names are the Exercises page's
// (src/features/exercises/drill-name.ts).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Which warm-up it is, in a small frame beside "Warmup", and alone on the
  // strip: everything in turn, breath and hums, lips that flutter on the
  // breath, glides through the whole voice, scales, and the last one, which
  // rests the voice at the end.
  pattern: select({
    full: 'Full',
    gentle: 'Gentle',
    'lip-trill': 'Lip trills',
    sirens: 'Sirens',
    'ascending-scale': 'Scales',
    cooldown: 'Cool-down',
  }),
} as const

export type SegmentLabelsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps.
 *
 *   pattern   in its frame in the panel, which is 240 px wide on every
 *             screen, Inter 400 at 10 px (5.3 px a character). In the row of
 *             a warm-up in hand it shares 105 px with the word before it
 *             (`segment` in daily-routine.messages.ts) and the minutes after
 *             it: "Warmup", "Lip trills" and "1m" fill them
 */
const BUDGETS = {
  pattern: 10,
} as const

export const SEGMENT_LABELS = /* @__PURE__ */ defineCopy(
  'i18n:segment-labels',
  EN,
  {},
  { budgets: BUDGETS },
)
