// ============================================================
// The device's own screen, the messages: a readout to paste into a message
// ============================================================
//
// TRANSLATOR NOTE. This screen (titled "This phone", "This iPad" or "This
// tablet") lists what the device and the app say about themselves, for a
// singer to copy and paste into a message to us when something goes
// wrong. Each row is a label and its value: the model, the system, the
// app's version, the graphics the app draws at, the audio's rate, the
// audio session (how the device mixes the app's sound with other apps')
// and whether the microphone is allowed. The values that come from the
// device (a model, a version) stay as they come; the audio's rate comes with
// its unit and the language's decimal mark ("44.1 kHz").
//
// Copy details copies every row in English whatever the app's language: we
// are the ones who read it (docs/i18n/glossary-es.md, section 11). The
// screen reads THIS_PHONE, and the block reads THIS_PHONE_ENGLISH.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The rows ──
  model: 'Model',
  system: 'System',
  app: 'App',
  graphics: 'Graphics',
  audio: 'Audio',
  audioSession: 'Audio session',
  microphone: 'Microphone',

  // ── The values the app writes ──
  // Any row the device would not answer.
  notAvailable: 'Not available',
  // The graphics the app draws at, by what the device can do.
  graphicsHigh: 'High',
  graphicsBalanced: 'Balanced',
  graphicsLow: 'Low',
  // The audio's rate before the app has played anything.
  audioFirstSound: 'Starts with the first sound',
  // The audio session, as the system names its kinds.
  sessionAuto: 'Automatic',
  sessionPlayback: 'Playback',
  sessionPlayAndRecord: 'Play and record',
  sessionAmbient: 'Ambient',
  sessionTransient: 'Transient',
  sessionTransientSolo: 'Transient solo',
  // The microphone: refused, allowed, or never asked for.
  microphoneOff: 'Off',
  microphoneAllowed: 'Allowed',
  microphoneNotAsked: 'Not asked yet',

  // ── Copy details ──
  copyDetails: 'Copy details',
  // The button's words for two seconds once the details are copied.
  copied: 'Copied',
  pasteLine: 'Paste them into a message to us when something goes wrong.',
} as const

export type ThisPhoneMessages = typeof EN

/** The screen's words, in the app's language or as written in English. */
export type ThisPhoneWords = Readonly<Record<keyof ThisPhoneMessages, string>>

/** The English as written, for the block Copy details copies. */
export const THIS_PHONE_ENGLISH: ThisPhoneWords = EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   row labels    Inter 400 at 15 px (7.41 px a character) beside the
 *                 widest value the row shows: Model 143.6 px beside
 *                 "Samsung SM-X710"; System 164.1 px beside "unknown
 *                 x86.64"; App 190.6 px beside "Not available"; Graphics
 *                 214.7 px beside "Balanced"; Audio 116 px beside "Starts
 *                 with the first sound" at its cap; Audio session 172.7 px
 *                 beside "Play and record"; Microphone 185.3 px beside "Not
 *                 asked yet"
 *   values        half the row, 160 px of Inter 400 at 14 px (6.88), past
 *                 which a value ends in an ellipsis. "Starts with the
 *                 first sound" is 27 characters and is cut there in
 *                 English today; its budget holds the English
 *   the button    350 px less its padding, its icon and the gap, 280 px of
 *                 Inter 600 at 17 px (8.54)
 */
const BUDGETS = {
  model: 19,
  system: 22,
  app: 25,
  graphics: 28,
  audio: 15,
  audioSession: 23,
  microphone: 25,
  notAvailable: 23,
  graphicsHigh: 23,
  graphicsBalanced: 23,
  graphicsLow: 23,
  audioFirstSound: 27,
  sessionAuto: 23,
  sessionPlayback: 23,
  sessionPlayAndRecord: 23,
  sessionAmbient: 23,
  sessionTransient: 23,
  sessionTransientSolo: 23,
  microphoneOff: 23,
  microphoneAllowed: 23,
  microphoneNotAsked: 23,
  copyDetails: 32,
  copied: 32,
} as const

export const THIS_PHONE = /* @__PURE__ */ defineCopy(
  'i18n:this-phone',
  EN,
  {
    es: () => import('./this-phone.messages.es'),
    de: () => import('./this-phone.messages.de'),
    fr: () => import('./this-phone.messages.fr'),
    it: () => import('./this-phone.messages.it'),
    hr: () => import('./this-phone.messages.hr'),
  },
  { budgets: BUDGETS },
)
