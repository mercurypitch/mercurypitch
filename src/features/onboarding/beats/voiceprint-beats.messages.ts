// ============================================================
// Around the voiceprint, the messages: the offer, the result, the keeping
// ============================================================
//
// TRANSLATOR NOTE. Four steps of the website's welcome, each a screen of its
// own. After one note the page offers to measure the whole voice. Once that
// is done it shows the result and the famous singer with a range like theirs,
// and then it asks whether to keep it in a free account. Somebody who has
// been here before sees what they have already, in place of the first offer.
//
//   range        from the lowest to the highest note somebody sings
//   voiceprint   what comes out of the singing: the range, two scores and a
//                picture of the voice
//   take         one time of singing for a voiceprint, and what came of it
//   twin         a famous singer, "a legend", with a range like theirs. It is
//                about how low and how high somebody sings and never about
//                how they sound: "sings like you" would be a lie
//   the Map      the last screen of the welcome, with a room to start in and
//                the others around it
//   the plan     where to start and what to learn, made from four questions
//                with an answer to tap in each
//   Check-up     the same measurement once a week
//
// Merc is the small figure who lives on the website, and the one who listens.
// Singers' names (`{singer}`) and notes ("A3", "C#4") are never translated,
// and `{date}` is a day with its year.
//
// The owner of the website may change any of these lines. Each is written
// once, here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The offer, right after the first note ──
  // Small, over the title. The note behind it has just been sung.
  firstNote: 'Your first note',
  whichLegend: 'Which legend has a range like yours?',
  // The four things to sing have the same names while they are sung
  // (voiceprint-run.messages.ts). "Match five" is five notes, heard and sung
  // back.
  whatItTakes:
    'About 90 seconds: glide up, glide down, hold a note, then match five. You get your voiceprint and your legend twin.',
  findMyTwin: 'Find my twin',

  // ── In its place, for somebody who has voiceprints already ──
  welcomeBack: 'Welcome back',
  alreadyMapped: "You've already mapped your voice",
  // First, where they sang one: the note heard a moment ago. Two of one
  // sentence, for English alone: "an A3", "a G3". Write the same twice.
  sang: select({
    a: 'You sang a {note}.',
    an: 'You sang an {note}.',
  }),
  // Then what they have: exactly one voiceprint, or two and more. `{date}` is
  // the day it was sung, of several the newest, where there is one to tell.
  oneOnFile:
    'Your voiceprint is on file. Open it to see your twin and range again.',
  oneOnFileFrom:
    'Your voiceprint from {date} is on file. Open it to see your twin and range again.',
  onFile: plural({
    other:
      'You have {n} voiceprints on file. Open them to see your twin and range again.',
  }),
  onFileFrom: plural({
    other:
      'You have {n} voiceprints on file, the newest from {date}. Open them to see your twin and range again.',
  }),
  // The button to them: to the one, or to all.
  see: select({
    one: 'See my voiceprint',
    all: 'See my voiceprints',
  }),
  // The other button, here and under the voiceprints themselves: sing again.
  makeAnother: 'Make another voiceprint',

  // ── The voiceprints of somebody who is back ──
  // Small, over the title. A language that says "one" for 21 as well needs
  // the number there, "{n}".
  count: plural({
    one: 'One voiceprint',
    other: '{n} voiceprints',
  }),
  soFar: 'Your voice, so far',
  // Under it: for one, and for more. The newest is large, and the others
  // stand in a row under "Earlier takes", from the oldest to the newest.
  onlyTake:
    'This is your only take so far. With a second one beside it, you can watch your voice change.',
  newestFirst:
    'Newest first, then every take before it. Watching them change is the point of keeping more than one.',
  earlier: 'Earlier takes',
  // A voiceprint's picture, to a screen reader.
  picture: 'Voiceprint from {date}',
  // In the place of a picture that could not be drawn, large, where its notes
  // are not known either.
  noPicture: 'Voiceprint',
  // The button: on to what comes next, One song (one song to sing and play,
  // room by room), the four questions or the Map.
  onTo: select({
    song: 'Play one song',
    plan: 'Make my plan',
    map: 'See my map',
  }),
  // The last button: a page with all the famous singers as stars, and the
  // visitor's voice among them.
  explore: 'Explore your voice constellation',

  // ── The result ──
  // Small, over the title, with the singer's portrait over it.
  yourTwin: 'Your twin',
  // The title, with the singer's name in color.
  overlaps: 'Your range overlaps {singer}',
  playful:
    "A playful overlap, not a verdict: it's about where your voice sits, not how it sounds.",
  // The same three where no range could be measured, and so there is no twin.
  // The first is also the name of the card with the numbers, to a screen
  // reader.
  yourVoiceprint: 'Your voiceprint',
  whatMercHeard: "Here's what Merc heard",
  noTwin:
    "Merc couldn't get a clean read on your range this time, so there's no twin to show yet. The Map still works, and you can retake this whenever you like.",
  // On the card: one to three large numbers, each with a small word under it.
  // The first number is the range, counted in semitones, the steps from one
  // piano key to the very next: this is its word alone. The others go from 0
  // to 100: how still a note was held, and how close to the five notes the
  // singer came.
  semitones: plural({
    one: 'semitone',
    other: 'semitones',
  }),
  score: select({
    steadiness: 'steadiness',
    accuracy: 'pitch accuracy',
  }),
  // To a screen reader alone, right behind "27 semitones": the lowest and the
  // highest note.
  fromTo: ', from {low} to {high}',
  // Under the card: what comes after the next screen. One line of two at the
  // most on a phone.
  nextIs: select({
    song: 'Next, one song: sing it, play it, take it apart.',
    plan: 'Next, your plan: four taps, then where to start.',
    map: 'Next, the Map: a room picked for your voice.',
  }),
  // Two buttons: send the picture to somebody, and go on.
  shareNow: 'Share now',
  goOn: 'Continue',

  // ── To keep it ──
  // Small, over the title, and the title: with a twin, and without.
  keepIt: 'Keep it',
  isYourTwin: '{singer} is your twin',
  keepVoiceprint: 'Keep your voiceprint',
  // LEGAL. Where the voiceprint is stored now, and what an account changes.
  // The second sentence is left out on a phone.
  livesHere: 'It lives in this browser for now.',
  accountKeepsIt: 'A free account keeps it on every device.',
  // What else an account is for, two or three short lines with a small
  // drawing before each. The last is there when there is no gift.
  accountKeeps: select({
    voiceprint: 'Every weekly Check-up, kept',
    devices: 'Your progress on every device',
    podium: 'Your place on the leaderboard',
  }),
  // LEGAL. Over the button, when there is no gift.
  onlyHere: 'Without an account, it stays in this browser only.',
  // The button is "Create my free account"
  // (src/features/mirror/mirror-account.messages.ts).

  // ── The launch gift, on a card beside that ──
  // What it is stands over these, in the words of
  // src/lib/launch-gift.messages.ts. Small, as the last line: what it takes,
  // and until which day, "1 January". A phone has the shortest of the three.
  withAccount: 'With a free account.',
  withAccountUntil: 'With a free account, until {day}.',
  until: 'Until {day}',
} as const

