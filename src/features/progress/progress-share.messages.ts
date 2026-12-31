// ============================================================
// Sharing a moment, the messages: the sheet, and the card's figures
// ============================================================
//
// TRANSLATOR NOTE. A singer can share one moment of their practice as a
// picture, the share card. A sheet shows the picture first, with the shapes
// it can have, everything the card says and a switch that adds the singer's
// name to it; then a button hands it to the device. The sheet is careful on
// purpose: it shows what would leave the device before it does, and the card
// holds only what was measured. Keep that plain, exact tone.
//
//   card        the picture with the moment on it. The words that are the
//               same on every card are in share-card.messages.ts
//   evidence    what the card says of the moment: a claim, up to three
//               figures and a date, read from the singer's own record. They
//               can be looked over here and not changed
//   Pressing    the card again, made as a record is: its picture has the
//               grooves of one pressed in vinyl. A play on words in English
//   handle      the name a singer goes by online, "@aria"
//   scored, comparable, voiceprint, Legend Attempt
//               as in progress-record.messages.ts
//
// "Mercury Pitch" is the app's name and stays as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The sheet, from the top ──
  // In small capitals, over the title.
  studio: 'Progress share studio',
  title: 'Give one moment a lasting shape.',
  // The X in the corner, for a screen reader.
  close: 'Close share studio',
  intro:
    'Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device.',
  // The part of the sheet with the picture, for a screen reader.
  preview: 'Card preview',
  // In the picture's place while it is drawn. A photograph is developed; a
  // record is pressed.
  previewDrawing: 'Developing your Pressing…',
  previewFailed:
    'The card preview could not be prepared. Your practice data is unchanged.',
  // The button under that line.
  previewAgain: 'Try preview again',
  // Under the picture, the size of the file it makes, in pixels: "1080 ×
  // 1350". PNG is the kind of file.
  previewSize: 'Exact PNG preview · {width} × {height}',

  // ── The shape ──
  // Over three choices side by side: how tall the picture is.
  frames: 'Choose a frame',
  // Each by the place it fits, on Instagram and the like: a post in the
  // feed, a story, a square post.
  frame: select({ feed: 'Feed', story: 'Story', square: 'Square' }),
  // Under it, in small print, what speaks for it: it fills a phone's screen,
  // or it fits anywhere.
  frameUse: select({
    feed: 'Recommended',
    story: 'Full screen',
    square: 'Universal',
  }),

  // ── What the card says ──
  // In small capitals over the heading: these come from the record and
  // cannot be edited.
  evidence: 'Immutable evidence',
  includes: 'What the card includes',
  // In small capitals across from the heading: look this over.
  review: 'Review',
  // Under the claim, a list: the card's figures by their words, then these
  // two, each across from what it names, "Aug 9, 2026" and the caption below.
  period: 'Period',
  // The line a voice drew as it sang, where the card has one.
  trace: 'Voice trace',

  // ── The singer's name ──
  // A switch, and under it what it does, whether it is on or off.
  handle: 'Add my handle',
  handleOff:
    'It is not on the card until you turn this on. Your name stays private.',
  // Over the field it opens.
  handleField: 'Handle shown on card',
  // In the field while it is empty, an example of a handle.
  handleExample: '@yourhandle',

  // ── The foot of the sheet ──
  // What the button will do: it opens the device's own share sheet, or saves
  // the picture as a file where there is none.
  delivery: 'Opens your share sheet when available; otherwise saves a PNG.',
  generating: 'Generating the full-resolution card…',
  notNow: 'Not now',
  // The button itself: before, while the card is made, and after each way it
  // can end. `dismissed` is a share sheet the singer closed.
  send: select({
    ready: 'Generate & share',
    generating: 'Generating card…',
    shared: 'Share again',
    downloaded: 'Download again',
    dismissed: 'Try again',
    failed: 'Try again',
  }),

  // ── The card's figures ──
  // Up to three stand side by side on the card, each a value in large type
  // with its words under it: "82%" over "challenge score". The words have two
  // short lines. The sheet lists them too, the words first. They begin with
  // a small letter in English: write them as your language writes a caption.
  //
  // A run's: its score, its accuracy, its notes ("9 / 10") and what kind of
  // run it was ("Exercise", "Legend Attempt").
  score: 'score',
  challengeScore: 'challenge score',
  // Of the run a singer came back with, after a week or more away.
  returnScore: 'return attempt score',
  pitchAccuracy: 'pitch accuracy',
  notesHit: 'notes hit',
  practiceSource: 'practice source',
  // A badge's or an achievement's: under "Badge" or "Achievement", and under
  // the badge's tier.
  milestone: 'earned milestone',
  badgeTier: 'badge tier',
  tier: select({
    bronze: 'Bronze',
    silver: 'Silver',
    gold: 'Gold',
    platinum: 'Platinum',
  }),
  // A best's: the new score, the one it beat, and by how many points, "+21".
  best: 'new comparable best',
  previousBest: 'previous comparable best',
  pointsOver: plural({ other: 'points vs prior best' }),
  // What moved in a voice since its first voiceprint, under the change:
  // "+3 st" for semitones, "-1.5 pts" for points out of 100. `{n}` has its
  // sign.
  rangeChange: 'range span change',
  accuracyChange: 'accuracy change',
  steadinessChange: 'steadiness change',
  semitones: plural({ other: '{n} st' }),
  points: plural({ one: '{n} pt', other: '{n} pts' }),
  // Under how many voiceprints there are.
  voiceprints: plural({ other: 'measured voiceprints' }),
  // The one voiceprint there is: "C3-A4", "80%", "70%".
  range: 'measured range',
  accuracy: 'accuracy',
  steadiness: 'steadiness',
  // Under a number of days in a row, of runs, and of the days in the longest
  // streak: "9" over "days in longest recorded streak". A long history is
  // read in part, its newest runs, and then the longest is the longest of
  // those: "recent".
  streakDays: plural({ other: 'current streak days' }),
  weekAttempts: plural({
    one: 'attempt in last 7 days',
    other: 'attempts in last 7 days',
  }),
  // The longest is always longer than the current one, so three or more.
  longestStreak: plural({ other: 'days in longest recorded streak' }),
  longestLoaded: plural({ other: 'days in longest recent streak' }),
  // Under the number of days without a run before the singer came back.
  daysAway: plural({ other: 'days between practices' }),
  // A place in the weekly league, under the rung's name, "#4" and "120". No
  // screen draws these three today: the app makes no such moment yet.
  league: 'league',
  leagueRank: 'weekly rank',
  leaguePoints: plural({ one: 'league point', other: 'league points' }),

  // ── The caption and the date ──
  // Over the line the voice drew, on the card: the best take the device has
  // kept. A Legend Attempt, or another challenge.
  contour: select({
    weekly: 'Best saved pitch contour for this Legend Attempt',
    challenge: 'Best saved pitch contour for this challenge',
  }),
  // Two voiceprints' days: "Jun 1, 2026 to Aug 8, 2026".
  dates: '{first} to {latest}',
} as const

