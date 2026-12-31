// ============================================================
// The Microphone screen, the messages: the input, its level, its latency
// ============================================================
//
// TRANSLATOR NOTE. The screen says which microphone the app hears, checks
// its level while the singer speaks, and measures the latency: the moment
// the device takes to play a sound and hear it again, which makes a sung
// note land late. "Input" is the microphone in use, never a text field.
//
// `latencyIntro` is one paragraph, written for the device in hand: a
// phone, an iPad or a tablet. "Room noise" is how loud the room the singer
// is in is, never one of the app's rooms (room-noise.messages.ts).
//
// The pieces of the input's line are joined by the screen with " · ", in
// lower case as a list: "48 kHz · mono · access allowed".
//
// `{db}` is a whole number of decibels with a true minus sign, "−9";
// `{n}` in the meter's names is a number of decibels for a screen reader,
// said with "minus" before it where it is below zero. `{route}` is how the
// sound leaves the device, a name that stays as given: "Bluetooth",
// "AirPlay" or "HDMI". `{day}` is a date as the app writes it, "21
// September 2026". "The Settings app" is the device's own settings, where
// the microphone is allowed.
//
// "Mercury Pitch" in `refusedRest` is the app's name and stays as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The input card ──
  // The card's eyebrow, and the refused screen's row for the input.
  input: 'Input',
  // The input's name when the device gives it none.
  microphone: 'Microphone',
  // A chip beside the input's name while the level check has it open.
  inUse: 'In use',
  // The card's line while the microphone is closed: before a check, while
  // it opens, and when it could not be opened.
  closedIdle: 'Opens only while you check the level',
  closedOpening: 'Opening…',
  closedUnavailable: 'Could not be opened just now',
  // The input's line, once it is open.
  mono: 'mono',
  stereo: 'stereo',
  accessAllowed: 'access allowed',

  // ── The level check ──
  levelCheck: 'Level check',
  closedAsk: 'The microphone opens only while you check.',
  closedAskUnavailable: 'The microphone could not be opened just now.',
  checkLevel: 'Check the level',
  tryAgain: 'Try again',
  sayAtSingingVolume: 'Say something at singing volume.',
  // The loudest moment of the last second and a half, beside the meter.
  peak: 'Peak {db} dB',
  peakBelow: 'Peak below {db} dB',
  // The meter's name for a screen reader.
  peakLabel: plural({
    one: 'Input level, peaking at {n} decibel',
    other: 'Input level, peaking at {n} decibels',
  }),
  peakLabelMinus: plural({
    one: 'Input level, peaking at minus {n} decibel',
    other: 'Input level, peaking at minus {n} decibels',
  }),
  peakLabelBelow: plural({ other: 'Input level, below minus {n} decibels' }),

  // ── The latency ──
  latency: 'Latency',
  // The Latency row's value before it was ever measured.
  notMeasured: 'Not measured',
  measured: 'Measured {day}',
  // Sound leaves through a connection with a latency of its own, which has
  // not been measured yet: the row's line and the button.
  notYetMeasuredOn: 'Not yet measured on {route}',
  measureFor: 'Measure latency for {route}',
  measure: 'Measure latency',
  measureAgain: 'Measure latency again',
  // The sheet that measures it, for a screen reader.
  sheet: 'Microphone latency',
  // The sheet's first paragraph.
  latencyIntro: select({
    phone:
      'Your phone takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.',
    iPad: 'Your iPad takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.',
    tablet:
      'Your tablet takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.',
  }),

  // ── The room ──
  roomNoise: 'Room noise',
  autoCalibrate: 'Auto-calibrate sensitivity',
  autoCalibrateLine: 'Listens to the room for a second, then sets Room noise',
  run: 'Run',

  // ── Refused ──
  // Said first once the microphone was refused, in one paragraph: the
  // first sentence in bold.
  refusedLead: 'Microphone access is off.',
  refusedRest:
    'Mercury Pitch cannot hear you until it is allowed in the Settings app.',
  openSettings: 'Open Settings',
  // The refused screen's Input row.
  notAvailable: 'Not available',
} as const

export type MicrophoneMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   eyebrows        316 px in Inter 600 at 11 px, in capitals 0.06 em
 *                   apart (7.38 px a character); Input is also the refused
 *                   screen's row label, 190.6 px beside "Not available"
 *                   (Inter 400 at 15 px, 7.41)
 *   the input name  Inter 600 at 16 px (8.04): the input's line less the
 *                   icon, two gaps and the In use chip, 223.3 px
 *   In use          Inter 600 at 12 px (6.03): the line less the icon,
 *                   gaps, the chip's padding and the shortest input name
 *   the peak        158 px of Inter 400 at 13 px (6.39) beside the ask
 *   small buttons   Inter 600 at 15 px (7.53): Check the level and Try
 *                   again take the card's width, 284 px; Run has its
 *                   button's room and a third of its row's label, 100 px
 *   full buttons    Inter 600 at 17 px (8.54): 306 px, and 280 px with
 *                   Open Settings' icon
 *   row labels      Inter 400 at 15 px (7.41) beside the widest value:
 *                   Latency 182.8 px beside "Not measured"; Room noise
 *                   86 px beside "Between Home and Noisy" at its cap of
 *                   half the row; Auto-calibrate 215.8 px beside Run
 *   row values      half the row, 160 px of Inter 400 at 14 px (6.88)
 *
 * `{db}` and `{route}` are counted as written. "−60" is shorter than
 * `{db}`; "Bluetooth" is two characters longer than `{route}`, so
 * `measureFor` keeps three of the button's 35 for it.
 */
const BUDGETS = {
  input: 25,
  microphone: 27,
  inUse: 29,
  levelCheck: 42,
  checkLevel: 37,
  tryAgain: 37,
  peak: 24,
  peakBelow: 24,
  latency: 24,
  notMeasured: 23,
  measureFor: 32,
  measure: 35,
  measureAgain: 35,
  roomNoise: 11,
  autoCalibrate: 29,
  run: 13,
  openSettings: 32,
  notAvailable: 23,
} as const

export const MICROPHONE = /* @__PURE__ */ defineCopy(
  'i18n:microphone',
  EN,
  {
    es: () => import('./microphone.messages.es'),
    de: () => import('./microphone.messages.de'),
    fr: () => import('./microphone.messages.fr'),
    it: () => import('./microphone.messages.it'),
    hr: () => import('./microphone.messages.hr'),
  },
  { budgets: BUDGETS },
)