export type VoiceprintBeatsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build.
 *
 *   firstNote, welcomeBack,   small capitals over the title, on one line of
 *   count, yourTwin,          276 px at 320 px: Inter 600 at 10.9 px, 1.7 px
 *   yourVoiceprint, keepIt    apart (8.4 px a character)
 *   earlier                   the same, at 11.2 px (8.5)
 *   findMyTwin, see           a large button on one line of 258 px at 390 px,
 *                             Inter 600 at 17 px (8.4)
 *   onTo                      a button on one line of 286 px at 390 px, 600 at
 *                             15.7 px (8.2)
 *   makeAnother, explore      the same of 296 px, 500 at 14.7 px (7.5)
 *   semitones, score          a word under a number, Inter 400 at 12 px (6.4).
 *                             Three stand side by side, with 101 px each at
 *                             360 px. A second line makes the card uneven
 *   nextIs                    two lines of 276 px at 320 px, Inter 400 at
 *                             13.6 px (6.6)
 *   shareNow, goOn            two buttons side by side, with 99 px each at
 *                             320 px: Inter 500 at 14.7 px and 600 at 15.7 px
 *
 * The titles wrap, and at 320 px one word of them has room for 17 letters,
 * and for 15 in `isYourTwin` and `keepVoiceprint`.
 */
const BUDGETS = {
  firstNote: 32,
  welcomeBack: 32,
  count: 32,
  yourTwin: 32,
  yourVoiceprint: 32,
  keepIt: 31,
  earlier: 32,
  findMyTwin: 30,
  see: 30,
  onTo: 34,
  makeAnother: 39,
  explore: 39,
  semitones: 15,
  score: 15,
  nextIs: 82,
  shareNow: 13,
  goOn: 12,
} as const

export const VOICEPRINT_BEATS = /* @__PURE__ */ defineCopy(
  'i18n:voiceprint-beats',
  EN,
  {},
  { budgets: BUDGETS },
)
