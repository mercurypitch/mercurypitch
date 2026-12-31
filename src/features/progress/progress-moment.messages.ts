// ============================================================
// The moment, the messages: what a share card claims of it
// ============================================================
//
// TRANSLATOR NOTE. The Progress page picks one moment out of a singer's
// practice: a mark they earned, a best, a voice that moved, days in a row, a
// challenge, a return. Shared as a picture, a moment says two things. First
// its claim, in large type and up to three lines, with no full stop. Under
// it, smaller, what stands behind the claim: a sentence with its full stop,
// or a few words without one. The app is the one speaking, to the singer,
// and other people read it too: short, exact and warm, with no exclamation.
//
// `{name}` is what a run or a mark is called: an exercise, a song, a
// challenge, a badge. `{singer}` is a famous singer. `{percent}` is a score
// with its sign, "82%". All of them stay as given. A mark comes by its name
// in your language (src/lib/badges.messages.ts, achievements.messages.ts).
//
//   voiceprint, mark, Legend Attempt
//               as in progress-record.messages.ts, which has the same
//               moments as the page itself tells them

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // A badge or an achievement just earned. The mark's own description stands
  // under it.
  unlocked: '{name} unlocked',

  // A score above every earlier one of the same exercise or song.
  best: 'A new best on {name}',
  // Three points or more, and `{n}` may have a tenth, "3.5".
  bestBy: plural({ other: 'Up {n} points from your previous best.' }),

  // The latest voiceprint is not what the first one was.
  voiceMoved: 'Your voiceprint moved',
  // Under it what changed, one to three of these with ", " between: "+3
  // semitones of range, -2 steadiness". Each number has its sign; the last
  // two are points out of 100. "Range" is from the lowest note to the
  // highest.
  rangeBy: plural({
    one: '{n} semitone of range',
    other: '{n} semitones of range',
  }),
  accuracyBy: plural({ other: '{n} accuracy' }),
  steadinessBy: plural({ other: '{n} steadiness' }),

  // Practice on `{n}` days in a row, two or more.
  streak: plural({ other: '{n}-day practice streak' }),
  streakLine: 'Your current practice rhythm is still active.',

  // The latest challenge, by its score: "82% on Octave Leap". Without a
  // score the claim is its name alone.
  scored: '{percent} on {name}',
  challengeLine: select({
    weekly: 'Your latest Legend Attempt.',
    challenge: 'Your latest challenge attempt.',
  }),

  // The first run after `{n}` days without one, seven or more.
  cameBack: 'You came back',
  cameBackLine: plural({ other: 'This practice followed a {n}-day gap.' }),

  // The latest run, where nothing else stands out. The name of what was sung
  // stands under it.
  latest: 'Latest recorded practice',
  latestScored: 'Latest practice: {percent}',

  // The first voiceprint, before any run. The second where a famous singer's
  // range is close to it.
  voiceSaved: 'Your voiceprint is saved',
  voiceTwin: 'You share a range with {singer}',
  // Under it, the lowest and the highest note: "Range C3-A4".
  voiceRange: 'Range {low}-{high}',

  // ── A place in the league ──
  // No screen draws these today: the page can show such a moment, and
  // nothing makes one yet. It would stand on the page's own card, under a
  // chip that says "League", with a title, why it was picked and three
  // figures over their words. `{league}` is the name of a rung, such as
  // Sparkwing, and stays as given.
  league: 'League',
  leagueTitle: 'You are in {league} this week.',
  leagueUnnamed: 'Your current league week is recorded.',
  leagueReason: 'Your current league position is the clearest recent result.',
  leagueRank: 'Current rank',
  leaguePoints: 'League points',
} as const

export type ProgressMomentMessages = typeof EN

/**
 * The card is 1080 px wide on every phone, and wraps its lines itself: what
 * is past the last one is cut, with "…". So its room was measured by drawing.
 * The app's own renderer drew 1000 runs of the app's Spanish words in each
 * of the three shapes, in the fonts the app loads, and a length holds when
 * every one of them stood whole.
 *
 *   a claim    54 characters: three lines of Outfit 650 at 76 px, 916 px
 *              wide on the feed's card. The other two shapes hold more
 *   its line   115 characters: two lines of Inter 500 at 28 px, 904 px wide
 *              on the story's. A voice that moved may say three things
 *              there, so each has a third of it
 *
 * Each budget counts a placeholder as written and leaves room for what the
 * app itself may put there: 18 characters for a mark ("Ten Thousand
 * Notes"), 30 for a run ("Challenge: Perfect Pitch Pilot"), 21 for a singer
 * ("Nusrat Fateh Ali Khan"), five for a score or a change ("82.5%"). A song
 * may be called anything, and a drill sung in several forms names the one
 * it was ("Exercise: Chord Stacker · Triads, with inversions"): a claim that
 * ends in a longer name is cut where its room ends.
 * The league's words have no slot yet, and so no budget.
 */
const BUDGETS = {
  unlocked: 42,
  best: 30,
  bestBy: 114,
  voiceMoved: 54,
  rangeBy: 35,
  accuracyBy: 35,
  steadinessBy: 35,
  streak: 54,
  streakLine: 115,
  scored: 34,
  challengeLine: 115,
  cameBack: 54,
  cameBackLine: 115,
  latest: 54,
  latestScored: 58,
  voiceSaved: 54,
  voiceTwin: 41,
  voiceRange: 115,
} as const

export const PROGRESS_MOMENT = /* @__PURE__ */ defineCopy(
  'i18n:progress-moment',
  EN,
  {
    es: () => import('./progress-moment.messages.es'),
    de: () => import('./progress-moment.messages.de'),
    fr: () => import('./progress-moment.messages.fr'),
    it: () => import('./progress-moment.messages.it'),
    hr: () => import('./progress-moment.messages.hr'),
  },
  { budgets: BUDGETS },
)
