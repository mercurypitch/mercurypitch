// ============================================================
// A voiceprint, the messages: its readings, its picture and its link
// ============================================================
//
// TRANSLATOR NOTE. Voice Mirror is a page of the website that listens to
// somebody sing for about a minute and draws what it heard as a picture:
// their voiceprint. It shows the lowest and the highest note, two scores, the
// type of voice and a famous singer of that type. People send the picture to
// friends, so many of these words are painted on it. A painted word never
// wraps, and a picture keeps the language it was painted in.
//
//   range         from the lowest to the highest note somebody sang
//   accuracy      how close to the notes they sang, from 0 to 100
//   steadiness    how still they held one note, from 0 to 100
//   semitone      the step from one piano key to the very next
//   voice twin    a famous singer whose type of voice is theirs. A playful
//                 match, and never "you sound like"
//
// Given by the app and kept as they are: a singer's name (`{singer}`), notes
// ("C#3") and an address (`{link}`). A type of voice (`{type}`) is a name
// from src/lib/voice-names.messages.ts, "Tenor", which starts with a capital
// and takes no ending: turn a sentence so that it can stand there as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The readings ──
  // Each by its name, over or beside it: on the results, on a voiceprint that
  // somebody sent and in the two columns of the weekly Check-up.
  reading: select({
    range: 'Range',
    accuracy: 'Accuracy',
    steadiness: 'Steadiness',
  }),
  // From the lowest note to the highest, two notes: "C3 to D5". Large on the
  // picture, and inside other lines too.
  notes: '{low} to {high}',

  // ── Painted on the picture ──
  // Under the two notes, in capitals.
  spans: plural({
    one: 'Range · {n} semitone',
    other: 'Range · {n} semitones',
  }),
  // Side by side under that, in capitals, each with its number.
  scoreIs: select({
    accuracy: 'Accuracy {score}',
    steadiness: 'Steadiness {score}',
  }),
  // The one type of voice that src/lib/voice-names.messages.ts has not: a
  // voice between bass and baritone. On its own, as the names there.
  bassBaritone: 'Bass-baritone',
  // Beside the type of voice, the famous singer.
  like: 'like {singer}',
  // Over the famous singer's name, small, in capitals set wide apart: on the
  // picture and on the screens where that singer is shown.
  yourTwin: 'your voice twin',
  // Under the name, in the same small capitals: the range of that type of
  // voice, "TENOR RANGE".
  typeRange: '{type} range',

  // ── What changed since the last time ──
  // One line at the top of the picture and over the results, when somebody
  // sings again on the same device: "Since 5 Oct: span 24 to 26 semitones ·
  // accuracy similar". `{changes}` is one to three of the pieces under it,
  // with a dot between two; `{date}` is a day without its year.
  since: 'Since {date}: {changes}',
  // In its place, when every reading came out the same.
  sameAsLast: 'Similar today to your run on {date}',
  // The pieces. Each gives the reading of that day and the one of today, and
  // never says which is better. The span is how many semitones the range
  // covers; `{n}` is today's.
  spanMoved: plural({ other: 'span {before} to {n} semitones' }),
  scoreMoved: select({
    accuracy: 'accuracy {before} to {now}',
    steadiness: 'steadiness {before} to {now}',
  }),
  similar: select({
    span: 'span similar',
    accuracy: 'accuracy similar',
    steadiness: 'steadiness similar',
  }),

  // ── Sending it ──
  // The picture's title in the device's share menu, and the subject of a mail
  // that carries it.
  title: 'My voiceprint',
  // What goes with the picture, said by the person who sends it. The second
  // is for a picture with their voice twin.
  mapped: 'My voice, mapped: {link}',
  isMyTwin: '{singer} is my voice twin: {link}',
  // Under the buttons, after "Copy link": what the link opens. The first is
  // for the picture, the second where the voice twin alone is on the screen.
  linkCopied: 'Link copied. Paste it anywhere and it shows your card.',
  twinLinkCopied: 'Link copied. Paste it anywhere and it shows your twin.',
  linkNotCopied: 'The link could not be copied here.',
} as const

export type VoiceprintMessages = typeof EN

/**
 * The longest text each tight slot holds. On a screen: at 390 px, by drawing
 * English and Spanish in the web build. On the picture, 1,080 px wide with
 * 60 px left free at each side: by measuring them in its canvas. Both draw in
 * the device's own font: here Inter.
 *
 *   reading      in the Check-up's columns, 125 px of 400 at 12 px (5.8 px a
 *                character)
 *   notes        the same columns, 600 at 15.2 px (7.4 px): 15, and two
 *                sharps ("C#3 to D#5") are five shorter than `{low}` and
 *                `{high}`
 *   spans        600 at 36 px in capitals beside the singer's portrait, 654
 *                px. A longer one is painted smaller
 *   scoreIs      600 at 42 px in capitals over the singer's face, the two
 *                side by side: a word of 12 beside "100". There a longer one
 *                leaves the picture
 *   bassBaritone as the names of the types (src/lib/voice-names.messages.ts)
 *   like         beside a type of 17, both in pills beside the portrait, 500
 *                at 20 px at the least: 12 around a singer's name of 21
 *   yourTwin,    204 px under the portrait after the second task, 400 at 11
 *   typeRange    px in capitals, 2 px and 0.9 px apart: 29 and 37. A type
 *                takes seven more than `{type}`
 *   since,       one line of 960 px that shrinks to 600 at 22 px: 91 for all
 *   spanMoved,   of it, with a day of seven ("28 Sept"), two dots and two
 *   scoreMoved,  numbers of two digits in each piece. A longer one runs into
 *   similar      the picture's sides. It is the whole line that has to fit:
 *                German's scores are 30 and its `since` 22, French's `since`
 *                27 and its scores 25, Italian's span 37 and its `since` 24
 *   sameAsLast   the same line at its full size, 600 at 40 px
 *
 * What is sent with the picture, and the line under the buttons, may be of
 * any length.
 */
const BUDGETS = {
  reading: 21,
  notes: 20,
  spans: 29,
  scoreIs: 20,
  bassBaritone: 17,
  like: 20,
  yourTwin: 29,
  typeRange: 30,
  since: 27,
  spanMoved: 37,
  scoreMoved: 30,
  similar: 20,
  sameAsLast: 47,
} as const

export const VOICEPRINT = /* @__PURE__ */ defineCopy(
  'i18n:voiceprint',
  EN,
  {
    es: () => import('./voiceprint.messages.es'),
    de: () => import('./voiceprint.messages.de'),
    fr: () => import('./voiceprint.messages.fr'),
    it: () => import('./voiceprint.messages.it'),
    hr: () => import('./voiceprint.messages.hr'),
  },
  { budgets: BUDGETS },
)
