// ============================================================
// The Ear Quiz, the messages: the start, the three rounds, the result
// ============================================================
//
// TRANSLATOR NOTE. A three-minute listening quiz for people who have never
// opened the app, often sent to them by somebody they know.
//
//   a round     one kind of question, asked several times. There are three:
//               two tones (which is higher), six clicks (which is off the
//               beat), a tune played twice (which note moved)
//   an ear      how well somebody hears, as three numbers. "Beat this ear"
//               means: score better than the person who sent the link
//   the ear's   a playful name for the round somebody was best at. `cat` is
//   name        for an ear that found every round hard: a cat hears fine and
//               ignores it. Fond, never an insult
//   a piano     from one key to the very next, black ones included: the quiz's
//   step        plain unit for pitch
//   cents       hundredths of a piano step, and nothing to do with money
//   ms          milliseconds. Never translated
//
// Merc and Ear Lab are names, kept in English.
// Merc says `getsHarder`, `ready`, `ask`, `held`, the verdicts, `nextUp` and
// `match` in a speech bubble, where a verdict's lines stand one under the
// other: "Yes, the second." / "By about 1/8 of a piano step." / "4 in a row"

import { defineCopy, plural, select } from '@/lib/i18n/copy'

// `\u00a0` is a space that no line breaks at: a number stays with its unit.

