// ============================================================
// The Guitar's riffs, drums, tuner and devices, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A riff is `grabado`, a string `afinada`, the drum machine `parada`: each
// status agrees with what it is said of. A string that sounds too high is
// `alta` and one too low `baja`, as guitarists say, since `aguda` and `grave`
// tell the two E strings apart. `Afinación`, the way the six strings are
// tuned, is said here alone: a singer never reads it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarToolsMessages } from './guitar-tools.messages'

export const MESSAGES = registerCatalog('i18n:guitar-tools.es', {
  // ── The riff tracker ──
  riffPhase: select({
    idle: 'Sin grabar',
    recording: 'Grabando…',
    reviewing: 'Revisión',
    scoring: 'Puntuación',
  }),
  record: 'Grabar',
  recordName: 'Empezar a grabar un riff',
  stopRecording: 'Parar',
  stopRecordingName: 'Parar la grabación',
  recordAgain: 'Regrabar',
  recordAgainName: 'Grabar otro riff',
  scoreRiff: 'Puntuar',
  scoreRiffName: 'Puntuar el riff',
  clear: 'Borrar',
  seconds: '{n}\u00a0s',
  target: 'Melodía de referencia (notas o MIDI):',
  targetName: 'Notas de la melodía de referencia',
  targetHint: 'Ej.: E4, G4, A4 o 64, 67, 69',
  set: 'Usar',
  setName: 'Usar esta melodía de referencia',
  recorded: plural({
    one: 'Grabado ({n} nota)',
    many: 'Grabado ({n} de notas)',
    other: 'Grabado ({n} notas)',
  }),
  noteTip: '{note} · {hz}\u00a0Hz · {time}',
  score: 'Puntuación',
  points: plural({
    one: '{n} punto',
    many: '{n} de puntos',
    other: '{n} puntos',
  }),
  riffIntro:
    'Graba un riff tocando la guitarra cerca del micrófono y, después, compáralo con una melodía de referencia para puntuarlo.',

  // ── The drum machine ──
  drumMachine: 'Caja de ritmos',
  play: 'Oír',
  stop: 'Parar',
  drumsAre: select({ playing: 'Sonando', stopped: 'Parada' }),
  preset: 'Ritmo',
  presetName: select({
    'basic-rock': 'Rock básico',
    funk: 'Funk',
    'hip-hop': 'Hip hop',
    jazz: 'Jazz',
    latin: 'Latino',
    empty: 'Vacío',
  }),
  // `C` is `cerrado` and `A` `abierto`; a tom is `agudo`, `medio` or `grave`.
  drumName: select({
    kick: 'Bombo',
    snare: 'Caja',
    'hh-closed': 'Plato C',
    'hh-open': 'Plato A',
    'tom-high': 'Tom A',
    'tom-mid': 'Tom M',
    'tom-low': 'Tom G',
    crash: 'Crash',
  }),
  testDrum: 'Probar {drum}',
  drumStep: '{drum}, paso {n}',

  // ── The tuner ──
  tuning: 'Afinación',
  standardTuning: 'Estándar',
  halfStepDown: 'Un semitono abajo',
  playString: 'Toca una cuerda…',
  tuned: select({
    inTune: 'Afinada',
    close: 'Casi',
    sharp: 'Alta',
    flat: 'Baja',
  }),
  locked: 'Lista',
  ofTwo: select({ low: '{string} (grave)', high: '{string} (aguda)' }),
  tuneString: 'Oír y afinar la cuerda {string}',
  toneOf: 'Oír el sonido de referencia de {string}',

  // ── The audio devices ──
  input: 'Entrada',
  output: 'Salida',
  systemDefault: 'Predeterminada del sistema',
  inputNumber: 'Entrada {n}',
  outputNumber: 'Salida {n}',
  signal: 'Señal',
  levelTip: 'Nivel de entrada en directo',
  turnOnInput:
    'Activa la entrada para ver los nombres de los dispositivos y la señal.',
  enableInput: 'Activar la entrada',

  // ── Where the guitar's sound goes ──
  // The three stops are narrow. The combo's number comes first, so that a
  // small phone that cuts the line keeps it.
  flow: 'Recorrido de la señal',
  source: 'Fuente',
  detected: 'Nota',
  scoring: 'Puntos',
  sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Teclas' }),
  combo: plural({
    one: 'x{n} combo',
    many: 'x{n} combo',
    other: 'x{n} combo',
  }),
  ready: 'Listo',
} satisfies Translation<GuitarToolsMessages>)
