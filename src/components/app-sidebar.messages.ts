// ============================================================
// The panel at the side of the website's pages, the messages
// ============================================================
//
// TRANSLATOR NOTE. Beside every page of the website stands a narrow panel. On
// a wide window it is a column at the left, which an arrow folds away; on a
// phone it is a drawer that the menu button at the top brings in, over the
// page. At its head are three buttons that explain the website itself. Under
// them come the sections, those that suit the page: each has a heading in
// small capitals, and a press on the heading closes the section and opens it.
//
// The sections of Karaoke, Jam and Studio have messages of their own, in
// src/features/sidebar/panels.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The panel itself ──
  // The tips of its two arrows: the one of the column, which folds it to a
  // strip and unfolds it, and the one of a phone's drawer.
  expand: 'Expand sidebar',
  collapse: 'Collapse sidebar',
  close: 'Close menu',

  // ── The three buttons that explain the website ──
  // Each is a small picture with a word, on one line together, and has a tip
  // that says what it opens: short chapters to read, a list of tours that
  // point at things on the page one after another, and such a tour of the
  // page one is on.
  learn: 'Learn',
  learnTip: 'Read-along chapters about the app',
  guide: 'Guide',
  guideTip: 'Interactive guide tours',
  tour: 'Tour',
  tourTip: 'Take a guided tour of this page',

  // ── The voice that sings the notes ──
  // The heading over nine small faces, each a character with a voice.
  character: 'Character',
  // A notice after a tap on one: `{voice}` is its name, "Aria".
  voiceChosen: 'Selected {voice}!',

  // ── The key, the octave and the scale ──
  playbackSetup: 'Playback Setup',
  // The two arrows beside the octave's number.
  lowerOctave: 'Lower octave',
  higherOctave: 'Higher octave',
  // One of the twelve scales in a list. The others have their names from the
  // Guitar room (guitar-modes.messages.ts, `scaleName`), which writes this
  // one "Natural Minor".
  naturalMinor: 'Minor (Natural)',
  // In the same list, between two lines, over the scales the singer made.
  customScales: 'Custom Scales',
  // The button under the list, where one makes a scale, and its tip.
  custom: 'Custom',
  customTip: 'Build custom scale',

  // ── Two headings ──
  // Over how closely the microphone listens, and over the days practiced: a
  // calendar and a streak.
  mic: 'Mic & Sensitivity',
  activity: 'Activity',

  // ── What the page draws ──
  // Six switches, two to a row, each with a word before it: the ball that
  // jumps from note to note, the upright line that shows where the melody is,
  // the lines behind the notes, the list of the notes in this panel, the card
  // with the score, and the card with the note one is singing.
  display: 'Display',
  ball: 'Ball',
  playhead: 'Playhead',
  grid: 'Grid',
  notes: 'Notes',
  stats: 'Stats',
  pitch: 'Pitch',
} as const

export type AppSidebarMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app. The panel
 * is 271 px wide inside on a wide window and 241 px as a phone's drawer, so
 * the drawer's are the limits:
 *
 *   learn, guide   share a line, 135 px for the two words, of Inter 500 at
 *              13.6 px (7.6 px a letter). `tour` has the next line to itself.
 *              On a wide window English has all three on one, with 2 px to
 *              spare, and a longer language has two lines there as well
 *   a heading  one line beside its arrow, 181 px of Inter 600 at 11.2 px in
 *              capitals (7.9)
 *   a switch   52 px beside its lever, of Inter 400 at 11.52 px (6.4 px a
 *              letter): beyond that the right one leaves the panel
 */
const BUDGETS = {
  learn: 9,
  guide: 8,
  character: 23,
  playbackSetup: 23,
  mic: 23,
  activity: 23,
  display: 23,
  ball: 8,
  playhead: 8,
  grid: 8,
  notes: 8,
  stats: 8,
  pitch: 8,
} as const

export const APP_SIDEBAR = /* @__PURE__ */ defineCopy(
  'i18n:app-sidebar',
  EN,
  {
    es: () => import('./app-sidebar.messages.es'),
    de: () => import('./app-sidebar.messages.de'),
    fr: () => import('./app-sidebar.messages.fr'),
    it: () => import('./app-sidebar.messages.it'),
    hr: () => import('./app-sidebar.messages.hr'),
  },
  { budgets: BUDGETS },
)
