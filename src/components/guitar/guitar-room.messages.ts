// ============================================================
// The Guitar room, the messages: the page and its notes on the strings
// ============================================================
//
// TRANSLATOR NOTE. The Guitar room plays a song for a guitar and shows it in
// one of three views. In Practice the notes come along the six strings to an
// upright line, and the player plays each as it gets there. Fretboard is the
// neck of the guitar with the notes of a scale on it, and its practice modes
// (guitar-modes.messages.ts). 3D is the strings seen in depth. Over the view
// stand the song bar, whose words are midi-picker.messages.ts's, and the
// control bar, whose words are instrument-bar.messages.ts's.
//
//   a tab            a song written down for guitar, by string and fret
//   Guitar Pro, GP   the app such files come from, kept as they are
//   a MIDI file      a song as notes, not sound; "MIDI" is kept as it is
//   a part           what one instrument plays in a tab
//   a pitched part   a part with notes to play, any that is not drums
//   the canvas       the area the notes are drawn in

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The song bar's own controls ──
  // A phone held upright has one button for all of them, a symbol: its name,
  // which is also the name of the sheet it opens, and its tip.
  optionsName: 'Guitar options',
  optionsTip: 'Sound, view, import & devices',
  // Which guitar plays the song. The label before the choice, which is the
  // heading over it in the sheet, then the choice's name for a screen
  // reader there, and the three it offers.
  sound: 'Sound',
  soundName: 'Instrument sound',
  sounds: select({
    'guitar-acoustic': 'Acoustic',
    'guitar-electric': 'Electric',
    bass: 'Bass',
  }),
  // Which view the room shows (above). The choice's name for a screen
  // reader, which is the heading over it in the sheet, then its name there,
  // and the three views.
  view: 'View',
  viewName: 'Fretboard view',
  views: select({
    interactive: 'Fretboard',
    hero: 'Practice',
    '3d': '3D',
  }),
  // The heading over the two rows below, in the sheet.
  more: 'More',
  // The button that brings in a tab from a file, and its tip. In the sheet
  // it is a row, with a button at its end.
  importGp: 'Import GP',
  importGpTip: 'Import a Guitar Pro tab (or drop one on the canvas)',
  gpTab: 'Guitar Pro tab',
  import: 'Import',
  // The button that shows which microphone and which speaker are in use, to
  // change them, and its tip. In the sheet it is a row, as above.
  devices: 'Devices',
  devicesTip: 'Audio input/output devices',
  audioDevices: 'Audio devices',
  open: 'Open',

  // ── The line under the song bar, for a Guitar Pro file ──
  // What this room adds to the song bar's own line (midi-picker-status
  // .messages.ts), which says it all of a tab that has only drums.
  // While the file is read, with the file's name.
  loading: 'Loading {file}…',
  // The tab is open, by the song's name. `{pitched}` is one of the
  // `pitchedParts` below and `{drums}` one of the `drumParts`: "Loaded Canon
  // in D (3 pitched parts; 1 drum part preserved)".
  loaded: 'Loaded {song} ({pitched})',
  loadedWithDrums: 'Loaded {song} ({pitched}; {drums})',
  pitchedParts: plural({ one: '{n} pitched part', other: '{n} pitched parts' }),
  // Drums are kept with the song, though this room does not play them.
  drumParts: plural({
    one: '{n} drum part preserved',
    other: '{n} drum parts preserved',
  }),
  // The file did not load: no part in it has a note; or its reader said why,
  // in its own words, which are English ones; or it gave no reason.
  noTracks: 'No playable tracks found in this tab.',
  failedBecause: 'Failed to load tab: {reason}',
  failed: 'Failed to load tab',
  // A file picked that is neither: an iPhone offers every file there is.
  pickedOther: 'That file is not a tab. Open a Guitar Pro or MIDI (.mid) file.',

  // ── A file dragged onto the view ──
  // Over the view while the file is held there, and the notice when the file
  // that is let go is of another kind.
  dropToLoad: 'Drop MIDI or Guitar Pro to load',
  dropOther: 'Drop a MIDI (.mid) or Guitar Pro file to load it here.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Play Again',
  close: 'Close',

  // ── Drawn over the strings in the Practice view ──
  // In capitals, as all of this view's words are. How well a note was timed,
  // from the best down, flies up beside the line as it is played or missed.
  timing: select({
    perfect: 'PERFECT',
    great: 'GREAT',
    good: 'GOOD',
    miss: 'MISS',
  }),
  // One line in the middle: the song is about to start, it is paused, or it
  // is over, with the points it earned under that.
  getReady: 'GET READY',
  paused: 'PAUSED',
  finished: 'FINISHED',
  score: 'Score: {score}',
} as const

