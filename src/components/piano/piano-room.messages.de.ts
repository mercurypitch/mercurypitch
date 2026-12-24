// ============================================================
// The Piano room, in German (de-DE): the page, its canvas and its options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// falling note is `die Note`; `der Ton` is one that sounds.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PianoRoomMessages } from './piano-room.messages'

export const MESSAGES = registerCatalog('i18n:piano-room.de', {
  // ── The two chips over the notes, on a phone ──
  tempoChip: '{bpm}\u00a0BPM · {zoom}\u00a0%',
  tempoChipName: 'Optionen für Tempo und Wiedergabe',
  chooseSong: 'Song wählen',
  pickSong: 'Song wählen',

  // ── The buttons under the notes, on a phone ──
  startMic: 'Mikrofon einschalten',
  singNotes: 'Noten singen',
  stopMic: 'Mikrofon ausschalten',
  labels: 'Namen',
  options: 'Optionen zum Üben',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Wiedergabe',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Geschwindigkeit',
  playMode: 'Wiedergabemodus',
  once: 'Einmal',
  repeat: 'Wiederholen',
  cycles: 'Wiederholungen ({cycle}/{cycles})',
  fewerCycles: 'Weniger Wiederholungen',
  moreCycles: 'Mehr Wiederholungen',
  volume: 'Lautstärke {volume}\u00a0%',
  display: 'Anzeige',
  noteLabels: 'Notennamen',
  zoom: 'Zoom {zoom}\u00a0%',
  input: 'Eingang',
  midiKeyboard: 'MIDI-Keyboard',
  midiInput: 'MIDI-Eingang',

  // ── The track picker, opened from the phone ──
  scoreHint: 'die Spur, zu der du spielst',

  // ── The page on a wider screen ──
  guide: 'Klavier zum Mitspielen',
  dropMidi: 'MIDI-Datei hier ablegen',
  dropNotMidi: 'Leg hier eine .mid- oder .midi-Datei ab, um sie zu laden.',
  preparingNotation: 'Noten werden vorbereitet\u00a0…',

  // ── Drawn over the falling notes ──
  selectSong: 'Wähle einen Song zum Üben',
  score: 'Punkte {score}',
  combo: 'Combo x{combo}!',
  hits: '{hit}/{total}  Fehlt: {missed}',
  getReady: 'Mach dich bereit',
  paused: 'Pausiert',
  bar: 'Takt {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Klavier mit fallenden Noten. Spiel sie mit einem verbundenen MIDI-Keyboard oder mit den Tasten auf dem Bildschirm.',
  activeKeys: plural({
    one: '{n} Taste gedrückt',
    other: '{n} Tasten gedrückt',
  }),

  // ── Two notices ──
  backingNotSaved:
    'Die neue Auswahl der Begleitspuren gilt für diese Sitzung, konnte aber nicht gespeichert werden. Versuch es noch mal.',
  songNotRemoved: '„{song}“ konnte nicht gelöscht werden. Versuch es noch mal.',
} satisfies Translation<PianoRoomMessages>)
