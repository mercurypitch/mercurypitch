// ============================================================
// The instrument bar, the messages: the controls of Piano and Guitar
// ============================================================
//
// TRANSLATOR NOTE. The Piano and Guitar rooms carry a control bar over the
// notes: play and stop, how often the song plays, a MIDI keyboard, what
// shows on the notes, and behind one more button the tempo, the volume, the
// speed and the zoom. Its buttons show symbols: these words are their names
// to a screen reader, and on a computer the tip that shows when the pointer
// rests on one. Both bars say the same words for the same control, and so
// does the Piano room of a phone held upright, which has no bar. So do the
// Guitar room's 3D view, for play, pause, the tempo and the zoom, and its
// drum machine, for the tempo.
//
//   a MIDI keyboard  a piano keyboard connected to the device, "MIDI" kept
//                    as it is
//   a note label     the note's name ("C4") written on it as it falls
//   a cycle          one time through the song, when it plays on repeat
//   BPM              beats per minute, the tempo, kept as it is
//
// The loop buttons, the bar's grip and the steppers beside a number are
// control-bar.messages.ts's.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The transport ──
  play: 'Play',
  pause: 'Pause',
  // The same button once the song is paused: it goes on from there.
  resume: 'Resume',
  stop: 'Stop',

  // ── How often the song plays, in the Piano bar ──
  // The pair's name, then its two buttons.
  playMode: 'Play mode',
  playOnce: 'Play once',
  repeatLoop: 'Repeat loop',
  // On repeat, the field with how many cycles to play.
  repeatCycles: 'Repeat cycles',

  // ── The MIDI keyboard ──
  // The button's name, whichever way it stands, then its tip: what it does
  // next.
  toggleMidi: 'Toggle MIDI keyboard',
  connectMidi: 'Connect MIDI keyboard',
  disconnectMidi: 'Disconnect MIDI keyboard',
  // The list of the keyboards that are connected, and its first entry, for
  // playing with none of them.
  midiDevice: 'MIDI input device',
  noMidiInput: 'No MIDI input',

  // ── What shows on the notes ──
  toggleNoteLabels: 'Toggle note labels',
  // In the Guitar bar: the notes the microphone or the keyboard hears.
  togglePlayedNotes: 'Toggle your played notes',

  // ── The controls behind one more button ──
  // The button, before and after they are open.
  moreControls: 'More controls',
  hideExtraControls: 'Hide extra controls',
  // The tempo, as a number to type and as a slider.
  bpm: 'BPM',
  bpmSlider: 'BPM slider',
  volume: 'Volume',
  playbackSpeed: 'Playback speed',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',

  // ── A notice ──
  // When the microphone button could not open the microphone.
  micUnavailable:
    'Microphone unavailable. Check permissions or the selected input device.',
} as const

export type InstrumentBarMessages = typeof EN

/**
 * The longest text for the one word that is drawn, measured in a
 * store-contents build at 390 by 844: `noMidiInput` is the first entry of
 * the list of keyboards. In the phone's options a select is 170 px at most,
 * which leaves an entry 128 px of Inter 500 at 12 px (5.98 px a character).
 * The bar's own list is as wide as its words. The rest are names and tips,
 * and a notice that wraps.
 */
const BUDGETS = {
  noMidiInput: 21,
} as const

export const INSTRUMENT_BAR = /* @__PURE__ */ defineCopy(
  'i18n:instrument-bar',
  EN,
  {
    es: () => import('./instrument-bar.messages.es'),
    de: () => import('./instrument-bar.messages.de'),
    fr: () => import('./instrument-bar.messages.fr'),
    it: () => import('./instrument-bar.messages.it'),
    hr: () => import('./instrument-bar.messages.hr'),
  },
  { budgets: BUDGETS },
)
