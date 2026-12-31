// ============================================================
// The crash screen, the messages: something broke, and the ways out
// ============================================================
//
// TRANSLATOR NOTE. The app met an error it cannot go on from. This card lies
// over everything and says so: a heading, a line under it, the error as the
// machine wrote it, then buttons. Whoever reads it was singing a moment ago,
// so keep it plain and short, and blame nobody.
//
// The error's own text, the lines of code under it and all that Copy hands
// over are for the people who mend the app. They stay in English in every
// language and are not here.
//
// View Logs opens a list in the card: what the app noted down as it ran, line
// by line, with two buttons of its own (`log…`).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The card by its name to a screen reader, then its heading. English
  // writes the same words two ways. Yours may be the same.
  name: 'Application error',
  title: 'Application Error',
  // "The session" is whatever the singer was doing in the app.
  line: "We've encountered an unexpected issue and had to suspend the current session.",

  // ── The button beside the error ──
  // Its tip on a computer, then its label: before a press, after one that
  // worked, and after one that did not.
  copyTip: 'Copy to clipboard',
  copy: 'Copy',
  copied: 'Copied!',
  notCopied: 'Unable to copy',

  // ── Two small labels, each with a value after it ──
  // "v 0.9.3": the app's version, by its first letter.
  version: 'v',
  // "Time 14:05:12": when it happened.
  time: 'Time',

  // ── The ways out ──
  showLogs: 'View Logs',
  hideLogs: 'Hide Logs',
  // Starts the app again. What was saved is still there.
  reload: 'Reload App',
  // Opens a web page, in English, where the error can be reported.
  report: 'Report Bug',
  // Clears the settings and what else the app keeps on this device, and
  // starts it again. For when Reload App brings the error back.
  reset: 'Reset App Data',
  // The first press only asks: this line comes in the place of the last two
  // buttons, over the way back and `reset` once more. It has to be exact,
  // for what it names is gone for good, so keep every item: "melodies" are
  // those the singer wrote or imported, "annotations" the notes they put on
  // a recording, "lyric timings" the words of a song they were still placing
  // in time, "Karaoke songs" the ones split into voice and music. The
  // website has lessons and a practice plan, the app has neither.
  resetLine: select({
    web: 'This clears your settings, melodies, practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay.',
    app: 'This clears your settings, melodies, practice history, scores, voiceprints, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay.',
  }),
  // After it, to somebody signed in only: scales, bests and the like are in
  // the account too and come back with the next sync. The settings do not, and
  // the melodies are never sent there, so both are gone for good.
  resetAccount:
    "What your account keeps comes back. Settings and melodies don't.",
  resetCancel: 'Cancel',

  // ── The log it opens ──
  // Its heading, by the name developers give such a list.
  log: 'Developer Console',
  // The copy button, as the one above.
  logCopyTip: 'Copy every message to the clipboard',
  logCopy: 'Copy all',
  logCopied: 'Copied',
  logNotCopied: 'No clipboard',
  // Empties the list.
  logClearTip: 'Discard every message',
  logClear: 'Clear',
  // In its place while it is empty.
  logEmpty: 'Nothing logged yet. Errors and warnings will appear here.',
} as const

export type CrashMessages = typeof EN

/**
 * The longest text for each slot on a phone, measured in a store-contents
 * build at 390 by 844 and drawn at that length. The card scrolls where it is
 * taller than the screen, but the ways out should be seen without that.
 *
 *   title          beside the symbol, two lines of 176 px of Inter 700 at
 *                  24 px (11.65 px a character)
 *   line           under it, four lines of 176 px of Inter 400 at 14 px
 *                  (6.91 px), as the English has
 *   copy, copied, notCopied
 *                  the button takes its width from the error's lines beside
 *                  it: the longest English, no more
 *   version, time  the two labels, in capitals of Inter 600 at 11 px, fill
 *                  their row in English beside a time with AM or PM. One
 *                  letter more puts those two letters on a second line.
 *                  French's "Heure" is 39.3 px where "Time" is 29.1, beside
 *                  a time that has no AM or PM. Croatian's "Vrijeme" is
 *                  51.6 px, and its row 258 of the 262 px on a phone of 320
 *   showLogs, hideLogs, reload
 *                  one line of 207 px of Inter 600 at 15 px (7.53 px)
 *   report, reset  side by side, two lines each as in English: 231 px for
 *                  the two, in Inter 500 at 13 px (6.48 px)
 *   resetCancel    beside the longest `reset` on one row of 262 px: 75 px
 *   log            the heading beside its two buttons, two lines of 94 px of
 *                  Inter 700 at 13.6 px
 *   logCopy, logCopied, logNotCopied
 *                  two lines in the button, in Inter 400 at 12 px. German's
 *                  "Nicht kopiert" is 72.6 px, as "No clipboard" is, and
 *                  its longer word 39.4 px beside the 53.1 of "clipboard"
 *   logClear       one line, after the bin
 *
 * In the last five a word longer than the English's longest ("Developer",
 * "clipboard") pushes Clear out of the row, where it is cut off.
 */
const BUDGETS = {
  title: 22,
  line: 94,
  copy: 14,
  copied: 14,
  notCopied: 14,
  version: 1,
  time: 7,
  showLogs: 24,
  hideLogs: 24,
  reload: 24,
  report: 20,
  reset: 22,
  resetCancel: 11,
  log: 24,
  logCopy: 12,
  logCopied: 12,
  logNotCopied: 13,
  logClear: 8,
} as const

export const CRASH = /* @__PURE__ */ defineCopy(
  'i18n:crash',
  EN,
  {
    es: () => import('./crash.messages.es'),
    de: () => import('./crash.messages.de'),
    fr: () => import('./crash.messages.fr'),
    it: () => import('./crash.messages.it'),
    hr: () => import('./crash.messages.hr'),
  },
  { budgets: BUDGETS },
)
