// ============================================================
// Merc's lines in the Ear Lab, the messages: over the bench, in a run,
// and on the plate a run ends on
// ============================================================
//
// TRANSLATOR NOTE. Merc is the Ear Lab's guide, a small figure with a
// speech bubble. He is dry and warm: he says what happened and what is
// next, in few words, with no exclamation mark, no praise for a streak and
// no blame for a miss. None of these lines is spoken aloud.
//
//   the bench       the Ear Lab's first screen: today's three short drills
//                   under "Today", the stations, and the glass
//   a run           one go at a drill. A practice run marks nothing, a rated
//                   run moves the drill's rating, and a calibration is the
//                   long careful run, sealed: nothing in it can be retried
//   a reading       the number a run ends on: the smallest difference the
//                   ear still hears, or the longest phrase it holds
//   a rating        a number that rises as harder questions are answered
//                   right, and falls on misses
//   a staircase     how a run finds a reading: each question is a little
//                   harder after a right answer and a little easier after a
//                   miss. Where it changes direction is a turn, and the
//                   reading is where the turns settle
//   the glass       a measuring glass marked with the Mercury Index, one
//                   number for the whole ear. Only a calibration marks it;
//                   practice draws a fainter line, its estimate
//   a slip          one answer given for another: the degree 4 Fa named as
//                   5 Sol
//   a plate         the card a run ends on, with its number and its counts
//
// "Merc", "Ear Lab", "Mercury Index" and "Mercury Pitch" stay in English and
// take no ending. `{drill}` is a drill's name as the glossary has it, and
// never takes one either. `{reading}` and `{level}` are a number with its
// unit, written by code ("9.4 cents", "10.4 ¢", "5 notes"), and `{date}` a
// day ("Oct 21"). `{expected}` is what a question was and `{answered}` what
// was given for it, in the drill's own words as they stand alone in a list
// ("Minor 6th", "4 Fa").
//
// Where a count is written in words, each count has a case of its own,
// named by the count: write each one whole, the number in words as your
// language agrees it with what it counts. The message beside it whose name
// ends in `Many` is for any other count, and writes it in digits.
//
// The words on a station's sheet are in station-sheet.messages.ts, and the
// day's close in day-done.messages.ts.

