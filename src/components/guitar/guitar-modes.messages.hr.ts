// ============================================================
// The Guitar room's practice modes, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// scale has the name it has in the Sing room (sing-options.messages.hr.ts). A
// call is `poziv` and its response `odgovor`. What the player hears or sings
// is a `ton`, and what is played and counted a `nota`: a note by its letter
// is one too, so `sve C♯` are all of them.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarModesMessages } from './guitar-modes.messages'

export const MESSAGES = registerCatalog('i18n:guitar-modes.hr', {
  // ── The lists over the neck ──
  key: 'Tonalitet',
  scale: 'Ljestvica',
  scaleName: select({
    major: 'Dur',
    'natural-minor': 'Prirodni mol',
    'harmonic-minor': 'Harmonijski mol',
    'melodic-minor': 'Melodijski mol',
    'pentatonic-major': 'Durska pentatonika',
    'pentatonic-minor': 'Molska pentatonika',
    blues: 'Blues',
    dorian: 'Dorski',
    phrygian: 'Frigijski',
    lydian: 'Lidijski',
    mixolydian: 'Miksolidijski',
    locrian: 'Lokrijski',
    chromatic: 'Kromatska',
  }),
  mode: 'Način',
  modeName: select({
    explore: 'Istraži',
    noteQuiz: 'Kviz s notama',
    earTraining: 'Vježbanje sluha',
    jam: 'Jam',
    melodyTranscription: 'Melodija',
    callResponse: 'Poziv i odgovor',
    cagedTrainer: 'CAGED',
    chordProgression: 'Progresije',
    singToFretboard: 'Pjevanje',
    transcriptionTrainer: 'Transkripcija',
    adaptiveJam: 'Prilagodljivi jam',
    tuner: 'Štimer',
    riffTracker: 'Riffovi',
  }),
  chord: 'Akord',
  noChord: 'Nijedan',
  chordChoice: select({
    maj: '{degree} ({root}-\u2060dur)',
    min: '{degree} ({root}-\u2060mol)',
    dim: '{degree} ({root} smanjeni)',
    aug: '{degree} ({root} povećani)',
  }),

  // ── The row a phone folds a mode's controls into ──
  hud: select({
    noteQuiz: 'Kviz s notama',
    earTraining: 'Vježbanje sluha',
    melodyTranscription: 'Melodije po sluhu',
    callResponse: 'Poziv i odgovor',
    cagedTrainer: 'Oblici CAGED',
    chordProgression: 'Progresija akorda',
    singToFretboard: 'Od glasa do hvataljke',
    transcriptionTrainer: 'Transkripcija',
  }),
  hudOther: 'Kontrole za vježbanje',

  // ── What several modes say ──
  score: 'Bodovi {score}',
  streak: 'Niz: {n}',
  notes: 'Note: {n}',
  skip: 'Preskoči',
  prev: 'Natrag',
  next: 'Dalje',

  // ── Note quiz ──
  findAll: 'Nađi sve {note} na vratu',
  timeLeft: '{seconds}\u00a0s',
  found: plural({
    one: 'Nađeno {n}/{all}',
    few: 'Nađeno {n}/{all}',
    other: 'Nađeno {n}/{all}',
  }),

  // ── Ear training ──
  difficulty: 'Težina',
  difficultyName: select({
    easy: 'Lako (polja od 0 do 3)',
    medium: 'Srednje (polja od 0 do 7)',
    hard: 'Teško (cijeli vrat)',
  }),
  // The verdict on the answer. After a miss a new note plays, so
  // `Pokušaj opet` would send the player back to this one.
  whatNote: 'Koji je to ton?',
  correct: 'Točno!',
  tryAgain: 'Ne baš',

  // ── Melody ──
  melodyPhase: select({
    playing: 'Slušaj…',
    listening: 'Ti si na redu! Odsviraj melodiju',
    feedback: 'Rezultat',
    idle: 'Sve je spremno',
  }),
  noteOf: 'Nota {n}/{all}',
  // Read together: `Fraza`, over `4 note`, then the button `Nova fraza`.
  length: 'Fraza',
  lengthNotes: plural({
    one: '{n}\u00a0nota',
    few: '{n}\u00a0note',
    other: '{n}\u00a0nota',
  }),
  newPhrase: 'Nova fraza',

  // ── Call and response ──
  callPhase: select({
    callPlaying: 'Slušaj poziv…',
    callEcho: 'Sad ti! Ponovi poziv',
    responsePlaying: 'Slušaj odgovor…',
    responseImprov: 'Improviziraj odgovor!',
    feedback: 'Rezultat',
    idle: 'Sve je spremno',
  }),
  echoed: 'Jeka: {n}/{all}',
  echoDone: 'Jeka gotova',
  improvDone: 'Solo gotov',

  // ── CAGED ──
  shape: 'Oblik {shape}',
  shapeChord: 'Akord: {chord}',

  // ── Progressions ──
  start: 'Pokreni',
  stop: 'Zaustavi',

  // ── Sing ──
  singPhase: select({
    listening: 'Otpjevaj ton…',
    locked: 'Nađi ton {note}',
    found: 'Nađeno!',
  }),
  totalFound: 'Nađeno: {n}',

  // ── Transcribe ──
  transcribe: 'Transkripcija',
  loadToStart: 'Za početak učitaj snimku',
  // It names the button `playAudio`.
  pressPlay: 'Sve je spremno. Dodirni „Pusti”',
  time: '{time}\u00a0s / {duration}\u00a0s',
  loadAudio: 'Učitaj snimku',
  playAudio: 'Pusti',
  pauseAudio: 'Pauza',
  stopAudio: 'Stani',
  loop: 'U petlji',
  noLoop: 'Jednom',
  speed: 'Brzina: {rate}×',
  clearNotes: 'Izbriši note',

  // ── Adaptive Jam ──
  density: '{density}\u00a0n/s',
} satisfies Translation<GuitarModesMessages>)
