// ============================================================
// The first note, the messages
// ============================================================
//
// TRANSLATOR NOTE. A step of the website's welcome: somebody who may never
// have sung for a machine holds one note, and the page says which note it
// was. Most of this is read a second before singing: short, warm and plain.
//
// Merc is the small figure who lives on the website, and the one who listens:
// never "we", and never the website. In the languages that give a figure a
// gender, take the one he has in the other files.
//
//   take       one recording of the singer, of four seconds
//   the star   the welcome draws a voice as a picture of stars, and the first
//              note lights the first of them
//   ahh        the sound to sing: write it as people of your language write
//              it
//
// `{note}` is a note's name ("A3", "C#4"), never translated.
//
// The owner of the website may change any of these lines. Each is written
// once, here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before the microphone ──
  // Small, over the title: what this step is about.
  oneNote: 'One note',
  allEars: 'Merc is all ears',
  // Under the title. `ask`: the browser will ask, in a window of its own, and
  // its button is called "Allow" in most browsers: write it as they do in
  // your language. `askAllowed`: somebody allowed it earlier.
  ask: 'Hold any note for a few seconds. When your browser asks for the microphone, choose Allow.',
  askAllowed:
    'Your microphone is already allowed. Hold any note for a few seconds.',
  // LEGAL. Right behind either of the two: a promise about recordings. Say
  // that the sound stays here, and nothing about what is or is not sent.
  privacy: 'Merc listens, and the sound stays on this device.',
  // The button under it, before the browser asks and after.
  allow: 'Allow microphone',
  start: 'Start listening',

  // ── While the browser asks ──
  waking: 'Waking the microphone',
  oneMoment: 'One moment',
  willAsk: 'Your browser will ask for permission. Choose Allow.',

  // ── The wait for a voice ──
  yourTurn: 'Your turn',
  // The title. `{ahh}` is the next message, drawn in color.
  singAhh: "Sing {ahh} whenever you're ready",
  ahh: 'ahh',
  // Under it, one of three. The take begins by itself when a voice is heard:
  bySelf:
    'Any note at all, held for a few seconds. Recording starts by itself the moment Merc hears you.',
  // It began twice by itself and caught no note, so now a button starts it,
  // "Start the take" below:
  byHand:
    'Any note at all, held for a few seconds. Take a breath, then press start and sing.',
  // Nine seconds, and nothing was heard. A list of the microphones opens
  // under it.
  nudge:
    "Still nothing. If you're singing, the browser is probably listening to a different microphone.",
  // To a screen reader: the drawing that moves with the voice.
  level: 'Microphone level',
  // Small, under that drawing: nothing heard so far, and a voice heard.
  micOn: 'Microphone is on and listening',
  hearsYou: 'Merc can hear you',
  // The take began, and the note moved about too much to be named. Kind, and
  // never a fault of the singer's.
  wandered: "Almost. That one wandered. Take a breath and hold a single 'ahh'.",
  // The button that starts the take. The first, while it would also start by
  // itself.
  startTakeNow: 'Start the take now',
  startTake: 'Start the take',

  // ── The take ──
  recording: 'Recording',
  // The title, over four seconds: `{left}` is how many are left, as the next
  // message writes it, drawn in color. "s" is for seconds.
  holdIt: 'Hold it: {left}',
  secondsLeft: '{n}s',

  // ── The note, named back ──
  heardYou: 'Merc heard you',
  // The title, with the note in color. Two of one sentence, for English
  // alone: "an A3", "a G3". Write the same twice.
  thatIs: select({
    a: "That's a {note}",
    an: "That's an {note}",
  }),
  // Small, under it: how high the note is, in hertz, and how long it was
  // held, in seconds. "220.0 Hz · held for 3.6s".
  held: '{hz} Hz · held for {seconds}s',
  // The range is every note somebody can sing, from the lowest to the
  // highest.
  litFirstStar:
    "Your note lit the first star. Now let's find the rest of your range.",
  // The button: on to the next step.
  keepGoing: 'Keep going',

  // ── The microphone did not come ──
  // Small, over the title. Where there is a microphone and it carries
  // nothing, it is `noSignal` of first-light-mic.messages.ts.
  noMicrophone: 'No microphone',
  cantHearYet: "Merc can't hear you yet",
  // Why, under the title. Other reasons come from
  // src/lib/mic-errors.messages.ts.
  fault: select({
    // This website was told no. The padlock or the sliders are the small
    // picture left of the address, in the browser's own bar.
    site: 'Your browser is blocking the microphone for this site. Allow it in the site settings (the padlock or sliders next to the address), then try again.',
    // It opened, and there is no sound in it at all.
    silent:
      "That input is sending nothing, not even room noise. It's likely muted at the system level, or your browser is listening to a different microphone.",
    // The one picked from the list would not open.
    pick: "That input would not open. Pick another, or check that it's connected.",
  }),
  tryAgain: 'Try again',
  // Under it, and under the button of a wait where nothing was heard: on to
  // the map of the rooms, without singing.
  withoutMic: 'Continue without the mic',
} as const

export type FirstLightNoteMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build.
 *
 *   oneNote, waking, yourTurn,   small capitals over the title, on one line
 *   heardYou, noMicrophone       of 276 px at 320 px: Inter 600 at 10.9 px,
 *                                1.7 px apart (8.4 px a character)
 *   recording                    the same place, 11.2 px and a dot (8.5)
 *   micOn, hearsYou              one line of 276 px, Inter 400 at 12.5 px (6.4)
 *   held                         one line of 276 px, Inter 500 at 15.2 px (9.4),
 *                                the numbers among it
 *   holdIt                       one line of 346 px at 390 px, Outfit 600 at
 *                                32 px (15.5), the seconds among it
 *   allow, start, startTake,     a button on one line of 286 px at 390 px,
 *   keepGoing, tryAgain          Inter 600 at 15.7 px (8.2)
 *   startTakeNow, withoutMic     the same, 500 at 14.7 px (7.5) and at 14.1 px
 *                                (7)
 *
 * The titles wrap, and at 320 px one word of them has room for 17 letters.
 */
const BUDGETS = {
  oneNote: 32,
  waking: 32,
  yourTurn: 32,
  heardYou: 32,
  noMicrophone: 32,
  recording: 30,
  micOn: 43,
  hearsYou: 43,
  held: 34,
  holdIt: 25,
  allow: 34,
  start: 34,
  startTake: 34,
  keepGoing: 34,
  tryAgain: 34,
  startTakeNow: 39,
  withoutMic: 43,
} as const

export const FIRST_LIGHT_NOTE = /* @__PURE__ */ defineCopy(
  'i18n:first-light-note',
  EN,
  {},
  { budgets: BUDGETS },
)