import { defineCopy, ordinal, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Merc over the bench: one line, tied to the one filled button ──
  // On a first visit. "Today's three" are the day's three short drills.
  newHere: "New here? Start with today's three.",
  // How many of the three are left, and the next one, by its name.
  drillsLeft: select({
    '1': 'One left. {drill}.',
    '2': 'Two left. {drill} next?',
    '3': 'Three short ones today. {drill} first?',
  }),
  doneForToday: 'Done for today. The stations stay open.',

  // ── The bench's headline before anything is measured ──
  noReadings: 'No readings yet.',
  // After it: today's three drills will give the first of them.
  firstThree: "Today's three make the first.",

  // ── Under the glass ──
  // With nothing on it yet: what marks it.
  glassEmpty: 'A sealed calibration marks the glass: your Mercury Index.',
  // The day of its last mark, or that it has none. Practice's estimate
  // follows where there is one, joined by code with " · ": "Sealed Oct 21 ·
  // practice estimate 251, not marked".
  glassSealed: 'Sealed {date}',
  glassNotSealed: 'Not sealed yet',
  glassEstimate: 'practice estimate {estimate}, not marked',

  // ── The bench's one filled button: the next of today's three ──
  startWith: 'Start with {drill}',
  start: 'Start {drill}',
  // After the name on the same button: "Start Hairline · short run".
  shortRun: 'short run',

  // ── Beside "Today", and on the day's close ──
  // Days with all three drills done, counted from the first and never as a
  // streak.
  benchDays: ordinal({
    one: '{n}st day at the bench',
    two: '{n}nd day at the bench',
    few: '{n}rd day at the bench',
    other: '{n}th day at the bench',
  }),

  // ── The Ear Report, where it is offered ──
  // Its name: the page that shows what the ear mixes up.
  earReport: 'Ear Report',
  reportLine: 'Which sounds your ear mixes up, and how each faculty has moved.',

  // ── The kind of run, under the drill's name ──
  // `short` is a run of one of today's three.
  mode: select({
    practice: 'practice run',
    rated: 'rated run',
    short: "today's short run",
    sealed: 'sealed calibration',
  }),

  // ── The row under the answers ──
  // A rated run and a calibration play each question once. Two short lines
  // beside "Hear it again", which waits for the answer.
  playsOnce: select({
    rated: 'Rated runs play once.',
    sealed: 'Calibration plays once.',
  }),
  replaysAfter: 'Replays open after you answer.',

  // ── Compare, after a miss ──
  // The button's name to a screen reader: it plays the right answer, then
  // the one given. Both are in the drill's words for use in a line, the
  // answer with its article and the pick without ("the fifth", "fourth").
  compare: 'Compare: {answer}, then your {pick}',
  // Under the verdict. Where the drill can say how the two differ, its
  // sentence stands before this one: "Two semitones wider. Compare plays
  // the two side by side."
  compareHint: 'Compare plays the two side by side.',

  // ── Closing a run before its end ──
  endRunAsk: 'End the run?',
  // The two buttons: leave, or go on.
  endRun: 'End the run',
  keepGoing: 'Keep going',
  // How far the run is, by what it counts: a staircase's turns, a
  // calibration's questions, or the rounds, calls or charts answered.
  // A call is a bar of rhythm to tap back, and a chart a written one.
  turnsIn: select({
    '1': 'You are one turn in.',
    '2': 'You are two turns in.',
    '3': 'You are three turns in.',
    '4': 'You are four turns in.',
    '5': 'You are five turns in.',
    '6': 'You are six turns in.',
    '7': 'You are seven turns in.',
    '8': 'You are eight turns in.',
  }),
  turnsInMany: plural({ other: 'You are {n} turns in.' }),
  questionsIn: select({
    '1': 'You are one question in.',
    '2': 'You are two questions in.',
    '3': 'You are three questions in.',
    '4': 'You are four questions in.',
    '5': 'You are five questions in.',
    '6': 'You are six questions in.',
    '7': 'You are seven questions in.',
    '8': 'You are eight questions in.',
    '9': 'You are nine questions in.',
    '10': 'You are ten questions in.',
    '11': 'You are eleven questions in.',
    '12': 'You are twelve questions in.',
  }),
  questionsInMany: plural({ other: 'You are {n} questions in.' }),
  roundsIn: select({
    '1': 'You are one round in.',
    '2': 'You are two rounds in.',
    '3': 'You are three rounds in.',
    '4': 'You are four rounds in.',
    '5': 'You are five rounds in.',
    '6': 'You are six rounds in.',
    '7': 'You are seven rounds in.',
    '8': 'You are eight rounds in.',
    '9': 'You are nine rounds in.',
    '10': 'You are ten rounds in.',
    '11': 'You are eleven rounds in.',
    '12': 'You are twelve rounds in.',
  }),
  roundsInMany: plural({ other: 'You are {n} rounds in.' }),
  callsIn: select({
    '1': 'You are one call in.',
    '2': 'You are two calls in.',
    '3': 'You are three calls in.',
    '4': 'You are four calls in.',
    '5': 'You are five calls in.',
    '6': 'You are six calls in.',
    '7': 'You are seven calls in.',
    '8': 'You are eight calls in.',
    '9': 'You are nine calls in.',
    '10': 'You are ten calls in.',
    '11': 'You are eleven calls in.',
    '12': 'You are twelve calls in.',
  }),
  callsInMany: plural({ other: 'You are {n} calls in.' }),
  chartsIn: select({
    '1': 'You are one chart in.',
    '2': 'You are two charts in.',
    '3': 'You are three charts in.',
    '4': 'You are four charts in.',
    '5': 'You are five charts in.',
    '6': 'You are six charts in.',
    '7': 'You are seven charts in.',
    '8': 'You are eight charts in.',
    '9': 'You are nine charts in.',
    '10': 'You are ten charts in.',
    '11': 'You are eleven charts in.',
    '12': 'You are twelve charts in.',
  }),
  chartsInMany: plural({ other: 'You are {n} charts in.' }),
  // After it, or alone before the first answer. "Today" is the bench's card
  // of the day's three drills.
  nothingKept: 'Nothing from this run is kept, and Today stays as it was.',

  // ── The sound taken away in the middle of a run ──
  soundStopped: 'The sound stopped',
  // Why, and that the run waits, joined by code with " · ": "Headphones
  // disconnected · the run is paused".
  stopCause: select({
    headphones: 'Headphones disconnected',
    route: 'The sound moved to another output',
    away: 'Mercury Pitch went to the background',
    interrupted: 'Another sound took over',
  }),
  runPaused: 'the run is paused',
  // Merc's line. The question that was cut off plays again: a pair is a
  // question of two sounds. `kept` is for when no question was.
  waiting: select({
    pair: "I'll wait. This pair plays again from the start.",
    one: "I'll wait. This one plays again from the start.",
    kept: "I'll wait. Nothing was lost.",
  }),
  answersKept: 'Your answers so far are kept.',
  // After it, when the headphones are gone. "Resume" is the button under
  // it.
  onSpeaker:
    'Resume plays through the speaker; headphones give a truer reading.',

  // ── A calibration, before it starts ──
  // Under the sheet's title, "Calibration" (threshold-drill.messages.ts).
  calibrationSub: 'Sealed. The only reading that marks the glass.',
  // Merc's line, for a drill that asks in pairs of sounds or in single
  // questions.
  quietSpot: select({
    pair: 'Find a quiet spot. Each pair plays once.',
    question: 'Find a quiet spot. Each question plays once.',
  }),
  // Its five terms, each a short heading and a line under it.
  staircasesHead: 'Three staircases, shuffled together',
  staircasesLine: 'About 50 questions, about three minutes',
  onceHead: 'No hints, no replays first',
  onceLine: select({
    pair: 'After you answer, you can hear the pair again.',
    question: 'After you answer, you can hear the question again.',
  }),
  headphonesHead: 'Headphones help',
  headphonesLine: 'A small speaker blurs the finest gaps.',
  marksHead: 'It marks the glass',
  // What it does, and first what practice estimates, where there has been
  // any: a number on the Mercury Index.
  marksLine: 'This seals where you are now.',
  marksLineFrom: 'Practice estimates {estimate}. This seals where you are now.',
  stopHead: 'Stop whenever you like',
  // What stopping leaves on the glass: no mark yet, or the last one.
  stopLine: 'Nothing is kept until the end. The glass stays unmarked.',
  stopLineAt: 'Nothing is kept until the end. The glass stays at {index}.',
  // The two buttons.
  notNow: 'Not now',
  beginCalibration: 'Begin calibration',

  // ── On a plate: what the number means ──
  // A rating, drill by drill.
  meaning: select({
    home: 'How surely you place a note in its key.',
    gravity: 'How surely you place any note over a key.',
    'the-pull': 'How surely you feel where a note wants to go.',
    cadence: 'How surely you name a progression by ear.',
    bassline: 'How surely you follow the roots under a song.',
    leap: 'How surely you name the distance between two notes.',
    contour: 'How surely you hear which way a line moves.',
    echo: 'How surely you hold a phrase and give it back.',
    stack: "How surely you hear a chord's quality.",
    pulse: 'How cleanly you give a rhythm back.',
    chart: 'How cleanly you tap a written rhythm.',
    subdivide: 'How surely you hear the meter.',
  }),
  // The Mercury Index, on a calibration's plate.
  indexMeaning: 'Your ear, in a number that cannot flatter you.',

  // ── A number against the one before ──
  // Beside a reading's unit: which way is better. A smaller difference is
  // finer (EAR_STATIONS.lowerIsFiner); a longer phrase held is better.
  higherIsBetter: 'higher is better',
  firstReadingHere: 'Your first reading here',
  // The last reading in brackets. `finer` and `coarser` are for the
  // smallest difference heard, `more` and `fewer` for the notes held.
  compared: select({
    same: 'Same as last time ({reading})',
    finer: 'Finer than last time ({reading})',
    coarser: 'Not as fine as last time ({reading})',
    more: 'More than last time ({reading})',
    fewer: 'Fewer than last time ({reading})',
  }),
  // A rating after a run: by how much it moved, from what.
  moved: select({
    up: 'Up {by} from {before}',
    down: 'Down {by} from {before}',
    same: 'Same as before, {before}',
  }),
  // The Mercury Index after a calibration, against the mark before it and
  // the day that one was sealed.
  sealedMoved: select({
    up: 'Up {by} from {before}, sealed {date}',
    down: 'Down {by} from {before}, sealed {date}',
    same: 'Same as before, {before}, sealed {date}',
  }),
  firstMark: 'The first mark on the glass',
  // Under the glass on that plate.
  sealedSmallPrint:
    'Practice moves the faint line. This mark stays until you calibrate again.',

  // ── A run, counted ──
  // Small print, its parts joined by code with " · ": "12 rounds · 9 named ·
  // no replays", or a staircase's "14 questions · 4 turns · 1 replay". The
  // rounds are in identification-drill.messages.ts.
  // The answers that were right, by how the drill is answered: named on
  // the pads, tapped back, sung, or a rhythm given back with no slip.
  named: plural({ other: '{n} named' }),
  tapped: plural({ other: '{n} tapped' }),
  sang: plural({ other: '{n} sang' }),
  tappedBackClean: plural({ other: '{n} tapped back clean' }),
  tappedClean: plural({ other: '{n} tapped clean' }),
  questions: plural({ one: '{n} question', other: '{n} questions' }),
  turns: plural({ one: '{n} turn', other: '{n} turns' }),
  // Questions heard again before they were answered.
  noReplays: 'no replays',
  replays: plural({ one: '{n} replay', other: '{n} replays' }),
  // A calibration's three tracks, A, B and C, each by its letter with its own
  // reading after it: "A 9.4 ¢ · B no reading · C 9.9 ¢". This stands there
  // for a track that ended without one.
  trackNoReading: 'no reading',

  // ── Where it slipped ──
  // A staircase's misses, and the level that holds them all: none above it
  // where a smaller number is harder, none below it where a larger one is.
  missedOnce: '1 miss, at {level}',
  missesAbove: plural({ other: '{n} misses, none above {level}' }),
  missesBelow: plural({ other: '{n} misses, none below {level}' }),
  // How often one answer was given for another, beside the two: "Minor 6th
  // heard as Perfect 5th twice".
  times: select({
    '1': 'once',
    '2': 'twice',
    '3': 'three times',
    '4': 'four times',
    '5': 'five times',
    '6': 'six times',
    '7': 'seven times',
    '8': 'eight times',
    '9': 'nine times',
    '10': 'ten times',
    '11': 'eleven times',
    '12': 'twelve times',
  }),
  timesMany: plural({ other: '{n} times' }),
  // The same, said by Merc after a rating or a tally (below). `{expected}`
  // comes as it opens a sentence and `{answered}` as it stands inside one:
  // "Down slipped to the same twice."
  slipped: select({
    '1': '{expected} slipped to {answered} once.',
    '2': '{expected} slipped to {answered} twice.',
    '3': '{expected} slipped to {answered} three times.',
    '4': '{expected} slipped to {answered} four times.',
    '5': '{expected} slipped to {answered} five times.',
    '6': '{expected} slipped to {answered} six times.',
    '7': '{expected} slipped to {answered} seven times.',
    '8': '{expected} slipped to {answered} eight times.',
    '9': '{expected} slipped to {answered} nine times.',
    '10': '{expected} slipped to {answered} ten times.',
    '11': '{expected} slipped to {answered} eleven times.',
    '12': '{expected} slipped to {answered} twelve times.',
  }),
  slippedMany: plural({
    other: '{expected} slipped to {answered} {n} times.',
  }),

  // ── Merc, beside a plate ──
  // A run stopped before it could read anything.
  nothingToRead: 'Nothing to read yet. Start again when you like.',
  // A reading against the last one: the first of its kind, the same, better
  // (`finer` for a smaller difference, `more` for more notes), or not.
  read: select({
    first: '{reading}. A first reading.',
    steady: '{reading}. Steady.',
    finer: '{reading}. Finer than last time.',
    more: '{reading}. More than last time.',
    worse: '{reading}. One run is weather; the trend is what counts.',
  }),
  // A run stopped before its first answer.
  nothingKeptYet: 'Nothing kept. Start again when you like.',
  // A rating, and how it moved. "Breathe": they go up and down, and that is
  // as it should be.
  rated: select({
    up: '{rating}, up {by}.',
    down: '{rating}, down {by}. Ratings breathe.',
    same: '{rating}, holding.',
  }),
  // A calibration's Mercury Index.
  glassMarked: 'The glass is marked: {index}.',

  // ── A practice on one slip ──
  // The button beside a slip: a short run on the two sounds it mixed up.
  practise: 'Practice {expected} against {answered}',
  // Merc's first line in that run, with the two again.
  onlyThese: 'Only {first} and {second} this time. Name each one.',
  // How it went: the right answers of the `{n}` rounds, and every one right.
  tally: plural({ other: '{right} of {n}.' }),
  tallyClean: plural({ other: '{right} of {n}. Clean.' }),
  // On its plate: the rating it left alone, the drill's own, or the one a
  // lesson's set of the drill's items keeps apart.
  untouched: 'Nothing rated: {drill} rating stays {rating}',
  untouchedSet: 'Nothing rated: {drill} rating on this set stays {rating}',
  // The same after a run that was sung: the voice's own rating, which Home
  // keeps apart from the one for tapped answers.
  untouchedVoice: 'Nothing rated: Voice rating stays {rating}',
  untouchedVoiceSet: 'Nothing rated: Voice rating on this set stays {rating}',
} as const