export type GuitarRoomMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in a store-contents build
 * at 390 by 844, and at 844 by 390 for what a phone held upright does not
 * draw: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. What is not listed wraps, or is a name for a
 * screen reader.
 *
 *   the sheet     a row is 350 px. Headings (`sound`, `view`, `more`) take it
 *                 whole, Inter 600 at 11.2 px in capitals, 1.57 px between
 *                 letters (8.41 px a character). The three sounds and the
 *                 three views have a third each, 108 px of Inter 600 at
 *                 11.84 px (5.94), and the three together can stand at 17. A
 *                 row's label, Inter 400 at 14.72 px (7.27), and its button,
 *                 Inter 600 at 11.84 px with 18 px of padding, split what a
 *                 12 px gap leaves
 *   the line      under the song bar, Inter 400 at 10.88 px (5.37), which
 *                 wraps: a row is 336 px upright, 62 drawn, and 728 px
 *                 sideways between the insets of a phone with a notch, 135
 *                 drawn. Each row more takes 14 px from the view below. The
 *                 name of a file or a song takes 30 letters. `loaded` and
 *                 `pitchedParts` end upright on one row, with the drums on
 *                 two and sideways on one. The words before a reason have
 *                 half a row (`failedBecause`)
 *   dropToLoad    318 px of Inter 700 at 13.76 px (6.96), on one line. Past
 *                 that it goes on two
 *   playAgain, close
 *                 226 px, two thirds of the screen as the score over them
 *                 has (run-score.messages.ts): less a gap and 26 px round
 *                 each word, 166 px of Inter 400 at 12 px (5.93) for the two
 *
 * And drawn on the canvas in the system's monospace, where nothing wraps:
 *
 *   timing        bold 16 px, up to 1.15 times that as it appears (11.08):
 *                 116 px on the first string, from beside the upright line to
 *                 the box with the score. Past that it runs under the box
 *   getReady, paused
 *                 348 px at bold 32 px (19.27) on a canvas of 372 px, whose
 *                 edges cut off the rest
 *   finished      held sideways, at bold 48 px (28.9), 9 end where the box
 *                 with the run's score starts at its widest, and it covers
 *                 the rest
 *   score         under that, in the same 260 px at 18 px (10.84): 24 drawn
 *
 * Each budget gets back what its placeholders count as written over what
 * they draw: `{n}` two digits, `{score}` four, `{file}` and `{song}` thirty
 * letters, and `{pitched}` and `{drums}` the longest their own budgets give.
 */
const BUDGETS = {
  sound: 41,
  sounds: 17,
  view: 41,
  views: 17,
  more: 41,
  gpTab: 26,
  import: 22,
  audioDevices: 26,
  open: 22,
  loading: 38,
  loaded: 28,
  loadedWithDrums: 37,
  pitchedParts: 20,
  drumParts: 72,
  noTracks: 62,
  failedBecause: 39,
  failed: 62,
  dropToLoad: 45,
  playAgain: 19,
  close: 9,
  timing: 10,
  getReady: 18,
  paused: 18,
  finished: 9,
  score: 27,
} as const

export const GUITAR_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:guitar-room',
  EN,
  {
    es: () => import('./guitar-room.messages.es'),
    de: () => import('./guitar-room.messages.de'),
    fr: () => import('./guitar-room.messages.fr'),
    it: () => import('./guitar-room.messages.it'),
    hr: () => import('./guitar-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
