// ============================================================
// The Guitar room's practice modes, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). What
// a singer or a guitar sounds is `der Ton`, so these modes count `Töne`. A
// call is `die Phrase`, the app's response `die Antwort`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarModesMessages } from './guitar-modes.messages'

export const MESSAGES = registerCatalog(
  'i18n:guitar-modes.de',
  {
    // ── The lists over the neck: the label of each, and what it offers ──
    key: 'Tonart',
    scale: 'Tonleiter',
    scaleName: select({
      major: 'Dur',
      'natural-minor': 'Natürliches Moll',
      'harmonic-minor': 'Harmonisches Moll',
      'melodic-minor': 'Melodisches Moll',
      'pentatonic-major': 'Dur-Pentatonik',
      'pentatonic-minor': 'Moll-Pentatonik',
      blues: 'Blues',
      dorian: 'Dorisch',
      phrygian: 'Phrygisch',
      lydian: 'Lydisch',
      mixolydian: 'Mixolydisch',
      locrian: 'Lokrisch',
      chromatic: 'Chromatisch',
    }),
    mode: 'Modus',
    modeName: select({
      explore: 'Entdecken',
      noteQuiz: 'Tonquiz',
      earTraining: 'Gehörbildung',
      jam: 'Jammen',
      melodyTranscription: 'Melodie',
      callResponse: 'Call and Response',
      cagedTrainer: 'CAGED',
      chordProgression: 'Akkordfolgen',
      singToFretboard: 'Singen',
      transcriptionTrainer: 'Transkribieren',
      adaptiveJam: 'Adaptive Jam',
      tuner: 'Stimmgerät',
      riffTracker: 'Riff-Tracker',
    }),
    chord: 'Akkord',
    noChord: 'Keiner',
    chordChoice: select({
      maj: '{degree} ({root}-\u2060Dur)',
      min: '{degree} ({root}-\u2060Moll)',
      dim: '{degree} ({root} vermindert)',
      aug: '{degree} ({root} übermäßig)',
    }),

    // ── The row a phone folds a mode's controls into ──
    hud: select({
      noteQuiz: 'Tonquiz',
      earTraining: 'Gehörbildung',
      melodyTranscription: 'Melodien nach Gehör',
      callResponse: 'Call and Response',
      cagedTrainer: 'CAGED-Formen',
      chordProgression: 'Akkordfolge',
      singToFretboard: 'Vom Singen aufs Griffbrett',
      transcriptionTrainer: 'Transkription',
    }),
    hudOther: 'Optionen zum Üben',

    // ── What several modes say ──
    score: 'Punkte {score}',
    streak: 'Serie: {n}',
    notes: 'Töne: {n}',
    // `Weiter` for "Skip" too: `Auslassen` is wider than its button, which
    // leaves this round for the next.
    skip: 'Weiter',
    prev: 'Zurück',
    next: 'Weiter',

    // ── Note quiz ──
    findAll: 'Finde alle {note} am Hals',
    timeLeft: '{seconds}\u00a0s',
    found: plural({
      one: '{n}/{all} gefunden',
      other: '{n}/{all} gefunden',
    }),

    // ── Ear training ──
    difficulty: 'Schwierigkeit',
    difficultyName: select({
      easy: 'Leicht (Bünde 0 bis 3)',
      medium: 'Mittel (Bünde 0 bis 7)',
      hard: 'Schwer (ganzer Hals)',
    }),
    whatNote: 'Welcher Ton ist das?',
    correct: 'Richtig!',
    tryAgain: 'Noch mal',

    // ── Melody ──
    melodyPhase: select({
      playing: 'Hör zu\u00a0…',
      listening: 'Du bist dran! Spiel die Melodie',
      feedback: 'Auswertung',
      idle: 'Bereit',
    }),
    noteOf: 'Ton {n}/{all}',
    length: 'Länge',
    lengthNotes: plural({ one: '{n} Ton', other: '{n} Töne' }),
    newPhrase: 'Neue Phrase',

    // ── Call and response ──
    callPhase: select({
      callPlaying: 'Hör dir die Phrase an\u00a0…',
      callEcho: 'Jetzt du! Spiel sie nach',
      responsePlaying: 'Hör dir die Antwort an\u00a0…',
      responseImprov: 'Jetzt improvisierst du!',
      feedback: 'So war die Runde',
      idle: 'Bereit',
    }),
    echoed: 'Echo: {n}/{all}',
    echoDone: 'Echo fertig',
    improvDone: 'Impro fertig',

    // ── CAGED ──
    shape: '{shape}-Form',
    shapeChord: 'Akkord: {chord}',

    // ── Progressions ──
    start: 'Starten',
    stop: 'Stopp',

    // ── Sing ──
    singPhase: select({
      listening: 'Sing einen Ton\u00a0…',
      locked: 'Finde {note}',
      found: 'Gefunden!',
    }),
    totalFound: 'Gefunden: {n}',

    // ── Transcribe ──
    transcribe: 'Transkribieren',
    loadToStart: 'Lade zuerst eine Aufnahme',
    // It names the button `playAudio`.
    pressPlay: 'Bereit. Tippe auf „Hören“',
    time: '{time}\u00a0s / {duration}\u00a0s',
    loadAudio: 'Aufnahme laden',
    playAudio: 'Hören',
    pauseAudio: 'Pause',
    stopAudio: 'Stopp',
    loop: 'Loop',
    noLoop: 'Loop aus',
    speed: 'Tempo: {rate}×',
    clearNotes: 'Töne löschen',

    // ── Adaptive Jam ──
    density: '{density}\u00a0n/s',
  } satisfies Translation<GuitarModesMessages>,
  { sameAsEnglish: ['echoed', 'pauseAudio', 'loop'] },
)
