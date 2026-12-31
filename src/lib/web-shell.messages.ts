// ============================================================
// The website's app around its pages, the messages
// ============================================================
//
// TRANSLATOR NOTE. What the website says from no page in particular: while it
// opens, in a notice in the corner, and on the Sing page around the canvas
// with the notes.
//
//   MIDI       a kind of file that holds notes. ".mid" and ".midi" are how
//              such a file's name ends
//   App Mode   a group in Settings, on its page General, that hides the pages
//              a singer has no use for
//
// MercuryPitch is a name.

import { defineCopy } from '@/lib/i18n/copy'

/**
 * `micForCalibration`, in plain English for the phone app too. Its Sing room
 * has the same check and can say this, and it has no translations yet: read
 * this one behind `IS_NATIVE_BUILD`, and the app's bundle holds no messages
 * without them.
 */
export const MIC_FOR_CALIBRATION = 'Enable your mic to auto-calibrate.'

const EN = {
  // ── While it opens ──
  // Under the website's name, alone on the screen, when opening it takes a
  // moment.
  opening: 'Preparing your first note…',

  // ── Notices in the corner of the page ──
  // The website was updated while the page stood open: the notice's title,
  // its text and its button.
  updateTitle: 'Update',
  updateReady: 'A new version of MercuryPitch is ready.',
  updateReload: 'Reload',
  // Somebody opened a page that App Mode hides, and is back on another. The
  // arrow leads from Settings to its page General: say all three as they
  // stand there.
  pageHidden:
    'That page is hidden by your App Mode settings (Settings → General).',
  // The address asked for an exercise that there is not.
  exerciseNotFound: 'Exercise not found',
  // The address brought a melody with its key and its tempo.
  presetLoaded: 'Shared preset loaded from URL',
  // A file was let go over the notes, and it is not a MIDI file.
  dropNotMidi: 'Drop a .mid or .midi file to load it as a melody.',
  // The check that sets how much sound the microphone needs was started, and
  // the microphone would not turn on.
  micForCalibration: MIC_FOR_CALIBRATION,

  // ── The Sing page ──
  // The page's name, small, over what the view in use shows. The Piano room
  // has "Piano guide" there.
  guide: 'Vocal guide',
  // Over the notes while a file is dragged onto them.
  dropMidi: 'Drop MIDI to load as melody',

  // ── Inside another sentence ──
  // For an exercise whose name is not known, where a question names what
  // closes: "Leave this exercise for the Exercises tour?"
  thisExercise: 'this exercise',
} as const

export type WebShellMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build:
 *
 *   updateReload    Inter 650 at 11.52 px (5.65 px a character), beside
 *                   `updateReady` in a notice of 324 px. More, and the notice
 *                   grows by a line. On a phone it holds 21
 *   guide           the system's monospace at 10.4 px in capitals, 0.94 px
 *                   apart (7.19), in a window of 769 px with the side panel
 *                   open, less what the two buttons beside it take
 *                   (practice-view.messages.ts)
 */
const BUDGETS = {
  updateReload: 14,
  guide: 28,
} as const

export const WEB_SHELL = /* @__PURE__ */ defineCopy(
  'i18n:web-shell',
  EN,
  {},
  { budgets: BUDGETS },
)
