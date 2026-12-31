// ============================================================
// What counts where, the messages: what a run is, and where it is counted
// ============================================================
//
// TRANSLATOR NOTE. This is a guide to read, in a sheet over the Progress
// page: the four kinds of run, each in a box of its own color, and then four
// short chapters, a heading and a paragraph each. It answers one question,
// where did my practice go, for somebody who sang a lot and reads a smaller
// number than they expected. Keep it as plain as that.
//
//   run        one go at singing that the app scored and kept
//   ranked     set against other singers' runs on a leaderboard. A run the
//              singer chose the melody of cannot be
//   Community  the part of the app where singers publish what they sang
//
// The four kinds' names, and the line that says what each one is, are in
// run-kinds.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The guide's title, and its sheet's name to a screen reader.
  title: 'What counts where',
  lede: 'Everything you sing that gets scored is a run. There are four kinds, they are counted together, and the color tells you which is which wherever you see it.',

  // A small label across from a kind's name.
  ranked: 'Ranked',
  notRanked: 'Not ranked',

  // ── The four chapters ──
  compared: 'Why some runs are not ranked',
  comparedText:
    'A leaderboard only means something when everybody sang the same thing. Practice is a melody you chose yourself and an exercise is one you repeated as often as you liked, so neither is comparable between people. They are scored for you, and they still count toward your streak, your badges and your totals.',
  // Signed out, the runs stay where they were done: in the app, or in one
  // browser, which keeps them for one address of the site.
  counted: 'Where your runs are counted',
  countedText:
    'Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, the app and each browser keep a count of their own. Signing in is what joins them up.',
  published: 'Publishing does not add a run',
  publishedText:
    'Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals.',
  // The score trend is a line drawn through the scores of the latest runs.
  trend: 'When the score trend stays empty',
  trendText:
    'The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number.',
} as const

export type WhatCountsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the phone's
 * sheet in a store-contents build: the slot's width over the wider of an
 * English and a Spanish sample's average advance in its font. What is not
 * listed wraps.
 *
 *   title         beside Close: 302 px of Inter 700 at 22 px (11.27)
 *   ranked, notRanked
 *                 across from a kind's name (`pill` in
 *                 run-kinds.messages.ts), Inter 400 at 13 px (6.39). The
 *                 row has 238 px for the two, and the two budgets are a
 *                 split of it: nine characters for the name, and what is
 *                 left for the label. A longer pair puts the label on a
 *                 line of its own, so a language with longer names splits
 *                 the row anew, both budgets together
 */
const BUDGETS = { title: 26, ranked: 25, notRanked: 25 } as const

export const WHAT_COUNTS = /* @__PURE__ */ defineCopy(
  'i18n:what-counts',
  EN,
  {
    es: () => import('./what-counts.messages.es'),
    de: () => import('./what-counts.messages.de'),
    fr: () => import('./what-counts.messages.fr'),
    it: () => import('./what-counts.messages.it'),
    hr: () => import('./what-counts.messages.hr'),
  },
  { budgets: BUDGETS },
)
