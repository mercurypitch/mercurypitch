// ============================================================
// A song as a file to keep, the messages
// ============================================================
//
// TRANSLATOR NOTE. The karaoke studio can put a song into one file, a ZIP
// archive, and read it back later or on another computer. A song there is a
// session: its recording split into stems (the voice, the music, and each
// instrument where it was split further), its lyrics, and what was sung. This
// window asks which stems go in. The studio's library opens it too, for many
// songs at once, and brings a title and a text of its own.
//
// Mercury Pitch is a name. {n} is a count, and {percent} a figure with its
// sign ("42%").

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  // Small, over the title, then the title and a text. Handles are addresses
  // that our servers forget after a while.
  kicker: 'Session archive',
  title: 'Choose stems to include',
  text: 'The archive keeps the original upload when stored, plus lyrics, timing, pitch analysis and session details. Account credentials and temporary server handles are never included.',
  // The name a screen reader says for the cross in the corner.
  close: 'Close export options',

  // ── Which stems ──
  // Three cards to choose from, and the name of the three together for a
  // screen reader. Each card is a name in bold and a line under it.
  choices: 'Stem selection preset',
  twoStems: 'Vocal + instrumental',
  twoStemsText: 'The classic two-stem session',
  allStems: 'All available stems',
  allStemsText: plural({ other: '{n} audio stems' }),
  custom: 'Custom',
  customText: 'Choose individual stems',
  // Under the third, a box to tick for each stem, and the heading over them.
  // "Other" is what is left once the rest is taken out.
  stems: 'Audio stems',
  stem: select({
    vocal: 'Vocal',
    instrumental: 'Instrumental',
    drums: 'Drums',
    bass: 'Bass',
    guitar: 'Guitar',
    piano: 'Piano',
    other: 'Other',
  }),
  // In red, with neither of the first two ticked. Name them as they stand
  // above.
  needsVoiceOrMusic:
    'Keep Vocal or Instrumental so Mercury Pitch can reopen this session.',

  // ── The foot ──
  // How many stems are ticked, and the button at the right end of the row.
  selected: plural({ one: '{n} stem selected', other: '{n} stems selected' }),
  export: 'Export session',
  // The button while the file is made, and the name of the bar over it for a
  // screen reader.
  packing: 'Packing {percent}',
  packingBar: 'Packing session archive',
} as const

export type SessionExportMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, drawn in place in a
 * browser, as over the budgets in settings-sync.messages.ts.
 *
 *   kicker        a line with the cross beside it: 287 px of Inter 800 at
 *                 9.92 px in capitals, 1.29 px apart (7.4 px a character)
 *   title         the same, of Inter 700 at 19.2 px (9.9)
 *   twoStems, allStems, custom
 *                 a card's name on one line. On a computer the three cards
 *                 stand side by side, 130 px each, of Inter 700 at 11.68 px
 *                 (5.9). On a phone each has a row of its own
 *   stem          beside its box, two in a row: 121 px of Inter 400 at 11.2
 *                 px (5.6). On a phone 320 px wide, 14 stand on one line
 *   export, packing
 *                 a button that shares its row with "Cancel": 115 px of Inter
 *                 750 at 11.52 px (6). A percentage is four characters
 *                 shorter than its placeholder
 *
 * All the other lines wrap, or have a line of their own.
 */
const BUDGETS = {
  kicker: 38,
  title: 28,
  twoStems: 21,
  allStems: 21,
  custom: 21,
  stem: 20,
  export: 19,
  packing: 23,
} as const

export const SESSION_EXPORT = /* @__PURE__ */ defineCopy(
  'i18n:session-export',
  EN,
  {},
  { budgets: BUDGETS },
)
