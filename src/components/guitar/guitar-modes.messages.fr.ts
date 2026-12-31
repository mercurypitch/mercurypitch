// ============================================================
// The Guitar room's practice modes, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// scale has the name it has in the Sing room (sing-options.messages.fr.ts). A
// call is `la question` and its response `la réponse`. A note by its letter is
// masculine (`tous les C♯`), so the places found of it are `trouvés`; with its
// noun it is feminine (`la note C♯`), and `trouvée`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarModesMessages } from './guitar-modes.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-modes.fr',
  {
    // ── The lists over the neck ──
    key: 'Tonalité',
    scale: 'Gamme',
    // `Penta`, as guitarists say: the whole word has 20 characters.
    scaleName: select({
      major: 'Majeur',
      'natural-minor': 'Mineur naturel',
      'harmonic-minor': 'Mineur harmonique',
      'melodic-minor': 'Mineur mélodique',
      'pentatonic-major': 'Penta majeure',
      'pentatonic-minor': 'Penta mineure',
      blues: 'Blues',
      dorian: 'Dorien',
      phrygian: 'Phrygien',
      lydian: 'Lydien',
      mixolydian: 'Mixolydien',
      locrian: 'Locrien',
      chromatic: 'Chromatique',
    }),
    mode: 'Mode',
    modeName: select({
      explore: 'Explorer',
      noteQuiz: 'Quiz des notes',
      earTraining: 'Travail d’oreille',
      jam: 'Jam',
      melodyTranscription: 'Mélodie',
      callResponse: 'Question-réponse',
      cagedTrainer: 'CAGED',
      chordProgression: 'Suites d’accords',
      singToFretboard: 'Chant',
      transcriptionTrainer: 'Transcription',
      adaptiveJam: 'Jam adaptative',
      tuner: 'Accordeur',
      riffTracker: 'Riffs',
    }),
    chord: 'Accord',
    noChord: 'Aucun',
    chordChoice: select({
      maj: '{degree} ({root} majeur)',
      min: '{degree} ({root} mineur)',
      dim: '{degree} ({root} diminué)',
      aug: '{degree} ({root} augmenté)',
    }),

    // ── The row a phone folds a mode's controls into ──
    hud: select({
      noteQuiz: 'Quiz des notes',
      earTraining: 'Travail de l’oreille',
      melodyTranscription: 'Mélodies à l’oreille',
      callResponse: 'Question-réponse',
      cagedTrainer: 'Formes CAGED',
      chordProgression: 'Suite d’accords',
      singToFretboard: 'De la voix au manche',
      transcriptionTrainer: 'Transcription',
    }),
    hudOther: 'Commandes d’entraînement',

    // ── What several modes say ──
    score: 'Score {score}',
    streak: 'Série\u00a0: {n}',
    notes: 'Notes\u00a0: {n}',
    skip: 'Passer',
    prev: 'Précédent',
    next: 'Suivant',

    // ── Note quiz ──
    findAll: 'Trouve tous les {note}',
    timeLeft: '{seconds}\u00a0s',
    found: plural({
      one: '{n}/{all} trouvé',
      many: '{n}/{all} trouvés',
      other: '{n}/{all} trouvés',
    }),

    // ── Ear training ──
    difficulty: 'Difficulté',
    difficultyName: select({
      easy: 'Facile (cases 0 à 3)',
      medium: 'Moyen (cases 0 à 7)',
      hard: 'Difficile (tout le manche)',
    }),
    // The answer is right or missed, as in the Ear Lab's drills. After a miss
    // a new note plays, so `Réessaie` would send the player back to this one.
    whatNote: 'Quelle note\u00a0?',
    correct: 'Juste\u00a0!',
    tryAgain: 'À côté',

    // ── Melody ──
    melodyPhase: select({
      playing: 'Écoute…',
      listening: 'À toi\u00a0! Joue la mélodie',
      feedback: 'Résultat',
      idle: 'Tout est prêt',
    }),
    noteOf: 'Note {n}/{all}',
    // Read together: `Phrase`, over `4 notes`, then the button `Nouvelle`.
    length: 'Phrase',
    // No `de` at a million: the list has no room, and goes to 5.
    lengthNotes: plural({
      one: '{n}\u00a0note',
      many: '{n}\u00a0notes',
      other: '{n}\u00a0notes',
    }),
    newPhrase: 'Nouvelle',

    // ── Call and response ──
    callPhase: select({
      callPlaying: 'Écoute la question…',
      callEcho: 'À toi\u00a0! Fais l’écho',
      responsePlaying: 'Écoute la réponse…',
      responseImprov: 'Improvise ta réponse\u00a0!',
      feedback: 'Résultat',
      idle: 'Tout est prêt',
    }),
    echoed: 'Écho\u00a0: {n}/{all}',
    echoDone: 'Écho fini',
    improvDone: 'Impro finie',

    // ── CAGED ──
    shape: 'Forme de {shape}',
    shapeChord: 'Accord\u00a0: {chord}',

    // ── Progressions ──
    start: 'Lancer',
    stop: 'Arrêter',

    // ── Sing ──
    singPhase: select({
      listening: 'Chante une note…',
      locked: 'Trouve la note {note}',
      found: 'Trouvée\u00a0!',
    }),
    totalFound: 'Trouvées\u00a0: {n}',

    // ── Transcribe ──
    transcribe: 'Transcription',
    loadToStart: 'Charge un fichier audio',
    // It names the button `playAudio`.
    pressPlay: 'Tout est prêt. Appuie sur «\u00a0Lecture\u00a0»',
    time: '{time}\u00a0s / {duration}\u00a0s',
    loadAudio: 'Charger l’audio',
    playAudio: 'Lecture',
    pauseAudio: 'Pause',
    stopAudio: 'Stop',
    loop: 'En boucle',
    noLoop: 'Une fois',
    speed: 'Vitesse\u00a0: {rate}×',
    clearNotes: 'Effacer les notes',

    // ── Adaptive Jam ──
    density: '{density}\u00a0n/s',
  } satisfies Translation<GuitarModesMessages>,
  { sameAsEnglish: ['mode', 'noteOf', 'pauseAudio', 'stopAudio'] },
)