export type MercLinesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   newHere, drillsLeft, doneForToday
 *                 Merc's bubble over the bench: five lines of 115.9 px of
 *                 Inter 500 at 15 px. A sixth covers the row under the scene.
 *                 Of the English and Spanish sentences tried in it, the
 *                 shortest five lines took 58 characters. French's "Trois
 *                 courts exercices aujourd’hui. D’abord : {drill} ?", of 55 as
 *                 written, takes five at the most with each of the day's drills
 *   startWith, start
 *                 the bench's filled button, beside its play sign: 262 px of
 *                 Inter 600 at 16 px (8.04 px a character), 32 drawn
 *   shortRun      after the name there, or under it where the two do not fit
 *                 one row, as "about a minute" goes under a longer name: 280
 *                 px of Inter 500 at 14 px (6.97) after its "· "
 *   benchDays     at the end of the row "Today" heads, after "0 of 3 · about
 *                 3 min": 137.3 px of Inter 500 at 13 px (6.48), 21 drawn.
 *                 From day 100 it goes on to a row of its own, as in English
 *   earReport     the day's close's filled button, before its arrow: 296 px
 *                 of Inter 600 at 16 px
 *   mode          under the drill's name: 248 px of Inter 500 at 13 px, 38
 *                 drawn. Home says how it is answered after it, " · tapped
 *                 answers" (17). Italian's "Vale per la valutazione · al
 *                 microfono" is 228.2 px
 *   playsOnce, replaysAfter
 *                 one line each beside Hear it again (135.2 px): 214.8 px of
 *                 the same
 *   endRun, keepGoing
 *                 two buttons side by side: 149 px of Inter 600 at 15 px
 *                 (7.53), and 116 px of Inter 600 at 16 px
 *   notNow, beginCalibration
 *                 the same two, wider: 170 px and 137 px
 *   practise      a button of two lines, 530 px of Inter 600 at 13 px (6.53)
 *                 together: 81 drawn, less 13 for a long word that goes to
 *                 the second line whole
 *
 * `{drill}` draws up to 14 characters (src/lib/ear/drills.messages.ts), the
 * day's `{n}` 2, and `{expected}` and `{answered}` 16 each, a chord's name
 * (src/lib/ear/banks.messages.ts). Each budget gets back what its
 * placeholders count over that as written, or gives up what they draw over
 * it: drillsLeft 51, startWith and start 25, benchDays 22, practise 56.
 *
 * The rest are paragraphs, or rows that wrap: a slip's `times` stands at the
 * end of its row, or on the next one where the two names fill it.
 */
const BUDGETS = {
  newHere: 58,
  drillsLeft: 55,
  doneForToday: 58,
  startWith: 25,
  start: 25,
  shortRun: 40,
  benchDays: 22,
  earReport: 36,
  mode: 23,
  playsOnce: 33,
  replaysAfter: 33,
  endRun: 19,
  keepGoing: 14,
  notNow: 22,
  beginCalibration: 17,
  practise: 56,
} as const

export const MERC_LINES = /* @__PURE__ */ defineCopy(
  'i18n:ear-merc-lines',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
  { budgets: BUDGETS },
)

/** The English itself, for merc-lines.ts: the counts a line has in words, and
 *  the ids its table stands under. */
export const MERC_LINES_ENGLISH: MercLinesMessages = EN
