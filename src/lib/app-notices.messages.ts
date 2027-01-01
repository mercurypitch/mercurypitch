// ============================================================
// The app's notices, the messages: the sound, the mic, and what is saved
// ============================================================
//
// TRANSLATOR NOTE. A notice is a small pill that drops from the top of the
// screen over whatever is open, stays for a few seconds and goes. It is read
// in passing: what happened comes first, what to do about it second. The
// engines and the stores raise these, and know nothing of the screen, so a
// singer can meet each of them anywhere in the app.
//
//   a run      one go at singing that the app scored and kept
//   a take     a recording of the singer's own voice
//   a melody   a short tune in the singer's library
//
// "Tap or click" is for a finger and for a mouse: the website shows the same
// notices on a computer.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The sound and the mic ──
  // The phone or the browser let no sound out, or cut it off, until the
  // singer touches the page. Any touch does.
  audioBlocked: 'Audio playback blocked. Tap or click anywhere to enable sound',
  audioInterrupted: 'Audio interrupted. Tap or click anywhere to resume',
  // The iPhone app's own: after two tries the phone still plays nothing, and
  // only closing the app and opening it again brings the sound back.
  soundStuck:
    'The sound is not coming back. Close Mercury Pitch and open it again.',
  // The mic was open, and went: a headset pulled out, a call, another app.
  micLost:
    'Microphone disconnected. It may have been unplugged or taken by another app.',

  // ── What could not be saved ──
  // The score stands on the screen. The account does not have it.
  runNotSaved:
    'Your run was scored, but it could not be saved to your account. Check your connection and try another run.',
  // The singer beat their best at an exercise, and the best is gone at the
  // next start: this device would not store it. Full storage is the usual
  // reason, and the app cannot always tell.
  bestNotSaved:
    'Your new best could not be saved on this device. There may be no room left.',
  // The singer changed a melody, and the change is lost at the next start:
  // the room the app has on this device is full, or would not take it.
  melodiesFull:
    'There is no room left: recent melody changes could not be saved. Free up space to keep your edits.',
  melodiesNotSaved: 'Could not save melody changes on this device.',
  // A song the singer brought in from a file, for the Piano or the Guitar.
  songNotSaved:
    'There is no room left to save this song. You can play it now, but it will be gone the next time you open Mercury Pitch.',
  // The singer went to leave the page while a take was being written.
  takeSaving: 'Please wait while this take finishes saving on this device.',

  // ── A song is in ──
  // A file of notes the singer picked is ready to sing. `{name}` is the name
  // the file gave it, and `{n}` counts its notes.
  songLoaded: plural({
    one: 'Loaded "{name}" ({n} note)',
    other: 'Loaded "{name}" ({n} notes)',
  }),
} as const

export type AppNoticesMessages = typeof EN

/**
 * The longest text a notice's pill holds on two lines, measured in a
 * store-contents build at 390 by 844: 304 px of Inter 600 at 14 px (7.03 px a
 * character), 84 drawn for the two and 126 for three. On a phone 320 px wide
 * the same text takes a line more. Nothing is cut: the pill grows, over
 * whatever is open.
 *
 *   runNotSaved, melodiesFull, songNotSaved
 *                 three lines, as in English
 *   bestNotSaved  three lines, for the languages that need them
 *   songLoaded    beside a name of 40 and a count of four digits
 */
const BUDGETS = {
  audioBlocked: 84,
  audioInterrupted: 84,
  soundStuck: 84,
  micLost: 84,
  runNotSaved: 126,
  bestNotSaved: 126,
  melodiesFull: 126,
  melodiesNotSaved: 84,
  songNotSaved: 126,
  takeSaving: 84,
  songLoaded: 49,
} as const

export const APP_NOTICES = /* @__PURE__ */ defineCopy(
  'i18n:app-notices',
  EN,
  {
    es: () => import('./app-notices.messages.es'),
    de: () => import('./app-notices.messages.de'),
    fr: () => import('./app-notices.messages.fr'),
    it: () => import('./app-notices.messages.it'),
    hr: () => import('./app-notices.messages.hr'),
  },
  { budgets: BUDGETS },
)
