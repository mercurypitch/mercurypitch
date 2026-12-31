// ============================================================
// The Piano room, the messages: the page, its canvas and its options
// ============================================================
//
// TRANSLATOR NOTE. In the Piano room the notes of a song fall onto a
// keyboard drawn along the foot of the screen, and the player plays or sings
// each as it lands. A phone held upright has two chips over the notes, a row
// of buttons under them and a sheet of options; a wider screen has a song
// bar and a control bar instead, whose words are midi-picker.messages.ts's
// and instrument-bar.messages.ts's. The options sheet is built as the Sing
// room's is (sing-options.messages.ts): a row they share, such as the tempo
// or the speed, says the same in both.
//
//   a MIDI file      a song as notes, not sound, ".mid" or ".midi"; "MIDI"
//                    is kept as it is
//   a MIDI keyboard  a piano keyboard connected to the device
//   a note label     the note's name ("C4") written on it as it falls
//   a cycle          one time through the song, when it plays on repeat
//   a combo          notes hit one after another without a miss
//   a backing track  a track of the song that plays along and is not scored
//   BPM              beats per minute, the tempo, kept as it is
//
// Every `{name}` in this file is a number, but `{song}`, a song's name.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The two chips over the notes, on a phone ──
  // The first says the tempo and how far the notes are zoomed in, and opens
  // the options: its text, and its name for a screen reader.
  tempoChip: '{bpm} BPM · {zoom}%',
  tempoChipName: 'Tempo and playback options',
  // The second says the song and opens the list of songs: its name, and its
  // text while no song is chosen.
  chooseSong: 'Choose a song',
  pickSong: 'Pick a song',

  // ── The buttons under the notes, on a phone ──
  // The microphone's: its name and its tip, which are one while it listens.
  startMic: 'Start the mic',
  singNotes: 'Sing the notes',
  stopMic: 'Stop the mic',
  // The button that turns the note labels on and off: its word.
  labels: 'Labels',
  // The name of the button with three dots, and of the sheet it opens.
  options: 'Practice options',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Playback',
  tempo: 'Tempo {bpm} BPM',
  // How fast the song plays: its options are 0.5×, 1×, 2× and the like.
  speed: 'Speed',
  // How often it plays: once, or on repeat.
  playMode: 'Play mode',
  once: 'Once',
  repeat: 'Repeat',
  // On repeat: the cycle that is playing, of all of them ("Cycles (2/4)"),
  // and the names of the two buttons that change how many there are.
  cycles: 'Cycles ({cycle}/{cycles})',
  fewerCycles: 'Fewer cycles',
  moreCycles: 'More cycles',
  volume: 'Volume {volume}%',
  display: 'Display',
  // A switch: its row and its name. Also the tip of the Labels button.
  noteLabels: 'Note labels',
  zoom: 'Zoom {zoom}%',
  input: 'Input',
  // A switch: its row and its name.
  midiKeyboard: 'MIDI keyboard',
  // The row with the list of the keyboards that are connected.
  midiInput: 'MIDI input',

  // ── The track picker, opened from the phone ──
  // What the track to score is for, after "Score:".
  scoreHint: 'the track you play against',

  // ── The page on a wider screen ──
  // The room's name, over what the view in use shows.
  guide: 'Piano guide',
  // Over the notes while a file is dragged onto them, and the notice when
  // the file that is let go is not a MIDI file.
  dropMidi: 'Drop MIDI to load',
  dropNotMidi: 'Drop a .mid or .midi file to load it here.',
  // While the view with the song as sheet music loads.
  preparingNotation: 'Preparing notation…',

  // ── Drawn over the falling notes ──
  // With no song chosen, one line in the middle.
  selectSong: 'Select a song to start practicing',
  // Along the top while a song plays: the score at the left, a combo in the
  // middle ("12x Combo!"), and at the right the notes hit, of all of them,
  // and the notes missed ("37/40  Miss: 3").
  score: 'Score: {score}',
  combo: '{combo}x Combo!',
  hits: '{hit}/{total}  Miss: {missed}',
  // Under the notes hit: the song is about to start, or it is paused.
  getReady: 'Get Ready...',
  paused: 'Paused',
  // Beside each bar's line, small: the bar's number.
  bar: 'Bar {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Falling-notes piano. Play the falling notes with a connected MIDI keyboard or the on-screen piano keys.',
  // How many keys are held down.
  activeKeys: plural({
    one: '{n} active piano key',
    other: '{n} active piano keys',
  }),

  // ── Two notices ──
  // The choice of the tracks that play along could not be kept.
  backingNotSaved:
    'Backing-track choice changed for this session but could not be saved. Try again.',
  // A song the player imported and tried to remove from the list is still
  // there.
  songNotRemoved: '{song} could not be removed. Try again.',
} as const

