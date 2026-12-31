// ============================================================
// The Progress record, the messages: what the page says of the practice
// ============================================================
//
// TRANSLATOR NOTE. The Progress page tells a singer what their practice has
// come to: one moment worth a look, the last thirteen weeks, the scores of
// each exercise, their voice, the kinds of practice they did, what they
// earned, their league and a history. It is exact about what it knows: it
// says what was recorded and never guesses. Keep that plain, careful tone.
//
//   scored      sung with the app listening and given a score out of 100.
//               An attempt is one such run
//   comparable, like for like
//               of the same exercise or song with the same settings, so two
//               scores can be set side by side
//   voiceprint  the measure of a voice, saved: its range, and from the
//               website's Voice Mirror its accuracy and its steadiness too
//   mark        a badge or an achievement the singer earned
//   act         something done with an account that is not a scored run: a
//               playlist made, a song's stems separated
//   loaded      what the page has read of the history so far. A long
//               history is read in part, and the page says so
//   Legend Attempt
//               a go at Sing the Legend, one melody that everybody sings
//               until the next one opens. Never name a period ("weekly").
//               "Legend" stays in English, as "Karaoke" does
//
// `{name}` is what a run or a mark is called: an exercise, a song, a
// challenge, a badge. `{singer}` is a famous singer, never the Legend room.
// `{date}`, `{start}` and `{end}` are dates the app writes ("Aug 9, 2026",
// "Aug 3"), and `{percent}` a score with its sign ("82%"). All of them stay
// as given. A mark comes by its name in your language, and its lines are
// there too (src/lib/badges.messages.ts, achievements.messages.ts).
//
// The page joins some of these itself, with " · " between separate labels
// ("Rank 2 of 20 · Promotion zone · Week of Aug 10, 2026"). Write each as a
// label that stands alone. The names of the four kinds of run ("Singing",
// "Exercises") are in run-kinds.messages.ts.

