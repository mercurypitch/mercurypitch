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

import { defineCopy } from '@/lib/i18n/copy'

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

export const CRASH = /* @__PURE__ */ defineCopy('i18n:crash', EN)
