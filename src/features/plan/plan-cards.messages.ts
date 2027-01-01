// ============================================================
// The plan's cards, the messages: where each goes, what to do there and why
// ============================================================
//
// TRANSLATOR NOTE. Merc, the website's mascot, asks somebody new four short
// questions and lays out a plan from the answers (plan-answers.messages.ts
// has both the answers and his replies). The plan is a headline and up to
// three cards, each a large button that opens one room of the website:
//
//   small, in capitals   the kind of card and the room: "Start here · Sing"
//   large                the card's title: the first thing to do there
//   under it             why: a sentence or two, often with what the person
//                        answered handed back to them
//   small tags           the answers that led to the card
//
// Home shows the first two lines of each card for a week (HomePlanCard), and
// after a tour the plan's next card is offered by its room and its title. So
// a title has to be clear without its reason.
//
// A reason is made of whole sentences that code sets one after another, with
// a space between. No name is ever put into a sentence here: where one
// changes with the instrument, the sentence stands whole for each.
//
//   The Ascent    a guided path of seven weeks, a climb as up a mountain. It
//                 has a name in every language: `ascent` in
//                 src/features/path/ascent-card.messages.ts
//   Progress,     pages, named in src/lib/tab-names.messages.ts. Home keeps
//   Home, Jam     the streak, and in Jam one sings with a friend, each at
//                 their own computer
//   Ear Path      a row of small lamps in the Ear Lab, lit one after another
//                 (`title` in src/lib/ear/path.messages.ts)
//   regulation    the day's short round of listening in the Ear Lab, as a
//                 clock is regulated a little each day (the same file has it)
//   drill         one short exercise
//   take          one recording of the voice, which can be heard again
//   Ear Lab, Mercury Index, Karaoke Night, Guitar Night, Piano Night and Merc
//   are names, in English in every language. A lesson's title ("What is a
//   note?") stays in English as well, as its film is

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Over a card's title ──
  // The kind of card, before a dot and the room's name. `start` is the first
  // card, and is also on the large button that opens it. `after` is what
  // comes when the first one is done. `learn` leads to a lesson and the
  // like, and `play` to a stage with a band.
  start: 'Start here',
  after: 'Then',
  learn: 'Learn',
  play: 'Play',
  // After the dot, where a card has its own name for the place: the page to
  // sing on; the Ascent, by the same name as everywhere (the top of this file
  // says where it stands); and a lesson by its number.
  sing: 'Sing',
  ascent: 'The Ascent',
  lesson: 'Lesson {n}',

  // ── The headline ──
  // Large, over the cards: the answer to the first question, and then what it
  // is all for, in another color. `{goal}` is one of the lines below: put it
  // where your sentence has it. `none` is for a question left out.
  headline: select({
    singing: 'Singing, {goal}',
    guitar: 'Guitar, {goal}',
    piano: 'Piano, {goal}',
    ear: 'Ear training, {goal}',
    everything: 'A bit of everything, {goal}',
    none: 'Your plan, {goal}',
  }),
  // The answer to the second question. The second five belong to ear
  // training.
  goal: select({
    song: 'for the song you love',
    together: 'with other people',
    audition: 'for the audition',
    basics: 'from the basics up',
    fun: 'for the fun of it',
    tune: 'for singing in tune',
    intervals: 'for intervals and chords',
    exam: 'for the exam',
    by_ear: 'for playing by ear',
    curious: 'out of curiosity',
    none: 'starting today',
  }),

  // ── What the person said ──
  // The first sentence of a reason: the answer to the third question, handed
  // back. The card's own sentence follows it.
  said: select({
    time: 'You said finding the time is the hard part.',
    progress: "You said telling if you're getting better is the hard part.",
    what: 'You said knowing what to practice is the hard part.',
    tune: "You said hearing if you're in tune is the hard part.",
    tempo: 'You said keeping time is the hard part.',
    difference: 'You said hearing the difference is the hard part.',
    setup: 'You said setting up is the hard part.',
    shy: 'You said you feel shy about your voice.',
    alone: 'You said practicing alone is the hard part.',
  }),
  // The same from the second question, before a sentence about a song.
  towardSong: "You're working toward a song you love.",

  // ── The first card, for the voice ──
  // Each title with the sentence under it. In this order they answer: no
  // time; no way to tell if it gets better; not knowing what to practice; not
  // hearing if it is in tune; setting up; feeling shy; and no answer.
  session: "Start today's session",
  sessionWhy:
    "Today's session is one short guided workout, and Home keeps your streak.",
  oneTake: 'One take, then see it in Progress',
  // The line is a chart's. It stands under other cards of the voice as well.
  oneTakeWhy: 'Every take lands in Progress, so you can watch the line move.',
  climb: "Start this week's climb",
  climbWhy: 'The Ascent sets out each week, so you only have to start.',
  // A line that draws the pitch of the voice while one sings.
  pitchLine: 'Sing and watch the pitch line',
  pitchLineWhy: 'The line shows your pitch against the note while you sing.',
  tapAndSing: 'Tap, sing, done',
  tapAndSingWhy: 'Sing needs your mic and one tap.',
  // Under it stands `shyReply` of plan-answers.messages.ts.
  onlyYou: 'Sing where only you can hear',
  oneNote: 'Sing one note, see the line',
  oneNoteWhy: 'Start where you can hear yourself.',

  // ── The first card, for the guitar and the piano ──
  // Titles: on the guitar's page, on the piano's, where notes fall onto the
  // keys, and on both.
  playAlong: 'Play one song along',
  fallingNotes: 'One song, falling notes',
  loadSong: 'Load a song and play',
  // Under the first two: to whoever has no time, and to whoever gave no
  // answer. Then under the last one.
  oneSongWhy: 'One song is a whole session.',
  likeWhy: 'Start with one song you like.',
  loadSongWhy: "Load a song and play. That's the setup.",
  // The stages. The first title has two reasons: to whoever cannot tell if it
  // gets better, and to whoever finds it hard to keep time. The second is for
  // whoever practices alone.
  songThrough: 'Play a song through, see the score',
  scoresSongs: select({
    guitar: 'Guitar Night scores every song you play through.',
    piano: 'Piano Night scores every song you play through.',
  }),
  playsWithYou: select({
    guitar: 'Guitar Night plays the band with you and scores the song.',
    piano: 'Piano Night plays the band with you and scores the song.',
  }),
  backingBand: 'A song with its backing band',
  bandBehind: select({
    guitar: 'Guitar Night puts a band behind you.',
    piano: 'Piano Night puts a band behind you.',
  }),

  // ── The first card, for the ear ──
  // All in the Ear Lab. To whoever has no time; cannot tell if it gets
  // better; does not know what to practice; does not hear the difference;
  // finds it hard to set up; practices alone; or gave no answer, who reads
  // `oneDrill` with the last line.
  regulation: "Today's regulation",
  regulationWhy: "One short round a day: today's regulation.",
  index: 'Your Mercury Index',
  indexWhy:
    'Ear Lab gives your ear one number, the Mercury Index, so you can watch it move.',
  earPath: 'Follow the Ear Path',
  earPathWhy:
    'The Ear Path puts the drills in order, so you only have to start.',
  oneDrill: 'One drill',
  // "That" is the difference the person said they do not hear.
  oneDrillWhy: 'One drill trains exactly that.',
  drillOneTap: 'One drill, one tap',
  drillOneTapWhy: 'A drill starts with one tap.',
  shortDrill: 'One short drill',
  shortDrillWhy: 'Start with one short drill.',
  firstDrillWhy: 'Start with one drill and see what you hear.',

  // ── The first card, from the voiceprint ──
  // The website has listened to the voice for a moment before the questions,
  // and made a voiceprint of it (src/lib/voiceprint.messages.ts). Its tag on
  // the card, and a title: the week of the Ascent that stretches the range.
  // The reason is First Light's, the page that listened.
  voiceprint: 'Your voiceprint',
  rangeWeek: 'Range week',

  // ── The first card, for a singer with a song in mind ──
  // A verse in Karaoke Night, before the card that would have come first.
  // `towardSong` or what the voiceprint found stands before the sentence.
  firstVerse: 'Sing your first verse',
  firstVerseWhy: 'One verse, then your score.',

  // ── Learn ──
  // Under a lesson's English title. Lesson 1, to somebody new to it; to
  // whoever learns from videos; and to whoever wants strong basics. Then
  // lesson 2, to whoever plays.
  firstNoteWhy: "You're just starting, so start at the first note.",
  filmsWhy:
    'You learn from video lessons. Ours are short films with Merc, and the first one starts at the first note.',
  lessonBasicsWhy: 'You want strong basics. Lesson 1 starts at the first note.',
  twelveNotesWhy:
    'The notes every instrument shares, in one short film with Merc.',
  // The Ascent: to whoever does not know what to practice, and to whoever
  // plays and wants strong basics ("them" are the basics).
  thisWeek: "This week's climb",
  thisWeekWhatWhy:
    'You said knowing what to practice is hard. The Ascent sets out each week.',
  thisWeekBasicsWhy:
    'You want strong basics. The Ascent builds them a week at a time.',
  // A page that keeps takes of the voice ("them" is the teacher).
  keepTake: 'Keep a take for your teacher',
  keepTakeWhy:
    'You have a teacher. Keep takes to play them at your next lesson.',

  // ── Play ──
  withFriend: 'Sing with a friend',
  withFriendWhy:
    'You want to sing with other people. Jam is for singing with a friend.',
  // Karaoke Night: before a performance ("it" is what will be performed),
  // for a song, and for the fun of it. The last one's reason is `body` in
  // src/lib/launch-gift.messages.ts.
  rehearse: 'Rehearse it, scored',
  rehearseWhy:
    'You have a performance coming. Rehearse it with the band and see how you score.',
  yourSong: 'Your song, scored',
  yourSongWhy: 'Karaoke Night scores every note you sing.',
  singAlong: 'Sing along, scored',
  // Guitar Night and Piano Night: before a performance. Otherwise the title
  // is `backingBand`, for a song and for the fun of it.
  rehearseBand: 'Rehearse with the band',
  rehearseBandWhy:
    'You have a performance coming. Rehearse with the band and see your score.',
  givesBand: select({
    guitar: 'Guitar Night gives each song its band.',
    piano: 'Piano Night gives each song its band.',
  }),
  bandAndScore: select({
    guitar: 'Guitar Night puts a band behind you and scores the song.',
    piano: 'Piano Night puts a band behind you and scores the song.',
  }),

  // ── The switch under the cards ──
  // It leaves only the pages of one instrument in the website's menu.
  onlyMenu: select({
    singing: 'Show only singing in the menu',
    guitar: 'Show only guitar in the menu',
    piano: 'Show only piano in the menu',
  }),
} as const

export type PlanCardsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844: every one of 24 texts of its length stands in it, half of them English
 * and half Spanish.
 *
 *   start         over the first card: 300 px of Inter 600 capitals at 11 px,
 *                 less "Karaoke Night", the longest name after the dot. On
 *                 the large button it has 28
 *   after, learn, play
 *                 over a small card: 204 px, less "Hear Yourself" or "Karaoke
 *                 Night". A longer word puts the name on a second line
 *   sing, ascent, lesson
 *                 the name after the dot, with seven letters before it
 *   headline, goal
 *                 three lines of 326 px, Outfit 600 at 31 px: 58 characters
 *                 for the two together. `{goal}` is counted as it is written
 *
 * The titles, the reasons and the switch's line have no limit: they wrap, and
 * the card grows.
 */
const BUDGETS = {
  start: 18,
  after: 7,
  learn: 7,
  play: 7,
  sing: 12,
  ascent: 12,
  lesson: 12,
  headline: 32,
  goal: 32,
} as const

export const PLAN_CARDS = /* @__PURE__ */ defineCopy(
  'i18n:plan-cards',
  EN,
  {},
  { budgets: BUDGETS },
)
