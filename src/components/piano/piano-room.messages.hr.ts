// ============================================================
// The Piano room, in Croatian (hr-HR): the page, its canvas and its options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// options say what the Sing room's say (sing-options.messages.hr.ts), and the
// song list's words are midi-picker.messages.hr.ts's. What is opened here is a
// `skladba`; in that list, which the Sing room shares, a song is a `pjesma`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PianoRoomMessages } from './piano-room.messages'

export const MESSAGES = registerCatalog('i18n:piano-room.hr', {
  // ── The two chips over the notes, on a phone ──
  tempoChip: '{bpm}\u00a0BPM · {zoom}\u00a0%',
  tempoChipName: 'Opcije tempa i reprodukcije',
  chooseSong: 'Odaberi pjesmu',
  pickSong: 'Odaberi pjesmu',

  // ── The buttons under the notes, on a phone ──
  startMic: 'Uključi mikrofon',
  singNotes: 'Pjevaj note',
  stopMic: 'Isključi mikrofon',
  labels: 'Imena',
  options: 'Opcije vježbanja',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Reprodukcija',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Brzina',
  playMode: 'Način',
  once: 'Jednom',
  repeat: 'Ponavljaj',
  cycles: 'Ponavljanja ({cycle}/{cycles})',
  fewerCycles: 'Manje ponavljanja',
  moreCycles: 'Više ponavljanja',
  volume: 'Glasnoća {volume}\u00a0%',
  display: 'Prikaz',
  noteLabels: 'Imena tonova',
  zoom: 'Povećanje {zoom}\u00a0%',
  input: 'Ulaz',
  midiKeyboard: 'MIDI klavijatura',
  midiInput: 'MIDI ulaz',

  // ── The track picker, opened from the phone ──
  // After `Boduje se:`.
  scoreHint: 'traka uz koju sviraš',

  // ── The page on a wider screen ──
  guide: 'Soba Klavir',
  dropMidi: 'Dovuci datoteku MIDI ovamo',
  dropNotMidi: 'Ovamo dovuci datoteku .mid ili\u00a0.midi.',
  preparingNotation: 'Priprema nota…',

  // ── Drawn over the falling notes ──
  selectSong: 'Odaberi pjesmu i počni vježbati',
  score: 'Bodovi {score}',
  combo: 'Combo ×{combo}!',
  // The notes that went by, counted: `Promašeno` is too wide beside a combo.
  hits: '{hit}/{total}  Mimo: {missed}',
  getReady: 'Pripremi se…',
  paused: 'Pauzirano',
  bar: 'Takt {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Klavir s notama koje padaju. Sviraj ih na povezanoj MIDI klavijaturi ili na tipkama na zaslonu.',
  activeKeys: plural({
    one: '{n}\u00a0pritisnuta tipka',
    few: '{n}\u00a0pritisnute tipke',
    other: '{n}\u00a0pritisnutih tipki',
  }),

  // ── Two notices ──
  backingNotSaved:
    'Novi izbor traka za pratnju zasad vrijedi, ali nije spremljen. Pokušaj\u00a0ponovo.',
  // It is taken off the shared list, where a song is a `pjesma`.
  songNotRemoved: 'Pjesma „{song}” nije izbrisana. Pokušaj\u00a0ponovo.',
} satisfies Translation<PianoRoomMessages>)