import { defineCopy, ordinal, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The moment ──
  // One thing from the record, in a card at the top of the page. First its
  // kind, on a chip with a picture beside it.
  momentKind: select({
    'personal-best': 'Comparable best',
    'voiceprint-growth': 'Voiceprint',
    'voiceprint-reading': 'Voiceprint',
    'latest-attempt': 'Latest practice',
    milestone: 'Milestone',
    // Practice kept up day after day.
    consistency: 'Consistency',
    challenge: 'Challenge',
    // The singer practiced again after a week or more away.
    return: 'Return',
    // Nothing recorded yet.
    empty: 'First reading',
  }),
  // Then its title, the card's heading.
  momentMilestone: '{name} is now part of your record.',
  momentBest: 'A new like-for-like best on {name}.',
  momentBestUnnamed: 'A new like-for-like best on this practice.',
  momentVoiceMoved: 'Your voiceprint has a new reading.',
  momentVoiceSaved: 'Your voiceprint is saved.',
  momentVoiceTwin: 'You share a range with {singer}.',
  momentStreak: plural({
    one: 'You kept a practice streak of {n} day.',
    other: 'You kept a practice streak of {n} days.',
  }),
  momentStreakUncounted: 'Your practice rhythm is still active.',
  // An exercise, a song or a challenge sung to its end.
  momentCompleted: 'You completed {name}.',
  momentCompletedChallenge: 'You completed a challenge.',
  momentCompletedLatest: 'You completed your latest practice.',
  momentReturn: 'You found your way back.',
  momentEmpty: 'Your next moment starts here.',
  // Under the title, the kind of run and its date, or this where there is
  // neither.
  momentLoaded: 'Loaded progress record',
  // Why the page shows this moment and not another.
  momentReason: select({
    milestone: 'This is the newest recently earned mark in the loaded record.',
    'personal-best':
      'This score beat an earlier attempt of the same exercise or song.',
    'voiceprint-growth':
      'The first and latest saved voiceprints share measured fields, and at least one change cleared the display threshold.',
    'voiceprint-reading':
      'Your saved voiceprint is the only reading so far, and no practice is recorded yet.',
    consistency: 'Your current streak is the clearest consistency signal.',
    challenge: 'This is the latest recorded challenge or Legend Attempt.',
    // A pitch trace is the line the voice drew as it sang.
    'challenge-traced':
      'This is the latest recorded challenge or Legend Attempt with a saved pitch trace from that take.',
    return:
      'This is the first recorded practice after a gap of at least seven days.',
    'latest-attempt':
      'No stronger recent candidate outranked the latest completed attempt.',
    empty: 'Complete a scored practice to begin the record.',
  }),
  // At the card's foot: what the moment is read from.
  momentBasis: select({
    dates: 'Based on your saved practice dates.',
    voiceprint: 'Based on your saved voiceprint.',
    practice: 'Based on the practice details available here.',
    none: 'No scored reading yet.',
  }),

  // ── A figure's words ──
  // Figures stand on tiles, each over its words: "3" over "Active weeks",
  // "82%" over "Current score". These are the words, in two lines at most.
  // Over them: "Badge", "Achievement".
  earnedMark: 'Earned mark',
  currentScore: 'Current score',
  previousBest: 'Previous comparable best',
  // Between those two scores.
  difference: 'Difference',
  latestRange: 'Latest measured range',
  latestAccuracy: 'Latest accuracy',
  latestSteadiness: 'Latest steadiness',
  currentStreak: 'Current streak',
  activeWeeks: 'Active weeks',
  recordedAttempts: 'Recorded attempts',
  recordedScore: 'Recorded score',
  // Over it, the kind of run: "Exercises", "Singing".
  practiceKind: 'Practice kind',
  timeAway: 'Time away',
  // Over it, the day of the run.
  recordedOn: 'Recorded',
  activeDays: 'Active days',
  scoredAttempts: 'Scored attempts',
  // How many of the four kinds of run the weeks hold.
  practiceKinds: 'Practice kinds',
  measuredRange: 'Measured range',
  // The range's width, in semitones.
  measuredSpan: 'Measured span',
  accuracy: 'Accuracy',
  steadiness: 'Steadiness',

  // The figures that are words themselves, each on its tile's one line.
  markKind: select({ badge: 'Badge', achievement: 'Achievement' }),
  // A streak's length, or the time away.
  days: plural({ one: '{n} day', other: '{n} days' }),
  semitones: plural({ one: '{n} semitone', other: '{n} semitones' }),
  // Between two scores: `{n}` may have a tenth, "0.5".
  scorePoints: plural({ one: '{n} point', other: '{n} points' }),

  // ── The weeks ──
  // A week by its first and last days: "Aug 3 to Aug 9".
  weekRange: '{start} to {end}',
  // What the week held.
  weekDays: plural({ one: '{n} active day', other: '{n} active days' }),
  weekAttempts: plural({ one: '{n} attempt', other: '{n} attempts' }),
  weekNotLoaded:
    'No scored attempt appears in the loaded history for this week.',
  weekQuiet: 'No scored practice recorded in this week.',
  // How much practice, over how many days: "3 scored attempts across 2
  // active days." `{attempts}` is `attemptsCounted` and `{days}` is
  // `daysCounted`, each a number and its noun as this sentence needs them.
  attemptsAcross: '{attempts} across {days}.',
  attemptsCounted: plural({
    one: '{n} scored attempt',
    other: '{n} scored attempts',
  }),
  daysCounted: plural({ one: '{n} active day', other: '{n} active days' }),

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'The last 13 weeks are still quiet.',
  rhythmWeeks: plural({
    one: '{n} active week in view.',
    other: '{n} active weeks in view.',
  }),
  rhythmBegin:
    'Finish a scored practice to leave the first mark in this period.',
  // The bars' name to a screen reader.
  rhythmTrace: 'Weekly scored activity',

  // ── A skill thread: one exercise's or one song's scores over time ──
  // The runs from before the app scored this exercise the way it does now.
  threadEarlier: '{name} (earlier scoring)',
  // Under the name. `{kind}` is the kind of run: "Exercises · same task
  // setup". Every run of the thread was sung with the same settings.
  threadSetup: '{kind} · same task setup',
  // Under the latest score.
  threadScore: 'Score',
  // `{n}` may have a tenth, "0.5".
  threadAbove: plural({
    one: 'The latest score is {n} point above the previous comparable best.',
    other: 'The latest score is {n} points above the previous comparable best.',
  }),
  // Always two or more.
  threadAttempts: plural({
    other: '{n} scored attempts were recorded for the same exercise or song.',
  }),

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Map your voice to begin this chapter.',
  // Where the date of the voiceprint would be.
  voiceNone: 'No saved voiceprint',
  voiceNoneText:
    'A saved voiceprint can place your measured range beside your practice history.',
  voiceTitle: 'Your latest measured voiceprint.',
  voiceTwinTitle: 'Your latest voiceprint overlaps with {singer}.',
  // Beside the card's name: when the voice was measured.
  voiceMapped: 'Mapped {date}',
  voiceMappedUndated: 'Mapped on an unknown date',
  voiceText:
    'This chapter shows only the latest saved reading. Each measurement stays separate; there is no composite voice score.',

  // ── The practice paths: the kinds of practice there have been ──
  // A kind of run is named in run-kinds.messages.ts; an act of the account
  // here.
  pathAct: select({
    song_completed: 'Karaoke performances',
    playlist_created: 'Playlists made',
    playlist_completed: 'Playlists completed',
    stems_separated: 'Stems separated',
    melody_created: 'Melodies created',
    // Ascent is the app's week by week course.
    ascent_week_completed: 'Ascent weeks',
    karaoke_scored: 'Karaoke runs scored',
  }),
  // Under the kind's name: the days it was practiced, in thirteen weeks.
  pathDays: plural({
    one: '{n} active day in this view',
    other: '{n} active days in this view',
  }),
  // Under the act's name, how many times. `{count}` is one of the seven
  // below, a number and its noun: "2 recorded performances · recorded
  // overall".
  pathOverall: '{count} · recorded overall',
  pathAtLeast: 'At least {count} in loaded account history',
  countPerformances: plural({
    one: '{n} recorded performance',
    other: '{n} recorded performances',
  }),
  countPlaylists: plural({
    one: '{n} playlist made',
    other: '{n} playlists made',
  }),
  countPlaylistsCompleted: plural({
    one: '{n} recorded playlist completion',
    other: '{n} recorded playlist completions',
  }),
  countStems: plural({
    one: '{n} recorded stem separation',
    other: '{n} recorded stem separations',
  }),
  countMelodies: plural({
    one: '{n} recorded melody',
    other: '{n} recorded melodies',
  }),
  countAscentWeeks: plural({
    one: '{n} completed week',
    other: '{n} completed weeks',
  }),
  countKaraokeRuns: plural({
    one: '{n} scored run',
    other: '{n} scored runs',
  }),
  // The card's one line: what the paths cover.
  pathsCover: select({
    none: 'No scored practice appears in this 13-week view and no recorded account act is available.',
    runs: 'Scored practice paths cover the last 13 weeks.',
    acts: 'Account acts are recorded overall totals; no scored path appears in this 13-week view.',
    'acts-loaded':
      'Account acts show the minimum found in loaded history; no scored path appears in this 13-week view.',
    both: 'Scored practice paths cover 13 weeks; account acts are recorded overall totals.',
    'both-loaded':
      'Scored practice paths cover 13 weeks; account acts show the minimum found in loaded history.',
  }),
  // Under the way on: why it is this one. The act done last, by the name it
  // has in `pathAct`.
  pathLastAct: select({
    song_completed: 'Your most recent account act: Karaoke performances.',
    playlist_created: 'Your most recent account act: Playlists made.',
    playlist_completed: 'Your most recent account act: Playlists completed.',
    stems_separated: 'Your most recent account act: Stems separated.',
    melody_created: 'Your most recent account act: Melodies created.',
    ascent_week_completed: 'Your most recent account act: Ascent weeks.',
    karaoke_scored: 'Your most recent account act: Karaoke runs scored.',
  }),
  // The kind of run sung on the last day of practice, by the name of its
  // group.
  pathLastDay: select({
    practice: 'Singing appears in your most recent active day.',
    exercise: 'Exercises appear in your most recent active day.',
    challenge: 'Challenges appear in your most recent active day.',
    weekly: 'A Legend Attempt appears in your most recent active day.',
  }),

  // ── The marks: badges and achievements ──
  // A badge's tier, alone in small print under its name.
  tier: select({
    bronze: 'bronze',
    silver: 'silver',
    gold: 'gold',
    platinum: 'platinum',
  }),
  // What a mark on the shelf is, in small print under its name: a badge by
  // its tier (`badge` where it has none), or an achievement.
  mark: select({
    badge: 'Badge',
    bronze: 'Bronze badge',
    silver: 'Silver badge',
    gold: 'Gold badge',
    platinum: 'Platinum badge',
    achievement: 'Achievement',
  }),
  // That it is earned: over its date on a tile, or alone where the date is
  // not known. A case for each, where the word agrees with the noun.
  earned: select({ badge: 'Earned', achievement: 'Earned' }),
  earnedOn: select({
    badge: 'Earned {date}',
    achievement: 'Earned {date}',
  }),
  earnedUndated: 'Earned date unavailable',
  // What an achievement is worth: "+25 pts", for points.
  goalPoints: plural({ other: '+{n} pts' }),
  // The three shelves the achievements stand on, nearest first, and a line
  // under each name. "These" are the achievements.
  shelf: select({
    beginnings: 'Beginnings',
    building: 'Building',
    mastery: 'Mastery',
  }),
  shelfLine: select({
    beginnings: 'First times. Most of these fall in your first week.',
    building: 'The weekly rhythm: one of these should land most weeks.',
    mastery: 'The long haul. Months, not weeks.',
  }),
  // How many are earned, of all there are: "2 of 19 badges and 5 of 59
  // achievements earned, 2 under way." `{badges}` is `badgesOf` and
  // `{achievements}` is `achievementsOf`; `{n}` achievements are begun and
  // not finished.
  cabinetNone: 'Nothing to earn has been defined yet.',
  cabinetEarned: '{badges} and {achievements} earned.',
  cabinetEarnedUnderWay: plural({
    other: '{badges} and {achievements} earned, {n} under way.',
  }),
  // Earned, of the `{n}` there are.
  badgesOf: plural({ other: '{earned} of {n} badges' }),
  achievementsOf: plural({ other: '{earned} of {n} achievements' }),

  // ── The league's card ──
  // The singer's place this week, `{n}`, of `{size}` singers. The app joins
  // it to the zone and the week with " · ".
  leagueRankOf: ordinal({ other: 'Rank {n} of {size}' }),
  leagueRank: ordinal({ other: 'Rank {n}' }),
  // With no place yet: the week's points, or only that there is a league.
  leaguePoints: plural({ one: '{n} point', other: '{n} points' }),
  leagueStanding: 'Standing available',
  // Where the place would leave the singer as the week ends: a rung up, a
  // rung down, or on the same one.
  leagueZone: select({
    promote: 'Promotion zone',
    demote: 'Relegation zone',
    hold: 'Holding your rung',
  }),
  leagueWeek: 'Week of {date}',
  leagueWeekUndated: 'Current week',

  // ── The history: one row a run ──
  historyCount: plural({
    one: '{n} recent scored attempt available in this 13-week view.',
    other: '{n} recent scored attempts available in this 13-week view.',
  }),
  // The first filter, beside the four kinds of run: every run.
  historyAll: 'All',
  // Under a run's name, what is known of it, with " · " between.
  runScore: '{percent} score',
  runAccuracy: '{percent} accuracy',
  // The notes hit, of the `{n}` there were. The row takes two lines on a
  // phone, and this stays on one of them.
  runNotes: plural({
    one: '{hit}\u00a0of\u00a0{n}\u00a0note',
    other: '{hit}\u00a0of\u00a0{n}\u00a0notes',
  }),
  // How long was sung: "59s measured", "3m measured", "1m 15s measured".
  // `{n}` counts the seconds in the first and the minutes in the others.
  runSeconds: plural({ other: '{n}s measured' }),
  runMinutes: plural({ other: '{n}m measured' }),
  runMinutesSeconds: plural({ other: '{n}m {seconds}s measured' }),
  runBest: 'Comparable personal best',
  runUndated: 'Date unavailable',
  // In place of those figures where a run has none: whether another run can
  // be set beside it.
  runScored: 'Scored attempt',
  runComparable: 'Comparable attempt details',
  // After where the run is kept.
  runNotComparable: 'This older attempt cannot be compared like for like',
  runReady: 'Ready for like-for-like comparison',

  // ── Where the record is kept ──
  // A run's, on its row; `onThisDevice` is also the record's own.
  accountHistory: 'Account history',
  onThisDevice: 'On this device',
  // The whole record's, at the foot of the page, before " · " and
  // `periodContext`.
  accountProgress: 'Account progress',
  coverageUnknown: 'Progress coverage is unavailable.',
  coverageEarlier:
    'Earlier records may exist outside the loaded history window.',

  // ── The period ──
  periodLabel: 'Last 13 weeks',
  periodContext: 'Scored voice practice',
  // The same period as a choice in a row of them.
  periodOption: '13 weeks',

  // ── Where a tap leads ──
  // A place in the app, by the name its tab or its room has. Singing is the
  // Sing tab, Compose the room where a melody is written, Ascent the week by
  // week course, Analysis the voice's own page.
  open: select({
    singing: 'Open Singing',
    exercises: 'Open Exercises',
    challenges: 'Open Challenges',
    karaoke: 'Open Karaoke',
    compose: 'Open Compose',
    ascent: 'Open Ascent',
    analysis: 'Open Analysis',
    leaderboard: 'Open Leaderboard',
  }),
  startExercise: 'Start an exercise',
  // Voice constellation: a map of famous singers by their range.
  exploreConstellation: 'Explore constellation',
  mapVoiceAgain: 'Map my voice again',
  // A guest's record is on the device alone; an account keeps it.
  keepWithAccount: 'Keep progress with an account',
} as const

