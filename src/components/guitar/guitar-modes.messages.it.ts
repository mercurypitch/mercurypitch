// ============================================================
// The Guitar room's practice modes, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// scale has the name it has in the Sing room (sing-options.messages.it.ts). A
// call is `la domanda` and its response `la risposta`. A note is feminine and
// stands without an article: `ogni C♯`, `la nota C♯`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarModesMessages } from './guitar-modes.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-modes.it',
  {
    // ── The lists over the neck ──
    key: 'Tonalità',
    scale: 'Scala',
    // `Penta`, as guitarists say: the whole word has 20 characters.
    scaleName: select({
      major: 'Maggiore',
      'natural-minor': 'Minore naturale',
      'harmonic-minor': 'Minore armonica',
      'melodic-minor': 'Minore melodica',
      'pentatonic-major': 'Penta maggiore',
      'pentatonic-minor': 'Penta minore',
      blues: 'Blues',
      dorian: 'Dorico',
      phrygian: 'Frigio',
      lydian: 'Lidio',
      mixolydian: 'Misolidio',
      locrian: 'Locrio',
      chromatic: 'Cromatica',
    }),
    mode: 'Modalità',
    modeName: select({
      explore: 'Esplora',
      noteQuiz: 'Quiz delle note',
      earTraining: 'Ear training',
      jam: 'Jam',
      melodyTranscription: 'Melodia',
      callResponse: 'Domanda e risposta',
      cagedTrainer: 'CAGED',
      chordProgression: 'Progressioni',
      singToFretboard: 'Canto',
      transcriptionTrainer: 'Trascrizione',
      adaptiveJam: 'Jam adattiva',
      tuner: 'Accordatore',
      riffTracker: 'Riff',
    }),
    chord: 'Accordo',
    noChord: 'Nessuno',
    chordChoice: select({
      maj: '{degree} ({root} maggiore)',
      min: '{degree} ({root} minore)',
      dim: '{degree} ({root} diminuito)',
      aug: '{degree} ({root} aumentato)',
    }),

    // ── The row a phone folds a mode's controls into ──
    hud: select({
      noteQuiz: 'Quiz delle note',
      earTraining: 'Ear training',
      melodyTranscription: 'Melodie a orecchio',
      callResponse: 'Domanda e risposta',
      cagedTrainer: 'Forme CAGED',
      chordProgression: 'Progressione di accordi',
      singToFretboard: 'Dalla voce alla tastiera',
      transcriptionTrainer: 'Trascrizione',
    }),
    hudOther: 'Controlli di allenamento',

    // ── What several modes say ──
    score: 'Punti {score}',
    streak: 'Serie: {n}',
    notes: 'Note: {n}',
    skip: 'Salta',
    prev: 'Indietro',
    next: 'Avanti',

    // ── Note quiz ──
    findAll: 'Trova ogni {note} sul manico',
    timeLeft: '{seconds}\u00a0s',
    found: plural({
      one: '{n}/{all} trovata',
      many: '{n}/{all} trovate',
      other: '{n}/{all} trovate',
    }),

    // ── Ear training ──
    difficulty: 'Difficoltà',
    difficultyName: select({
      easy: 'Facile (tasti da 0 a 3)',
      medium: 'Media (tasti da 0 a 7)',
      hard: 'Difficile (tutto il manico)',
    }),
    // The verdict on the note that was tapped. After a miss a new note plays,
    // so `Riprova` would send the player back to this one.
    whatNote: 'Che nota è?',
    correct: 'Giusta!',
    tryAgain: 'Non proprio',

    // ── Melody ──
    melodyPhase: select({
      playing: 'Ascolta…',
      listening: 'Tocca a te! Suona la melodia',
      feedback: 'Risultato',
      idle: 'Tutto pronto',
    }),
    noteOf: 'Nota {n}/{all}',
    // Read together: `Frase`, over `4 note`, then the button `Nuova frase`.
    length: 'Frase',
    // No `di` at a million: the list has no room, and goes to 5.
    lengthNotes: plural({
      one: '{n}\u00a0nota',
      many: '{n}\u00a0note',
      other: '{n}\u00a0note',
    }),
    newPhrase: 'Nuova frase',

    // ── Call and response ──
    callPhase: select({
      callPlaying: 'Ascolta la domanda…',
      callEcho: 'Tocca a te! Fai l’eco',
      responsePlaying: 'Ascolta la risposta…',
      responseImprov: 'Rispondi improvvisando!',
      feedback: 'Risultato',
      idle: 'Tutto pronto',
    }),
    echoed: 'Eco: {n}/{all}',
    echoDone: 'Eco finita',
    improvDone: 'Impro finita',

    // ── CAGED ──
    shape: 'Forma di {shape}',
    shapeChord: 'Accordo: {chord}',

    // ── Progressions ──
    start: 'Avvia',
    stop: 'Stop',

    // ── Sing ──
    singPhase: select({
      listening: 'Canta una nota…',
      locked: 'Trova la nota {note}',
      found: 'Trovata!',
    }),
    totalFound: 'Trovate: {n}',

    // ── Transcribe ──
    transcribe: 'Trascrizione',
    loadToStart: 'Carica un brano per iniziare',
    // It names the button `playAudio`.
    pressPlay: 'Tutto pronto. Tocca “Riproduci”',
    time: '{time}\u00a0s / {duration}\u00a0s',
    loadAudio: 'Carica un brano',
    playAudio: 'Riproduci',
    pauseAudio: 'Pausa',
    stopAudio: 'Stop',
    loop: 'In loop',
    noLoop: 'Una volta',
    speed: 'Velocità: {rate}×',
    clearNotes: 'Cancella le note',

    // ── Adaptive Jam ──
    density: '{density}\u00a0n/s',
  } satisfies Translation<GuitarModesMessages>,
  { sameAsEnglish: ['stop', 'stopAudio'] },
)
