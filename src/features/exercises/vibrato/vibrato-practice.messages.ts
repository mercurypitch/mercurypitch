// ============================================================
// Vibrato Practice, the messages
// ============================================================
//
// TRANSLATOR NOTE. Vibrato is a drill of the website's Exercises page. The
// singer holds one note and lets it swing a little above and below itself, as
// a trained voice does. What a singing teacher calls that in your language is
// the word for it here.
//
//   rate    how often the note swings in a second, in hertz
//   depth   how far it swings, in cents, hundredths of a semitone
//   style   a kind of vibrato, by the two together
//   wave    a curve on the screen that swings as the voice should
//
// A note's name, "E3" or "F#3", is written the same in every language.
//
// The help behind the drill's "?" (`vibrato2` in drill-help.messages.ts) names
// the first style, "Slow & Wide", and the switch, by its first words "Show the
// wave". Use the same words there and here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The name over the drill. The list of exercises has it in one word,
  // "Vibrato" (`title` in src/stores/exercise-titles.messages.ts).
  title: 'Vibrato Practice',

  // ── Before a run ──
  // {note} is in bold.
  brief:
    'Sustain {note} and let it gently pulse above and below. Follow the wave to find the swing.',
  // The label of a row of three buttons, and during a run that of the last of
  // three readouts.
  style: 'Style',
  // The row's name to a screen reader.
  styles: 'Vibrato style',
  // The buttons, from the easiest to learn to the finest, and a line under
  // them about the one that is picked.
  styleName: select({
    slow: 'Slow & Wide',
    medium: 'Natural',
    fast: 'Fine & Fast',
  }),
  styleHint: select({
    slow: 'Deliberate, wide swing. Learn the motion first.',
    medium: 'A balanced, singable vibrato.',
    fast: 'Quick, subtle shimmer: the polished sound.',
  }),
  // A switch.
  wave: 'Show the wave to follow',

  // ── A run ──
  // Three readouts, each a small label over what was heard: the rate, "5.5
  // Hz", the depth, "43¢", and one of four kinds for the style.
  rate: 'Rate',
  depth: 'Depth',
  hertz: '{hz} Hz',
  heard: select({
    slowWide: 'Slow & Wide',
    natural: 'Natural',
    fastNarrow: 'Fast & Narrow',
    wide: 'Wide',
  }),

  // ── After a run ──
  // One line under the score. {cents} is a number with its sign, "43¢".
  summary: 'Rate: {hz} Hz · Depth: {cents}',
} as const

export type VibratoPracticeMessages = typeof EN

/**
 * The longest text of each tight slot, measured in the web app:
 *
 *   `title`       before a run, 142 px between the "?" and the level at 390 px
 *                 wide, of Inter 600 at 16 px (8.5 px a letter). A longer one
 *                 ends in dots, as this one does in a run, where the score
 *                 stands in the same line
 *   `styleName`   three buttons in a row, 71 px inside each at 390 px wide, of
 *                 Inter 600 at 13.12 px. "Slow & Wide" takes 79 px and stands
 *                 in the padding already, and by 3 px over the border in a
 *                 window of 1280 by 800. So none gets longer than it is
 *   `heard`       123 px at 320 px wide and 132 px on a desk, of Inter 700 at
 *                 12 px (6.3 px a letter). It changes while the singer holds
 *                 the note, and a second line would move what stands under it
 */
const BUDGETS = {
  title: 16,
  styleName: 11,
  heard: 19,
} as const

export const VIBRATO_PRACTICE = /* @__PURE__ */ defineCopy(
  'i18n:vibrato-practice',
  EN,
  {},
  { budgets: BUDGETS },
)
