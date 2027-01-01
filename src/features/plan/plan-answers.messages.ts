// ============================================================
// The plan's answers, and what Merc says to each, the messages
// ============================================================
//
// TRANSLATOR NOTE. Merc is the website's mascot, and his name stays in
// English. He asks somebody new four short questions, one to a screen, each
// answered with a tap, and lays out a plan from the answers: up to three rooms
// to go to, and what to do in each. He stands over the questions with one line
// in text: a word as each question opens, and then his reply to the answer
// that was tapped.
//
// An answer is in the words of whoever taps it ("I" is the singer), and a
// reply is Merc's ("I" is Merc, "we" are the two of them). Each reply stands
// right after its answer here: read the two together. Many begin with "Then",
// as in "if that is so, then ...". Keep a reply short, and as it is said.
//
// An answer is read a second time on the plan, where it is a small tag on
// each card it led to, without its question. So it has to be clear alone.
//
// The questions are in plan-screens.messages.ts, and the plan's cards in
// plan-cards.messages.ts.
//
//   take          one recording of the voice, which can be heard again
//   Progress      a page of the website, named in src/lib/tab-names.messages.ts
//   Karaoke Night, Guitar Night and Piano Night are names, in English in
//   every language: stages where one sings or plays to a band and gets a score

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── As a screen opens ──
  // Over the first question. It is also on Home's card, over a button that
  // opens the questions.
  askFirst: "Four quick questions, then I'll make you a plan.",
  // The same, to somebody who knew the website before it had plans. A tap is
  // an answer: there are four.
  askFirstAgain: "New in Mercury Pitch: four taps and I'll show you what fits.",
  // Over the other three.
  askSecond: 'Next one.',
  askThird: 'Tell me what gets in the way.',
  askFourth: 'Last one.',
  // Over the plan, when it is made.
  planMade: "Here's where I'd start.",

  // ── The first question: what do you want to work on most? ──
  // Four cards, a picture with the word under it, and a fifth answer across
  // the foot. The plan's headline begins with the same words (`headline` in
  // plan-cards.messages.ts).
  singing: 'Singing',
  singingReply: "Singing it is. I'll start you where you can hear yourself.",
  guitar: 'Guitar',
  // The page's songs, which play while one plays along.
  guitarReply: "Guitar. I'll show you the play-along.",
  piano: 'Piano',
  // The page's songs again: each note falls onto its key.
  pianoReply: "Piano. I'll show you the falling notes.",
  ear: 'Ear training',
  earReply: 'Ears first. That helps everything else.',
  everything: 'A bit of everything',
  everythingReply: "A bit of everything. We'll start with your voice.",

  // ── The second question: what are you working toward? ──
  song: 'A song I love',
  songReply: "Then we'll work toward that song.",
  // To a singer, and to whoever plays the guitar or the piano. The reply is
  // the same to both.
  singTogether: 'Singing with other people',
  playTogether: 'Playing with other people',
  togetherReply: "Then we'll get you ready for that.",
  audition: 'A performance or audition',
  auditionReply: "Then we'll rehearse it and keep your takes.",
  basics: 'Strong basics',
  basicsReply: 'Basics first, then songs.',
  fun: 'Just for fun',
  funReply: 'Fun it is. Songs first.',
  // The five for whoever chose ear training.
  inTune: 'Singing in tune',
  inTuneReply: 'Hearing a note right is half of singing it.',
  intervals: 'Hearing intervals and chords',
  intervalsReply: 'Intervals first, then chords.',
  exam: 'A music exam or course',
  examReply: 'Then a little every day, so it sticks.',
  byEar: 'Playing by ear',
  byEarReply: 'That starts with hearing where a note goes.',
  curious: 'Just curious',
  curiousReply: "Good. Let's find out what you can hear.",

  // ── The third question: what's the hardest part right now? ──
  // One or two of these. Where a reply has cases, they go by the first
  // answer: `singing` is also for a bit of everything and for no answer, and
  // `playing` is for the guitar and the piano.
  time: 'Finding the time',
  timeReply: 'Then short sessions, one a day.',
  better: "Telling if I'm getting better",
  betterReply: select({
    singing: "Then you'll see every take in Progress.",
    playing: "Then we'll keep score, song by song.",
    // The number is the Mercury Index.
    ear: 'Then you get one number to watch.',
  }),
  what: 'Knowing what to practice',
  whatReply: "Then I'll tell you what's next.",
  // To a singer alone, for the ear alone, and to whoever plays.
  onPitch: "Hearing if I'm in tune",
  onPitchReply: "Then you'll see your pitch while you sing.",
  difference: 'Hearing the difference',
  differenceReply: "Then we'll train exactly that.",
  tempo: 'Keeping time with the music',
  tempoReply: "Then you'll play along with the song itself.",
  setup: 'Setting up before I can start',
  setupReply: select({
    singing: "Then it's one tap. Just the mic.",
    playing: "Then it's one song, one tap.",
    ear: "Then it's one drill, one tap.",
  }),
  // To a singer. The reply is also the last line of the card it leads to. It
  // is the website's promise about a voice, and each glossary has the
  // sentence: say nothing of where the sound goes.
  shy: 'Feeling shy about my voice',
  shyReply: 'Only you can hear you.',
  // To everybody else, in the same place.
  alone: 'Practicing alone',
  aloneReply: select({
    playing: "Then you'll have a band behind you.",
    ear: "Then we'll go one drill at a time.",
  }),
  // Opens a line to type in.
  other: 'Something else',
  otherReply: 'Tell me in a few words.',

  // ── The fourth question: what did you use the last time you practiced? ──
  // As many of these as are true.
  video: 'A video lesson',
  videoReply: "Our lessons are short films, and I'm in them.",
  teacher: 'A teacher',
  teacherReply: 'Good. Keep takes to play your teacher.',
  // Opens a line for the app's name.
  app: 'Another app',
  appReply: 'Which one? It helps us.',
  // To a singer, to whoever plays, and to everybody else.
  along: select({
    sang: 'I sang along to songs',
    played: 'I played along to songs',
    either: 'I sang or played along to songs',
  }),
  alongReply: select({
    karaoke: "Then you'll like Karaoke Night.",
    guitar: "Then you'll like Guitar Night.",
    piano: "Then you'll like Piano Night.",
    ear: 'Good. Songs train ears too.',
  }),
  // The last answer takes the others away. The reply names the first lesson,
  // which is called "What is a note?", or the second, "Twelve notes", to
  // whoever plays.
  starting: "Nothing yet, I'm just starting",
  startingReply: select({
    singing: 'Then we start with what a note is.',
    playing: 'Then we start with the twelve notes.',
  }),
} as const