export type PianoRoomMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in a store-contents build
 * at 390 by 844, and at 844 by 390 for what a phone held upright does not
 * draw: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. What is not listed wraps, or is a name for a
 * screen reader.
 *
 *   the chips      Inter 600 at 11.84 px (5.94 px a character). They share
 *                  366 px, the song's at most 179.4 of them, so the tempo's
 *                  has 154.6 px less its padding, 26 drawn, and Pick a song
 *                  144.5 px after its mark
 *   labels         96 px of Inter 700 at 11.84 px (5.99) while a song plays:
 *                  the row less its four round buttons, the gaps and the
 *                  button's padding
 *   the options    a row is 350 px: its label, a 12 px gap and its control.
 *                  Headings take it whole, Inter 600 at 11.2 px in capitals,
 *                  1.57 px between letters (8.41). Labels are Inter 400 at
 *                  14.72 px (7.27): Tempo and Volume 198 px beside a slider,
 *                  27 drawn, Speed 262 px, Play mode and MIDI input 168 px
 *                  beside a select at its 170 px at most, Cycles 222 px
 *                  beside its stepper, 30 drawn, a switch's row 294 px, and
 *                  Zoom 258 px beside its two buttons, 35 drawn. Once and
 *                  Repeat stand in such a select: 128 px of Inter 500 at
 *                  12 px (5.98)
 *   guide          384 px of the system's monospace at 10.4 px in capitals,
 *                  0.94 px between letters (7.19): the bar over the notes
 *                  between a phone's insets, 750 px, less what its two
 *                  buttons take (practice-view.messages.ts)
 *   dropMidi       712 px of Inter 700 at 13.76 px (6.96) between the same
 *                  insets
 *
 * And drawn on the canvas in the system's sans serif, at 390 px:
 *
 *   selectSong     362 px at 18 px (8.28)
 *   score, combo   bold 20 px (9.95), on one line. The score of four digits
 *                  comes within 12 px of a combo of two already, so it has
 *                  the English's own length. The combo stands in the middle:
 *                  121 px from such a score to as far on the other side, 12
 *                  drawn. Longer words, a longer score or a narrower phone
 *                  bring both down in size together, so they never meet
 *   hits           116 px at the right of a combo of two digits, at 13 px
 *                  (5.98): 19 drawn
 *   getReady, paused
 *                  the same 116 px, bold 14 px (6.97)
 *   bar            81 px at 10 px (4.6), the width of the two lowest keys,
 *                  whose notes pass over it: 17 drawn
 *
 * Each budget gets back what its placeholders count as written over what
 * they draw: `{bpm}`, `{zoom}`, `{volume}`, `{hit}`, `{total}` and `{bar}`
 * three digits, `{cycle}`, `{cycles}`, `{combo}` and `{missed}` two, and
 * `{score}` four.
 */
const BUDGETS = {
  tempoChip: 31,
  pickSong: 24,
  labels: 16,
  playback: 41,
  tempo: 29,
  speed: 36,
  playMode: 23,
  once: 21,
  repeat: 21,
  cycles: 41,
  volume: 32,
  display: 41,
  noteLabels: 40,
  zoom: 38,
  input: 41,
  midiKeyboard: 40,
  midiInput: 23,
  guide: 53,
  dropMidi: 102,
  selectSong: 43,
  score: 14,
  combo: 17,
  hits: 31,
  getReady: 16,
  paused: 16,
  bar: 19,
} as const

export const PIANO_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:piano-room',
  EN,
  {
    es: () => import('./piano-room.messages.es'),
    de: () => import('./piano-room.messages.de'),
    fr: () => import('./piano-room.messages.fr'),
    it: () => import('./piano-room.messages.it'),
    hr: () => import('./piano-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
