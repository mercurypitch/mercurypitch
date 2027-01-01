// ============================================================
// A singer's card on the website, the messages: a voice, so far
// ============================================================
//
// TRANSLATOR NOTE. The Community page of the website, under Profile: who a
// singer is and how their singing has been going. Their voice twin and their
// badges stand at the top, then their numbers in a row, one large line that
// goes up and down with their scores, and what they put on the page for
// others to see.
//
//   a voice twin   a famous singer whose type of voice is theirs. A playful
//                  match, and never "you sound like"
//   a badge        a medal for something the singer did. It has a name of its
//                  own (src/lib/badges.messages.ts) and a tier
//   a run          one finished exercise, song, challenge or Legend
//   a session      one time the singer practiced a melody
//   pitch accuracy how close to the notes they sang
//
// `{singer}` is the famous singer's name, and stays as it is. The button to
// the constellation is `explore` (voice-section.messages.ts), as in Settings.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Who the singer is ──
  // The portrait, to a screen reader, and the line beside it.
  twinPicture: '{singer} (your voice twin)',
  twin: 'Voice twin: {singer}',

  // The heading over the medals.
  badges: 'Badges',
  // A badge's tier, after its name and a dot, in the tip over the medal:
  // "Streak Master · gold". The Progress page has the same four (`tier`,
  // src/features/progress/progress-record.messages.ts).
  tier: select({
    bronze: 'bronze',
    silver: 'silver',
    gold: 'gold',
    platinum: 'platinum',
  }),

  // ── Before the first run ──
  nothing:
    'Nothing to show yet. Finish a practice session and your range, your best runs and how they move over time all start filling in here.',

  // ── The numbers in a row ──
  // Each number stands large, with its words small under it. Write the words
  // without the number.
  runs: plural({ one: 'run', other: 'runs' }),
  // Under two percentages: the best score of all, and the average of the last
  // ones.
  best: 'best',
  average: 'recent average',
  // Days in a row with practice.
  streak: plural({ one: 'day streak', other: 'days running' }),

  // ── The line of their scores ──
  // Its heading, and on the same line how far the scores have moved, `{n}`
  // with a sign: "+12 points". English says "points" for one of them too.
  going: 'How it has been going',
  points: plural({ other: '{n} points' }),
  // The line to a screen reader. Two sessions at least.
  chart: plural({ other: 'Scores across your last {n} sessions' }),
  // Under it: what the two lines are, the bright one and the pale one behind
  // it, and since when. `{month}` is a month and its year, "August 2026".
  legend: 'Score, with pitch accuracy behind it. Since {month}.',

  // ── What the singer put up for others to see ──
  // The heading, then a row for each with its number before the word. Write
  // the words without the number.
  published: 'Published',
  melodies: plural({ one: 'melody', other: 'melodies' }),
  results: plural({ one: 'result', other: 'results' }),
} as const

export type ProfileViewMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 px:
 * the heading and how far the scores have moved share one line of 342 px, in
 * Inter 600 at 15 px and at 13 px (7.17 and 6.35 px a character). The numbers
 * in a row go on to a next line.
 */
const BUDGETS = {
  going: 30,
  points: 14,
} as const

export const PROFILE_VIEW = /* @__PURE__ */ defineCopy(
  'i18n:profile-view',
  EN,
  {},
  { budgets: BUDGETS },
)
