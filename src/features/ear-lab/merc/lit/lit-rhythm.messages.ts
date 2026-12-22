// ============================================================
// The rhythm lane's words: Pulse's and The Chart's instrument in Merc's room
// ============================================================
//
// TRANSLATOR NOTE. Pulse and The Chart ask the singer to tap a bar of rhythm
// (src/features/ear-lab/rhythm-drills.messages.ts says how). In Merc's room
// their instrument is a lane of glass over the pad. A lamp for each beat
// stands along its top, and under the lamps are two rows: the rhythm to tap,
// which The Chart writes in notes from the start and Pulse only at the
// verdict, and the singer's taps. The words drawn on the lane come first; the
// rest is its name, which a screen reader says as the bar goes.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On the lane ──
  // Over the first row: whose rhythm it holds, the call Pulse sounded or The
  // Chart's written bar.
  row: select({ call: 'Call', chart: 'Chart' }),
  // Over the second: the singer's own taps.
  rowYours: 'Yours',
  // At the lane's top right, what is going on: the clicks count the bar in,
  // the call sounds, and then the bar is the singer's.
  now: select({
    count: 'Count-in',
    call: 'The call',
    response: 'Yours',
  }),
  // The same place at the verdict: what the two rows show.
  told: select({
    call: 'The call, written over yours',
    chart: 'Your bar against the chart',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'A bar of rhythm, nothing played yet',
  // Beat by beat, from 1:
  beat: select({
    count: 'A bar of rhythm, count-in, beat {beat}',
    call: 'A bar of rhythm, the call, beat {beat}',
    response: 'A bar of rhythm, yours, beat {beat}',
  }),
  // The bar is the singer's, and their first tap has not come:
  waiting: 'A bar of rhythm, yours: tap to start it',
  // At the verdict, a tap for every onset. The English of `chart` has its
  // article twice, as it always had: write it once.
  allMet: select({
    call: 'A bar of rhythm: every onset of the call met',
    chart: 'A bar of rhythm: every onset of the the chart met',
  }),
  // At any other verdict: how many onsets were missed and how many taps were
  // extra, each with its noun, from rhythm-drills.messages.ts. Either can be
  // 0: "A bar of rhythm: 2 onsets missed, 0 extra taps".
  notAllMet: 'A bar of rhythm: {missed}, {extra}',
} as const

export type LitRhythmMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where the drawing stands
 * at its own size, measured in a store-contents build: the slot's width over
 * the wider of an English and a Spanish sample's average character, in the
 * slot's font. Nothing in a drawing wraps or moves aside.
 *
 *   row, rowYours at the lane's left: 57 px of Inter 500 at 11 px (5.48 px a
 *                 character), as far as the 3 over a triplet on the first
 *                 beat. The first 36 px, 6 characters, are free. A longer word
 *                 is drawn over the bar's first line, which is faint
 *   now           at the top right, after the fourth lamp: 67 px of Inter 500
 *                 at 12 px (5.98). A rhythm of two bars has eight lamps, and
 *                 whatever is longer than the English "Yours", 33 px, is
 *                 drawn over the last of them there
 *   told          on the same row, drawn over the lamps as the English is:
 *                 328 px
 */
const BUDGETS = {
  row: 10,
  rowYours: 10,
  now: 11,
  told: 54,
} as const

export const LIT_RHYTHM = /* @__PURE__ */ defineCopy(
  'i18n:ear-lit-rhythm',
  EN,
  { es: () => import('./lit-rhythm.messages.es') },
  { budgets: BUDGETS },
)
