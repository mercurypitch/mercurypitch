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
  // A phone held upright has one button for all of them: its word, then its
  // name, which is also the name of the sheet it opens, and its tip.
  options: 'Options',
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
  // The tab has no part this room can play, only drums. `{n}` counts them.
  drumsOnly: plural({
    one: 'Imported {song}: {n} drum part preserved; this pitch view cannot play them',
    other:
      'Imported {song}: {n} drum parts preserved; this pitch view cannot play them',
  }),
  // The file did not load: no part in it has a note, or it gave no reason.
  noTracks: 'No playable tracks found in this tab.',
  failed: 'Failed to load tab',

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

export const GUITAR_ROOM = /* @__PURE__ */ defineCopy('i18n:guitar-room', EN)