export type ProgressShareMessages = typeof EN

/**
 * Two kinds of slot. The sheet's are measured on a phone 390 px wide, and
 * each budget was then drawn at its full length in its slot, 200 runs of
 * the app's Spanish words, the texts of one row together:
 *
 *   studio     one line beside the X: 290.6 px of Inter 720 at 10.24 px, in
 *              spaced capitals
 *   title      two lines beside it, of Outfit 610 at 21.6 px
 *   previewAgain
 *              a button in the picture's frame: 204.6 px of Inter 400 at
 *              16 px
 *   frame, frameUse
 *              a third of the row: 97.5 px of Inter 680 at 12 px, and under
 *              it 95.2 px of Inter 520 at 9.76 px. Italian's "Il nostro
 *              consiglio", of 19, is 82.3 px
 *   evidence, includes, review
 *              one row of 350 px with a gap of 16: the first two, one over
 *              the other, across from the third. Italian's "Da
 *              controllare", of 14, is 107.4 px in its capitals, beside an
 *              `evidence` of 155.9
 *   period, trace
 *              cut with "…" where the row ends: 173.3 px beside two days,
 *              and 109.7 px beside the caption, of Inter 400 at 10.24 px
 *   notNow, send
 *              the two buttons at the foot: 77.8 px and 153.3 px of Inter
 *              680 at 11.68 px
 *
 * The card's were measured as those of progress-moment.messages.ts were, on
 * the story, whose columns are the narrowest:
 *
 *   the words under a figure
 *              35 characters: two lines of Inter 500 at 23 px in a third of
 *              the card, 278.7 px. What does not fit is cut with "…"
 *   tier       a figure on a card with two, 435 px of Outfit 650 at 60 px
 *   semitones, points
 *              a figure on a card with three. Seven characters stand at the
 *              full size, and a longer one is drawn smaller to fit
 *   contour    one line across the card, 904 px of Inter 550 at 24 px
 *   dates      the same line at 500 as the singer's handle: 71 characters,
 *              with 24 for two days, and 34 for the handle and its dot
 */
const BUDGETS = {
  studio: 34,
  title: 50,
  previewAgain: 25,
  frame: 14,
  frameUse: 19,
  evidence: 28,
  includes: 30,
  review: 14,
  period: 31,
  trace: 19,
  notNow: 12,
  send: 24,
  score: 35,
  challengeScore: 35,
  returnScore: 35,
  pitchAccuracy: 35,
  notesHit: 35,
  practiceSource: 35,
  milestone: 35,
  badgeTier: 35,
  tier: 12,
  best: 35,
  previousBest: 35,
  pointsOver: 35,
  rangeChange: 35,
  accuracyChange: 35,
  steadinessChange: 35,
  semitones: 8,
  points: 8,
  voiceprints: 35,
  range: 35,
  accuracy: 35,
  steadiness: 35,
  streakDays: 35,
  weekAttempts: 35,
  longestStreak: 35,
  longestLoaded: 35,
  daysAway: 35,
  contour: 70,
  dates: 28,
} as const

export const PROGRESS_SHARE = /* @__PURE__ */ defineCopy(
  'i18n:progress-share',
  EN,
  {
    es: () => import('./progress-share.messages.es'),
    de: () => import('./progress-share.messages.de'),
    fr: () => import('./progress-share.messages.fr'),
    it: () => import('./progress-share.messages.it'),
    hr: () => import('./progress-share.messages.hr'),
  },
  { budgets: BUDGETS },
)
