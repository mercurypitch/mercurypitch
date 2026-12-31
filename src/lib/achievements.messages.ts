// ============================================================
// The achievements, the messages: each one's name and its line
// ============================================================
//
// TRANSLATOR NOTE. An achievement is a goal a singer reaches once, and it
// is worth points. The app says so the moment it is reached ("New
// achievement: Night Owl"), and the Progress page lists them all in its
// cabinet, on three shelves, with how far the singer has come.
//
// Each has two messages, under its English name:
//
//   Night Owl            its name. A coined one: short, proud, and often a
//                        play on words. Write one a singer of your language
//                        would be glad to have, by what it means and what
//                        earns it (its comment says), not word for word.
//                        Name what was done, not who did it, where your
//                        language would have to give the singer a gender
//   Night Owl: line      what reaches it, as an order to the singer: under
//                        the name before it is reached and after, and on
//                        the card a singer shares
//
// Words in the lines:
//
//   run, practice run    one go at anything the app scores: a song or a
//                        melody, an exercise, a challenge, a Legend
//   practice session     the same, any one of them, in the names that count
//                        them. "A session" in "a session, a drill, a
//                        challenge and a Legend" is one kind of the four:
//                        singing on its own, which the Progress page calls
//                        "Singing"
//   exercise drill, drill
//                        a run of an exercise, such as Long Note
//   challenge            a short exercise with a goal to reach
//   Legend               the melody every singer can take on, open for some
//                        weeks until the next one. Never name a period
//                        ("weekly"). "Legend" stays in English, as
//                        "Karaoke" does
//   the Ascent           the website's course of practice week by week, a
//                        climb: write the name it has in your language
//   on target            a note sung on its pitch
//   stems                the parts Karaoke splits a song into: the voice,
//                        and the music without it
//   Community            the app's screen where singers show what they sang
//                        and wrote, with that name in the app's menu. Its
//                        board is the list of them
//   N-day streak         N days in a row with some practice in each
//
// THE ENGLISH IS THE SERVER'S, as badges.messages.ts says of its own: the
// key is the name an achievement is sent with, never translated, and
// mark-table.test.ts holds the names and the lines to the server's seed.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Beginnings: the first of each thing ──
  // One run of any kind.
  'First Note': 'First Note',
  'First Note: line': 'Finish your very first practice run',
  // Three runs of any kind. The voice is warm: the app's Warm-up has no
  // part in it.
  'Warmed Up': 'Warmed Up',
  'Warmed Up: line': 'Finish 3 practice runs',
  // Practice on two days, which need not be one after the other.
  'Two Days Running': 'Two Days Running',
  'Two Days Running: line': 'Practice on 2 different days',
  // One exercise. A play on "drill": a drill sergeant is the one who
  // shouts the orders while soldiers practice their marching.
  'Drill Sergeant': 'Drill Sergeant',
  'Drill Sergeant: line': 'Finish your first exercise drill',
  // One challenge.
  Challenger: 'Challenger',
  'Challenger: line': 'Finish your first challenge',
  // One go at a Legend. The app calls every such go a Legend Attempt
  // (run-kinds.messages.ts): write it as it is there.
  'Legend Attempt': 'Legend Attempt',
  'Legend Attempt: line': 'Take on a Legend once',
  // The voice measured once, which makes a voiceprint: a play on "print",
  // as a fingerprint is one.
  'Voice Print': 'Voice Print',
  'Voice Print: line': 'Measure your voice once',
  // One melody written.
  Composer: 'Composer',
  'Composer: line': 'Write your first melody',
  // One karaoke playlist made. A set list is the songs of a concert, in
  // order.
  'Set List': 'Set List',
  'Set List: line': 'Build your first karaoke playlist',
  // One karaoke song sung to its end. A first time on a stage.
  'Stage Debut': 'Stage Debut',
  'Stage Debut: line': 'Sing your first karaoke song',
  // One song split into its parts. The person at a studio's mixing desk.
  'Sound Engineer': 'Sound Engineer',
  'Sound Engineer: line': 'Split your first song into stems',
  // One week of the Ascent finished: the path is the one that climbs.
  'On the Path': 'On the Path',
  'On the Path: line': 'Finish your first week of the Ascent',
  // One melody or run of the singer's own shown in Community.
  'Sharing Voice': 'Sharing Voice',
  'Sharing Voice: line': 'Put a melody or a run on the Community board',
  // One singer followed.
  'First Friend': 'First Friend',
  'First Friend: line': 'Add one singer to your friends',
  // A hundred notes sung on their pitch, over all the runs.
  'Hundred Notes': 'Hundred Notes',
  'Hundred Notes: line': 'Sing 100 notes on target',
  // One run with a score of 70 out of 100, or more.
  'Solid Start': 'Solid Start',
  'Solid Start: line': 'Score 70% or better on a run',

  // ── Building: a habit, and more of everything ──
  // Practice on ten days, not in a row. "Ten days in" is ten days into it.
  'Ten Days In': 'Ten Days In',
  'Ten Days In: line': 'Practice on 10 different days',
  // Practice on 25 days. A regular is somebody who comes often, whom
  // everybody there knows.
  Regular: 'Regular',
  'Regular: line': 'Practice on 25 different days',
  // Seven days in a row.
  'Week Runner': 'Week Runner',
  'Week Runner: line': 'Practice on 7 days in a row',
  // Fourteen days in a row: a fortnight is two weeks.
  Fortnight: 'Fortnight',
  'Fortnight: line': 'Keep a 14-day streak',
  // Ten runs of any kind. The name says notes, and it is runs that count.
  '10 Notes': '10 Notes',
  '10 Notes: line': 'Complete 10 practice sessions',
  // Fifty runs of any kind.
  '50 Sessions': '50 Sessions',
  '50 Sessions: line': 'Complete 50 practice sessions',
  // Ten runs with a score of 80 or more: somebody to count on.
  Dependable: 'Dependable',
  'Dependable: line': 'Score 80% or better on 10 runs',
  // A thousand notes sung on their pitch, over all the runs.
  'Thousand Notes': 'Thousand Notes',
  'Thousand Notes: line': 'Sing 1000 notes on target',
  // Fifteen melodies and exercises sung, each counted once. A repertoire is
  // all that a singer knows how to sing: this one is wide, and the one of
  // fifty is deep.
  'Wide Repertoire': 'Wide Repertoire',
  'Wide Repertoire: line': 'Practice 15 different melodies or drills',
  // A run of each of the four kinds. A well rounded person is good at a bit
  // of everything.
  'Well Rounded': 'Well Rounded',
  'Well Rounded: line':
    'Practice all four ways: a session, a drill, a challenge and a Legend',
  // One run with a score of 100.
  'Perfect Run': 'Perfect Run',
  'Perfect Run: line': 'Get 100% accuracy on a run',
  // Twenty-five exercises.
  'Drill Habit': 'Drill Habit',
  'Drill Habit: line': 'Finish 25 exercise drills',
  // Ten challenges, on whatever days: not a streak of days.
  'Challenge Streak': 'Challenge Streak',
  'Challenge Streak: line': 'Complete 10 challenges',
  // Five goes at a Legend. A regular, as above.
  'Legend Regular': 'Legend Regular',
  'Legend Regular: line': 'Take on a Legend 5 times',
  // Two weeks of the Ascent: two weeks higher.
  'Two Weeks Up': 'Two Weeks Up',
  'Two Weeks Up: line': 'Finish 2 weeks of the Ascent',
  // One karaoke playlist sung through, as an evening out.
  'Playlist Night': 'Playlist Night',
  'Playlist Night: line': 'Sing a karaoke playlist start to finish',
  // Ten karaoke songs sung to their end.
  'Ten Songs Sung': 'Ten Songs Sung',
  'Ten Songs Sung: line': 'Sing 10 karaoke songs',
  // Five songs split into their parts. The band that plays behind a singer.
  'Backing Band': 'Backing Band',
  'Backing Band: line': 'Split 5 songs into stems',
  // Five melodies written.
  Songwriter: 'Songwriter',
  'Songwriter: line': 'Write 5 melodies of your own',
  // Practice before eight in the morning, on five days. An early bird is
  // somebody who is up early.
  'Early Bird': 'Early Bird',
  'Early Bird: line': 'Practice before 8am on 5 days',
  // Practice after ten at night, on five days. A night owl is somebody who
  // stays up late.
  'Night Owl': 'Night Owl',
  'Night Owl: line': 'Practice after 10pm on 5 days',
  // Practice on five Saturdays or Sundays.
  'Weekend Voice': 'Weekend Voice',
  'Weekend Voice: line': 'Practice on 5 weekend days',
  // Three runs in one day. The name says two, and it takes three.
  'Double Session': 'Double Session',
  'Double Session: line': 'Finish 3 runs in a single day',
  // The voice measured five times, one after another as pages of a diary.
  'Voice Diary': 'Voice Diary',
  'Voice Diary: line': 'Measure your voice 5 times',
  // Five singers followed: a small circle of friends.
  'Small Circle': 'Small Circle',
  'Small Circle: line': 'Follow 5 singers',

  // ── Mastery: the long haul ──
  // A hundred runs of any kind. A century is a hundred of anything, as a
  // cricketer's runs.
  Century: 'Century',
  'Century: line': 'Complete 100 practice sessions',
  // Practice on fifty days, then on a hundred, not in a row.
  'Fifty Days': 'Fifty Days',
  'Fifty Days: line': 'Practice on 50 different days',
  'Hundred Days': 'Hundred Days',
  'Hundred Days: line': 'Practice on 100 different days',
  // Thirty days in a row, with none missed.
  'Month Unbroken': 'Month Unbroken',
  'Month Unbroken: line': 'Keep a 30-day streak',
  // Ninety days in a row: a season of the year.
  'Season Unbroken': 'Season Unbroken',
  'Season Unbroken: line': 'Keep a 90-day streak',
  // Ten thousand notes sung on their pitch, over all the runs.
  'Ten Thousand Notes': 'Ten Thousand Notes',
  'Ten Thousand Notes: line': 'Sing 10000 notes on target',
  // Fifty runs with a score of 80 or more.
  Consistent: 'Consistent',
  'Consistent: line': 'Score 80% or better on 50 runs',
  // Ten runs with a score of 95 or more: not a spot on them.
  Immaculate: 'Immaculate',
  'Immaculate: line': 'Score 95% or better on 10 runs',
  // Fifty melodies and exercises sung, each counted once.
  'Deep Repertoire': 'Deep Repertoire',
  'Deep Repertoire: line': 'Practice 50 different melodies or drills',
  // A hundred exercises.
  'Drill Master': 'Drill Master',
  'Drill Master: line': 'Finish 100 exercise drills',
  // Thirty challenges.
  'Challenge Master': 'Challenge Master',
  'Challenge Master: line': 'Complete 30 challenges',
  // Twenty goes at a Legend: the one who keeps it alive.
  'Legend Keeper': 'Legend Keeper',
  'Legend Keeper: line': 'Take on a Legend 20 times',
  // Six weeks of the Ascent finished: the top of the mountain.
  Summit: 'Summit',
  'Summit: line': 'Finish every week of the Ascent',
  // Fifty karaoke songs sung to their end. The headliner is the artist
  // whose name is at the top of a concert's poster.
  Headliner: 'Headliner',
  'Headliner: line': 'Sing 50 karaoke songs',
  // Twenty-five songs split into their parts, as a studio produces a whole
  // album.
  'Full Production': 'Full Production',
  'Full Production: line': 'Split 25 songs into stems',
  // Twenty melodies written. A prolific writer is one who writes a lot.
  Prolific: 'Prolific',
  'Prolific: line': 'Write 20 melodies of your own',
  // Ten badges earned, then twenty: a collection, and all of it.
  Collector: 'Collector',
  'Collector: line': 'Earn 10 badges',
  'Full Set': 'Full Set',
  'Full Set: line': 'Earn 20 badges',
} as const

export type AchievementsMessages = typeof EN

/** The English on its own, for the table that is read by it (mark-table.ts). */
export const ACHIEVEMENTS_ENGLISH: AchievementsMessages = EN

/**
 * A name has 18 characters and a line 115, for the reasons badges.messages.ts
 * gives over its own. Beside its points in the cabinet, a name has 222 px of
 * Inter 900 at 15 px (7.76 px a character) and wraps past 28.
 */
const NAME = 18
const LINE = 115

const BUDGETS = Object.fromEntries(
  Object.keys(EN).map((key) => [key, key.endsWith(': line') ? LINE : NAME]),
)

export const ACHIEVEMENTS = /* @__PURE__ */ defineCopy(
  'i18n:achievements',
  EN,
  {
    es: () => import('./achievements.messages.es'),
    de: () => import('./achievements.messages.de'),
    fr: () => import('./achievements.messages.fr'),
    it: () => import('./achievements.messages.it'),
    hr: () => import('./achievements.messages.hr'),
  },
  { budgets: BUDGETS },
)