export type ProgressRecordMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured on the phone's
 * Progress page in a store-contents build: the slot's width over the wider
 * of an English and a Spanish sample's average advance in its font. What is
 * not listed wraps.
 *
 *   momentKind, periodLabel
 *                 the two ends of one row, the moment's chip and the weeks
 *                 it is from. They have 266 px for their words between
 *                 them, Inter 600 and 500 at 13 px, about 7 px a character
 *                 of these words, and both wrap if together they need more.
 *                 So the two budgets are a split of the row, not each the
 *                 row less the other's English. Italian's "Ultime 13
 *                 settimane", of 19, is 121.6 px, beside a chip of 101.1
 *   open, startExercise, exploreConstellation
 *                 the moment's one button, beside Share: 195.5 px of Inter
 *                 600 at 15 px (7.53). A row of the page has 208 px
 *   markKind, days, semitones, scorePoints
 *                 a tile's figure on one line: 125 px of Inter 700 at 17 px,
 *                 which figures and their words fill at 9.4 px a character
 *   earnedMark to steadiness, earned
 *                 the words under a tile's figure: two lines of 125 px of
 *                 Inter 500 at 13 px (6.48), less one character a line
 *   weekRange     the title of a week's sheet, beside Close: 289.5 px of
 *                 Inter 700 at 22 px (11.14)
 *   threadScore   under the latest score, no wider than "100%" is: 78.3 px
 *                 of the same. A longer word takes its room from the
 *                 exercise's name beside it
 *   voiceMapped, voiceMappedUndated, voiceNone
 *                 beside "Your voice": 222.2 px of the same
 *   pathAct       a path's name: 283.3 px of Inter 900 at 15 px (7.76)
 *   tier          under a badge's name in the cabinet: 141.3 px of Inter 500
 *                 at 13 px (6.48)
 *   goalPoints    beside the widest of the achievements' names, "Ten
 *                 Thousand Notes": 117.2 px of the same
 *   shelf         a shelf's name, beside its count at the widest ("24 / 24"):
 *                 313.6 px of Inter 600 at 16 px (8.04)
 *   keepWithAccount
 *                 a link on a line of its own: 324 px of Inter 600 at 15 px
 *                 (7.53)
 *
 * Each budget counts a placeholder as written and gives back, or takes, what
 * it draws beside that. `{n}` draws two digits in semitones, three in days
 * and in goalPoints, and four characters in scorePoints ("62.5"). `{date}`
 * draws twelve at most ("Sep 28, 2026"), `{start}` and `{end}` twelve
 * between them.
 */
