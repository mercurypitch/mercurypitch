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
// Every `{name}` in this file is a number.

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
  activeKeys: plural({ other: '{n} active piano keys' }),

  // ── A notice ──
  // The choice of the tracks that play along could not be kept.
  backingNotSaved:
    'Backing-track choice changed for this session but could not be saved. Try again.',
} as const

export type PianoRoomMessages = typeof EN

export const PIANO_ROOM = /* @__PURE__ */ defineCopy('i18n:piano-room', EN)
