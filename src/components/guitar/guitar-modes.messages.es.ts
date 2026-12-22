// ============================================================
// The Guitar room's practice modes, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A note is masculine (`el C#`, `todos los C#`), a scale, a phrase and a call
// feminine. A scale has the name it has in the Sing room
// (sing-options.messages.es.ts). A button in the rows over the neck says the
// shortest word that is clear: `Oír`, as in the song picker.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarModesMessages } from './guitar-modes.messages'

export const MESSAGES = registerCatalog('i18n:guitar-modes.es', {
  // ── The lists over the neck ──
  key: 'Tonalidad',
  scale: 'Escala',
  scaleName: select({
    major: 'Mayor',
    'natural-minor': 'Menor natural',
    'harmonic-minor': 'Menor armónica',
    'melodic-minor': 'Menor melódica',
    'pentatonic-major': 'Pentatónica mayor',
    'pentatonic-minor': 'Pentatónica menor',
    blues: 'Blues',
    dorian: 'Dórico',
    phrygian: 'Frigio',
    lydian: 'Lidio',
    mixolydian: 'Mixolidio',
    locrian: 'Locrio',
    chromatic: 'Cromática',
  }),
  mode: 'Modo',
  modeName: select({
    explore: 'Explorar',
    noteQuiz: 'Encuentra la nota',
    earTraining: 'Entrenar el oído',
    jam: 'Jam',
    melodyTranscription: 'Melodía',
    callResponse: 'Llamada-respuesta',
    cagedTrainer: 'CAGED',
    chordProgression: 'Progresiones',
    singToFretboard: 'Cantar',
    transcriptionTrainer: 'Transcribir',
    adaptiveJam: 'Jam adaptativa',
    tuner: 'Afinador',
    riffTracker: 'Riffs',
  }),
  chord: 'Acorde',
  noChord: 'Ninguno',
  chordChoice: select({
    maj: '{degree} ({root} mayor)',
    min: '{degree} ({root} menor)',
    dim: '{degree} ({root} disminuido)',
    aug: '{degree} ({root} aumentado)',
  }),

  // ── The row a phone folds a mode's controls into ──
  hud: select({
    noteQuiz: 'Encuentra la nota',
    earTraining: 'Entrenar el oído',
    melodyTranscription: 'Transcribir melodías',
    callResponse: 'Llamada y respuesta',
    cagedTrainer: 'Formas CAGED',
    chordProgression: 'Progresión de acordes',
    singToFretboard: 'De la voz al mástil',
    transcriptionTrainer: 'Transcripción',
  }),
  hudOther: 'Controles de práctica',

  // ── What several modes say ──
  score: 'Puntos {score}',
  streak: 'Racha: {n}',
  notes: 'Notas: {n}',
  skip: 'Omitir',
  prev: 'Anterior',
  next: 'Siguiente',

  // ── Note quiz ──
  findAll: 'Encuentra todos los {note}',
  timeLeft: '{seconds}\u00a0s',
  found: plural({
    one: 'Llevas {n}/{all}',
    many: 'Llevas {n}/{all}',
    other: 'Llevas {n}/{all}',
  }),

  // ── Ear training ──
  difficulty: 'Dificultad',
  difficultyName: select({
    easy: 'Fácil (trastes 0 a 3)',
    medium: 'Media (trastes 0 a 7)',
    hard: 'Difícil (todo el mástil)',
  }),
  whatNote: '¿Qué nota es?',
  correct: '¡Correcto!',
  // A new note plays a moment later.
  tryAgain: 'Prueba otra',

  // ── Melody ──
  melodyPhase: select({
    playing: 'Escucha…',
    listening: '¡Tu turno! Toca la melodía',
    feedback: 'Resultado',
    idle: 'Todo listo',
  }),
  noteOf: 'Nota {n}/{all}',
  length: 'Largo',
  lengthNotes: plural({
    one: '{n} nota',
    many: '{n} notas',
    other: '{n} notas',
  }),
  newPhrase: 'Nueva frase',

  // ── Call and response ──
  callPhase: select({
    callPlaying: 'Escucha la llamada…',
    callEcho: '¡Tu turno! Repítela',
    responsePlaying: 'Escucha la respuesta…',
    responseImprov: '¡Improvisa tu respuesta!',
    feedback: 'Resultado de la ronda',
    idle: 'Todo listo',
  }),
  echoed: 'Eco: {n}/{all}',
  echoDone: 'Hecho',
  improvDone: 'Hecho',

  // ── CAGED ──
  shape: 'Forma de {shape}',
  shapeChord: 'Acorde: {chord}',

  // ── Progressions ──
  start: 'Empezar',
  stop: 'Parar',

  // ── Sing ──
  singPhase: select({
    listening: 'Canta una nota…',
    locked: 'Encuentra el {note}',
    found: '¡Ahí está!',
  }),
  totalFound: 'Encontradas: {n}',

  // ── Transcribe ──
  transcribe: 'Transcribir',
  loadToStart: 'Carga un audio para empezar',
  pressPlay: 'Todo listo. Toca «Oír»',
  time: '{time}\u00a0s / {duration}\u00a0s',
  loadAudio: 'Cargar audio',
  playAudio: 'Oír',
  pauseAudio: 'Pausar',
  stopAudio: 'Parar',
  loop: 'En bucle',
  noLoop: 'Una vez',
  speed: 'Velocidad: {rate}x',
  clearNotes: 'Borrar notas',

  // ── Adaptive Jam ──
  density: '{density}\u00a0n/s',
} satisfies Translation<GuitarModesMessages>)