export type PlanAnswersMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844: every one of 24 texts of its length stands in it, half of them English
 * and half Spanish.
 *
 *   singing, guitar, piano
 *                one word at the foot of its picture, Outfit 600 at 19 px. On
 *                a phone of 320 px it has 98 px, and the picture's edge cuts
 *                a longer word off. At 390 it has room for 12 letters
 *   ear          the same, on two lines of 133 px. A word of it with more
 *                than eight letters wants a soft hyphen for the narrow phone
 *   everything   one line in its button: 281 px of Inter 500 at 15 px
 *   the rest     what Merc says: two lines of 262 px, Inter 400 at 14.5 px.
 *                The answers stand under it, and with a third line they would
 *                move away from the finger that taps one
 *
 * The other answers have no limit. A row holds 31 characters on one line and
 * grows by 7 px for a second, and the tag on a small card wraps after 28.
 */
const BUDGETS = {
  askFirst: 64,
  askFirstAgain: 64,
  askSecond: 64,
  askThird: 64,
  askFourth: 64,
  planMade: 64,
  singing: 8,
  singingReply: 64,
  guitar: 8,
  guitarReply: 64,
  piano: 8,
  pianoReply: 64,
  ear: 23,
  earReply: 64,
  everything: 36,
  everythingReply: 64,
  songReply: 64,
  togetherReply: 64,
  auditionReply: 64,
  basicsReply: 64,
  funReply: 64,
  inTuneReply: 64,
  intervalsReply: 64,
  examReply: 64,
  byEarReply: 64,
  curiousReply: 64,
  timeReply: 64,
  betterReply: 64,
  whatReply: 64,
  onPitchReply: 64,
  differenceReply: 64,
  tempoReply: 64,
  setupReply: 64,
  shyReply: 64,
  aloneReply: 64,
  otherReply: 64,
  videoReply: 64,
  teacherReply: 64,
  appReply: 64,
  alongReply: 64,
  startingReply: 64,
} as const

export const PLAN_ANSWERS = /* @__PURE__ */ defineCopy(
  'i18n:plan-answers',
  EN,
  {},
  { budgets: BUDGETS },
)