const EN = {
  brand: 'MercuryPitch',
  // After it, at the top of the start and the result: the quiz's own name.
  name: 'Ear Quiz',

  // ── The start ──
  title: 'How sharp is your ear?',
  lede: "26 short sounds, one question about each. Find out whose ear you have: a piano tuner's, a drummer's or a mockingbird's.",
  start: 'Start the quiz',
  practical:
    'Sound on, headphones if you have them. About 3\u00a0minutes, free, no\u00a0account.',
  // In its place, after a tap on Start, where a browser cannot make a sound.
  soundless: "This browser cannot make the quiz's sounds. Try another one.",
  getsHarder: 'It gets harder until you miss. Everybody does.',
  // In the drawing on the first screen, whose two tones close in on each
  // other. Here and below a half is a text of its own: people say it in words
  // (`medio semitono`), and the other parts as a fraction.
  apart: select({ whole: 'One piano step', half: '1/2 of a piano step' }),
  apartBy: plural({ other: '1/{n} of a piano step' }),
  roundsTitle: 'Three rounds',
  // The rounds' names, and what each asks.
  roundName: select({
    tones: 'Two tones',
    clicks: 'Six clicks',
    tune: 'A tune, twice',
  }),
  roundAsks: select({
    tones: 'Which is higher?',
    clicks: 'Which is off the beat?',
    tune: 'Which note moved?',
  }),

  // ── The start, from somebody's link ──
  challengeTitle: 'Can you beat this ear?',
  challengeLede:
    'It belongs to whoever sent you the link. Play the same three rounds, and win more of them than they do.',
  // That ear's name stands over its three readings (`cardName`).
  challengeStart: 'Take it on',

  // ── A round ──
  roundOf: 'Round {n} of 3',
  // The row of lamps over the stage, one per question, to a screen reader.
  questionOf: 'Question {n} of {all}',
  leave: 'Leave the quiz',
  // While the first question of a round is about to sound.
  ready: select({
    tones: 'Two tones. Tap the higher one.',
    clicks: 'Six clicks. One of the last four comes early or late.',
    tune: 'A tune, then the same tune with one note moved.',
  }),
  // While the tune plays, and while it plays again.
  tuneFirst: 'Here is the tune.',
  tuneSecond: 'Again, with one note moved.',
  ask: select({
    tones: 'Which tone is higher?',
    clicks: 'Which of the last four is off the beat?',
    tune: 'Which note moved?',
  }),
  // The pads of the first round. The others carry numbers.
  first: 'First',
  second: 'Second',
  // A numbered pad, to a screen reader.
  clickPad: 'Click {n}',
  notePad: 'Note {n}',
  yourPick: 'Your pick',
  theAnswer: 'The answer',
  hearAgain: 'Hear it again',
  // When a call or another app has taken the sound in the middle of a
  // question. The words in quotes are the button's, `hearAgain`.
  held: 'No sound is coming out. Tap “Hear it again”.',

  // The verdict: which it was, for a right answer and a wrong one.
  rightTone: select({ first: 'Yes, the first.', second: 'Yes, the second.' }),
  wrongTone: select({
    first: 'It was the first.',
    second: 'It was the second.',
  }),
  rightClick: 'Yes, click {n}.',
  wrongClick: 'It was click {n}.',
  rightNote: 'Yes, note {n}.',
  wrongNote: 'It was note {n}.',
  // And by how much the higher tone was higher. `exact` is the quiz's first
  // question, and says what a piano step is.
  higherBy: select({
    exact: 'By one piano step: one key to the next.',
    one: 'By about one piano step.',
    two: 'By about two piano steps.',
    half: 'By about 1/2 of a piano step.',
  }),
  higherByPart: plural({ other: 'By about 1/{n} of a piano step.' }),
  clickCame: select({
    early: 'It came {ms} ms early.',
    late: 'It came {ms} ms late.',
  }),
  noteWent: select({ up: 'It moved up.', down: 'It moved down.' }),
  streak: '{n} in a row',
  // Under the verdict of the quiz's first wrong answer.
  firstMiss: 'First miss. Everybody gets one.',

  // ── A reading ──
  readingName: select({ tones: 'Pitch', clicks: 'Timing', tune: 'Tunes' }),
  cents: plural({ one: '{n} cent', other: '{n} cents' }),
  ms: '{n} ms',
  notes: plural({ one: '{n} note', other: '{n} notes' }),
  // Fewer than the shortest tune the quiz asks: on its own, and after "You"
  // or "Them".
  noTune: 'Under 3 notes',
  noTuneOf: 'under 3 notes',
  about: 'About {value}',
  // For an ear that missed even the widest gap the quiz asks.
  orMore: '{value} or more',
  // Beside the shaded part of the drawing, with what the unit is. {low} is a
  // bare number and {high} has its unit: "between 7 and 40 cents".
  band: select({
    tones:
      'Most likely between {low} and {high}. A piano step, one key to the next, is 100\u00a0cents.',
    clicks:
      'Most likely between {low} and {high}. A film frame lasts 42\u00a0ms.',
  }),
  // The same where the band runs past the widest gap asked: {low} has its
  // unit here, "115 ms or more".
  bandOrMore: select({
    tones:
      'Most likely {low} or more. A piano step, one key to the next, is 100\u00a0cents.',
    clicks: 'Most likely {low} or more. A film frame lasts 42\u00a0ms.',
  }),
  // The two ends of the drawing.
  easy: select({ tones: 'Wide gap', clicks: 'Big slip' }),
  hard: select({ tones: 'Tiny gap', clicks: 'Tiny slip' }),
  // What an ear does, large, after the reading's name ("Pitch"): the player's
  // own, on the page, and with "They" the ear of whoever sent the link, or
  // the one on a card.
  pitchYou: plural({ other: 'You hear gaps down to 1/{n} of a piano step' }),
  pitchThey: plural({ other: 'Hears gaps down to 1/{n} of a piano step' }),
  pitchWideYou: select({
    half: 'You hear gaps down to 1/2 of a piano step',
    whole: 'You hear gaps of about one piano step',
    wider: 'You hear gaps wider than a piano step',
  }),
  pitchWideThey: select({
    half: 'Hears gaps down to 1/2 of a piano step',
    whole: 'Hears gaps of about one piano step',
    wider: 'Hears gaps wider than a piano step',
  }),
  timingYou: plural({
    other: 'You catch a click {n} thousandths of a second off the beat',
  }),
  timingThey: plural({
    other: 'Catches a click {n} thousandths of a second off the beat',
  }),
  // For an ear that missed even the widest slip the quiz asks.
  timingFarYou: 'You catch a click that is far off the beat',
  timingFarThey: 'Catches a click that is far off the beat',
  tuneYou: 'You remember a tune as long as {song}',
  tuneThey: 'Remembers a tune as long as {song}',
  // For an ear that never caught even the shortest tune, three notes.
  noTuneYou: 'You have yet to catch a three-note tune',
  noTuneThey: 'Has yet to catch a three-note tune',
  // {song} by its number of notes, in quotes: the opening words of a tune
  // everybody knows, one syllable a note, all in the public domain. A
  // translation picks songs of its own.
  song: select({
    '3': '“Three blind mice”',
    '4': '“Here comes the bride”',
    '5': '“Row, row, row your boat”',
    '6': '“Happy birthday to you”',
    '7': '“Mary had a little lamb”',
    '8': '“We wish you a merry Christmas”',
    '9': '“My Bonnie lies over the ocean”',
  }),
  // In a match, the two ears' marks on one drawing.
  you: 'You {value}',
  them: 'Them {value}',
  // Whose round it was, beside its name.
  roundWon: select({ you: 'Your round', them: 'Their round', even: 'A draw' }),

  // ── Between rounds ──
  nextUp: select({
    clicks: 'Next, six clicks. One of the last four comes early or late.',
    tune: 'Last round. A tune plays twice, and one note moves the second time.',
  }),
  startRound: 'Start round {n}',

  // ── The result ──
  // The largest words of the page, in two lines: `\n` is where the second
  // starts. The first is a short one, and Merc stands at the end of it.
  earName: select({
    tuner: "You have a\npiano tuner's ear",
    drummer: "You have a\ndrummer's ear",
    mockingbird: "You have a\nmockingbird's ear",
    bandleader: "You have a\nbandleader's ear",
    cat: "You have a\ncat's ear",
  }),
  // The same on the card somebody is sent, and where their link opens.
  cardName: select({
    tuner: "A piano tuner's ear",
    drummer: "A drummer's ear",
    mockingbird: "A mockingbird's ear",
    bandleader: "A bandleader's ear",
    cat: "A cat's ear",
  }),
  earWhy: select({
    tuner:
      "Pitch was your strongest round. You're the one who notices when a single string has slipped.",
    drummer:
      "Timing was your strongest round. You're the one who notices when the band starts to rush.",
    mockingbird:
      "Tunes were your strongest round. You're the one who still has the chorus after one listen.",
    bandleader:
      "Pitch, timing and tunes came out level. You're the one who hears the whole band at once.",
    cat: 'All three rounds got hard early. Cats hear plenty too, and let most of it go by.',
  }),
  match: select({
    win: 'You win, {you} to {them}.',
    lose: 'They win, {them} to {you}.',
    draw: 'A draw, {you} to {them}.',
  }),
  // Under that, when the readings are too close for the quiz to be sure.
  rematch: 'It was close. A rematch could go the other way.',
  // The picture of the card, to a screen reader.
  cardAlt: 'Your card, with your three readings on it.',
  share: 'Share my card',
  copyLink: 'Copy link',
  linkDoes: 'Whoever opens your link plays against your ear.',
  linkCopied: 'Link copied. Send it to somebody with ears.',
  // The link itself stands under this, to be copied by hand.
  linkFailed: 'This browser did not let the link be copied. Here it is:',
  playAgain: 'Play again',
  // The share sheet's title, and its message about the round that went best.
  shareTitle: 'My ear',
  shareTones: plural({
    other:
      'I can hear two notes 1/{n} of a piano step apart. Can you beat my ear? {link}',
  }),
  shareClicks: plural({
    other:
      'I can hear a click {n} thousandths of a second off the beat. Can you beat my ear? {link}',
  }),
  shareTune: plural({
    other:
      'I caught one changed note in a tune of {n} notes. Can you beat my ear? {link}',
  }),
  // For an ear that found every round hard.
  shareCat:
    "I have a cat's ear. It heard plenty and let most of it go by. Can you beat it? {link}",

  // ── The way into the app ──
  // The round with the most room left, and the Ear Lab's drill for it. The
  // second title is for an ear whose three rounds came out level, or were all
  // hard: none of them was the hardest.
  labTitle: select({
    tones: 'Pitch was your hardest round',
    clicks: 'Timing was your hardest round',
    tune: 'Tunes were your hardest round',
  }),
  labStart: select({
    tones: 'Start with pitch',
    clicks: 'Start with timing',
    tune: 'Start with tunes',
  }),
  labBody: select({
    tones:
      'The Ear Lab asks the same question in runs of about a minute, and keeps every reading. Free, no\u00a0account.',
    clicks:
      'The Ear Lab plays the same six clicks in runs of about a minute, and keeps every reading. Free, no\u00a0account.',
    tune: 'The Ear Lab plays tunes for you to tap back, in runs of about a minute, and keeps every reading. Free, no\u00a0account.',
  }),
  openDrill: select({
    tones: 'Practice two tones',
    clicks: 'Practice six clicks',
    tune: 'Practice tunes',
  }),
  openLab: 'See the whole Ear Lab',

  // ── The card ──
  cardBrand: 'MercuryPitch Ear Quiz',
  // Under the ear's name, about whoever sent the card.
  cardWhy: select({
    tuner: 'Notices when a single string has slipped.',
    drummer: 'Notices when the band starts to rush.',
    mockingbird: 'Still has the chorus after one listen.',
    bandleader: 'Hears the whole band at once.',
    cat: 'Heard plenty. Let most of it go by.',
  }),
  cardWon: 'Won a match, {you} to {them}',
  cardAsk: 'How sharp is yours?',
} as const

export type EarQuizMessages = typeof EN

export const EAR_QUIZ = /* @__PURE__ */ defineCopy('i18n:ear-quiz', EN, {
  es: () => import('./ear-quiz.messages.es'),
  de: () => import('./ear-quiz.messages.de'),
  fr: () => import('./ear-quiz.messages.fr'),
  it: () => import('./ear-quiz.messages.it'),
  hr: () => import('./ear-quiz.messages.hr'),
})
