// ============================================================
// The microphone's latency, the messages: the wizard that measures it
// ============================================================
//
// TRANSLATOR NOTE. A small panel that measures how late the microphone
// hears what the speakers play. It plays a few clicks, listens for them
// coming back, and keeps the gap, so a sung note is scored where it was
// sung. It opens from Settings, Microphone, and from the Ear Lab and the
// Studio.
//
//   latency       the delay between a sound going out and the microphone
//                 hearing it, in milliseconds
//   a run         one measurement, from Start until the clicks stop
//   a click       one short beep the panel plays
//   round trip    from the speakers out to the microphone and back
//   the spread    how much the clicks' delays differed from each other
//   offset        the number in use, which the app takes off every note
//
// `{route}` is where the sound goes, a name kept as it is: "AirPlay",
// "HDMI" or "Bluetooth". `{latency}` is a delay with its unit, drawn in
// bold ("25 ms"). `{number}`, `{hits}`, `{spread}` and `{seconds}` are
// plain numbers, each before its unit where it has one: "ms" is
// milliseconds and "s" seconds; write the units your language uses.
// "Screen Mirroring" is the name of the iPhone's own feature, as the
// iPhone's settings write it in your language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The panel's name, for a screen reader, its title, and its close
  // button's name.
  group: 'Microphone latency calibration',
  title: 'Microphone latency',
  close: 'Close latency calibration',

  // ── Before a run ──
  // `{n}` is how many clicks a run plays.
  intro: plural({
    other:
      'Your device takes a moment to play a sound and another to capture one. Over that gap a note you sing lands late against the reference, and scoring blames you for it. This plays {n} clicks through your speakers, listens for them coming back, and measures the gap.',
  }),
  speakers:
    'Use speakers, not headphones: the microphone has to hear the clicks. Moderate volume, and stay quiet for the few seconds it runs.',
  // Also before a run, when the sound goes to a TV.
  tvNote:
    "On a TV, hold this device near the TV's speaker, and turn off the TV's automatic volume if it has one: it can hide the clicks.",
  // The number in use. With the sound on a TV or a Bluetooth speaker, the
  // number is kept for that route alone; until a run there keeps one, the
  // number in use is the phone's own.
  current: 'Currently set to {latency} for this input.',
  currentOnRoute: 'Currently set to {latency} for this input on {route}.',
  currentNotOnRoute:
    'Currently set to {latency} for this input, not yet measured on {route}. A run now keeps one for {route} alone.',
  start: 'Start',
  // Forgets the number in use.
  clear: 'Clear offset',

  // ── During a run ──
  listening: 'Listening. Stay quiet.',

  // ── After a run ──
  roundTrip: '{latency} round trip',
  // `{hits}` of the `{n}` clicks played came back in agreement. The
  // spread is left out when fewer than two did.
  matched: plural({
    other:
      'Matched {hits} of {n} clicks, spread {spread} ms. A wide spread means the room was noisy and the run is worth repeating.',
  }),
  matchedNoSpread: plural({
    other:
      'Matched {hits} of {n} clicks. A wide spread means the room was noisy and the run is worth repeating.',
  }),
  // Keeps the number the run measured.
  useThis: 'Use this',
  measureAgain: 'Measure again',
  tryAgain: 'Try again',

  // ── A run that went wrong ──
  nothingRecorded: 'Nothing was recorded. Check the microphone and try again.',
  noMicrophone:
    'The microphone could not be opened. Allow microphone access and try again.',
  // The sound moved to another output between the run and Use this.
  moved:
    'The sound has moved to another output since that run. Run it again where you will sing.',
  notHeard:
    'The clicks never came back. Play through speakers rather than headphones, turn the volume up, and check the microphone is not muted.',
  tooFewHits:
    'Only a few clicks were picked out of the noise. A quieter room, or a little more volume, should settle it.',
  outOfRange:
    'The numbers did not agree with each other: something else in the room was probably picked up as a click. Worth another run.',
  noNumber: 'The run did not produce a usable number.',
  // The same, with the sound on a TV or a Bluetooth speaker.
  notHeardTv:
    "The clicks never came back. Check that the sound plays from the TV with its volume up, hold this device near the TV's speaker, and try again.",
  notHeardSpeaker:
    'The clicks never came back. Check that the sound plays from the speaker with its volume up, and try again.',
  tooFewHitsTv:
    "Only a few clicks came back clearly from the TV. Hold this device near the TV's speaker, turn off the TV's automatic volume (often called Auto Volume or AI Sound), and try again.",
  tooFewHitsSpeaker:
    'Only a few clicks came back clearly from the speaker. Hold this device near it, turn the volume up a little, and try again.',
  // The clicks came back, but later than anyone can sing along with, so no
  // number was kept. `{from}` is `theTv` on AirPlay and HDMI, and
  // `theSpeaker` on Bluetooth. Then what to try, by route.
  theTv: 'The TV',
  theSpeaker: 'The speaker',
  tooLate: select({
    airplay:
      '{from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner.',
    hdmi: "{from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again.",
    bluetooth:
      '{from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Use the built-in speaker, or a wired one, instead.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Microphone latency set to {number} ms for this input.',
  setOnRoute:
    'Microphone latency set to {number} ms for this input on {route}.',
  cleared: 'Microphone latency offset cleared.',
  clearedOnRoute: 'Microphone latency offset cleared for {route}.',
} as const

export type MicLatencyMessages = typeof EN

/** The English, which the wizard's tests read the TV's note against. */
export const MIC_LATENCY_ENGLISH: MicLatencyMessages = EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build at 390 by 844, in Settings, Microphone: a slot's
 * width over the wider of an English and a Spanish sample's average advance
 * in its font. The panel is 350 px inside its padding.
 *
 *   the title       298 px of Inter 700 at 20 px (10.12 px a character),
 *                   beside the 44 px close button and an 8 px gap
 *   the buttons     two share a row, which puts the second under the first
 *                   when they do not fit: 274 px of Inter 600 at 15 px
 *                   (7.53) for both labels, 350 px less an 8 px gap and two
 *                   buttons' padding and edges. That is 36 characters, 21
 *                   for the wider one of a pair and 15 for the other; the
 *                   one that stands alone keeps the wider one's
 */
const BUDGETS = {
  title: 29,
  start: 15,
  clear: 21,
  tryAgain: 21,
  useThis: 21,
  measureAgain: 15,
} as const

export const MIC_LATENCY = /* @__PURE__ */ defineCopy(
  'i18n:mic-latency',
  EN,
  {
    es: () => import('./mic-latency.messages.es'),
    de: () => import('./mic-latency.messages.de'),
    fr: () => import('./mic-latency.messages.fr'),
    it: () => import('./mic-latency.messages.it'),
    hr: () => import('./mic-latency.messages.hr'),
  },
  { budgets: BUDGETS },
)