const BUDGETS = {
  momentKind: 20,
  periodLabel: 19,
  open: 25,
  startExercise: 25,
  exploreConstellation: 25,
  markKind: 13,
  days: 13,
  semitones: 14,
  scorePoints: 12,
  earnedMark: 36,
  currentScore: 36,
  previousBest: 36,
  difference: 36,
  latestRange: 36,
  latestAccuracy: 36,
  latestSteadiness: 36,
  currentStreak: 36,
  activeWeeks: 36,
  recordedAttempts: 36,
  recordedScore: 36,
  practiceKind: 36,
  timeAway: 36,
  recordedOn: 36,
  activeDays: 36,
  scoredAttempts: 36,
  practiceKinds: 36,
  measuredRange: 36,
  measuredSpan: 36,
  accuracy: 36,
  steadiness: 36,
  earned: 36,
  weekRange: 25,
  threadScore: 12,
  voiceMapped: 28,
  voiceMappedUndated: 34,
  voiceNone: 34,
  pathAct: 36,
  tier: 21,
  goalPoints: 18,
  shelf: 39,
  keepWithAccount: 43,
} as const

export const PROGRESS_RECORD = /* @__PURE__ */ defineCopy(
  'i18n:progress-record',
  EN,
  {
    es: () => import('./progress-record.messages.es'),
    de: () => import('./progress-record.messages.de'),
    fr: () => import('./progress-record.messages.fr'),
    it: () => import('./progress-record.messages.it'),
    hr: () => import('./progress-record.messages.hr'),
  },
  { budgets: BUDGETS },
)
