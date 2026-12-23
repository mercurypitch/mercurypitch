// ============================================================
// The Piano room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The options say what the Sing room's say (sing-options.messages.es.ts), and
// the song list's words are midi-picker.messages.es.ts.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PianoRoomMessages } from './piano-room.messages'

export const MESSAGES = registerCatalog('i18n:piano-room.es', {
  // ── The two chips over the notes, on a phone ──
  tempoChip: '{bpm}\u00a0BPM · {zoom}\u00a0%',
  tempoChipName: 'Opciones de tempo y reproducción',
  chooseSong: 'Elegir una canción',
  pickSong: 'Elegir una canción',

  // ── The buttons under the notes, on a phone ──
  startMic: 'Activar el micrófono',
  singNotes: 'Cantar las notas',
  stopMic: 'Desactivar el micrófono',
  labels: 'Nombres',
  options: 'Opciones de práctica',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Reproducción',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Velocidad',
  playMode: 'Modo de reproducción',
  once: 'Una vez',
  repeat: 'En bucle',
  cycles: 'Repeticiones ({cycle}/{cycles})',
  fewerCycles: 'Menos repeticiones',
  moreCycles: 'Más repeticiones',
  volume: 'Volumen {volume}\u00a0%',
  display: 'Pantalla',
  noteLabels: 'Nombres de las notas',
  zoom: 'Zoom {zoom}\u00a0%',
  input: 'Entrada',
  midiKeyboard: 'Teclado MIDI',
  midiInput: 'Entrada MIDI',

  // ── The track picker, opened from the phone ──
  scoreHint: 'la pista con la que tocas',

  // ── The page on a wider screen ──
  guide: 'Guía de piano',
  dropMidi: 'Suelta el archivo MIDI para cargarlo',
  dropNotMidi: 'Suelta aquí un archivo .mid o .midi para cargarlo.',
  preparingNotation: 'Preparando la partitura…',

  // ── Drawn over the falling notes ──
  selectSong: 'Elige una canción para practicar',
  score: 'Puntos {score}',
  combo: '¡Combo x{combo}!',
  hits: '{hit}/{total}  Fallos: {missed}',
  getReady: 'Prepárate…',
  paused: 'En pausa',
  bar: 'Compás {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Piano con notas que caen. Tócalas con un teclado MIDI conectado o con las teclas de la pantalla.',
  activeKeys: plural({
    one: '{n} tecla pulsada',
    many: '{n} de teclas pulsadas',
    other: '{n} teclas pulsadas',
  }),

  // ── Two notices ──
  backingNotSaved:
    'El cambio de las pistas de acompañamiento vale para esta sesión, pero no se ha podido guardar. Vuelve a intentarlo.',
  songNotRemoved: 'No se ha podido eliminar {song}. Vuelve a intentarlo.',
} satisfies Translation<PianoRoomMessages>)
