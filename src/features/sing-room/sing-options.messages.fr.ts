// ============================================================
// The Sing room's options, in French (fr-FR): the one sheet of settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingOptionsMessages } from './sing-options.messages'

export const MESSAGES = registerCatalog(
  'i18n:sing-options.fr',
  {
    sheet: 'Options d’entraînement',

    // ── Key ──
    keySection: 'Tonalité',
    key: 'Tonalité',
    scale: 'Gamme',
    major: 'Majeur',
    naturalMinor: 'Mineur naturel',
    harmonicMinor: 'Mineur harmonique',
    melodicMinor: 'Mineur mélodique',
    octave: 'Octave',
    octaveDown: 'Une octave plus bas',
    octaveUp: 'Une octave plus haut',

    // ── Setup ──
    setup: 'Préparation',
    melody: 'Mélodie',
    tempo: 'Tempo {bpm}\u00a0BPM',
    speed: 'Vitesse',
    precount: 'Décompte',

    // ── What you hear ──
    whatYouHear: 'Ce que tu entends',
    melodyVolume: 'Mélodie\u00a0: {volume}\u00a0%',
    metronomeRow: 'Métronome ({bpm}\u00a0BPM)',
    metronome: 'Métronome',

    // ── Mic ──
    mic: 'Micro',
    micOnArrivalRow: 'Micro\u00a0: actif à l’ouverture de\u00a0la\u00a0salle',
    micOnArrival: 'Micro actif à l’ouverture de la salle',
    autoCalibrate: 'Calibrer la sensibilité',
    run: 'Lancer',

    // ── Session ──
    session: 'Séance',
    sessionUnnamed: 'Séance',
    skip: 'Passer',
    end: 'Terminer',

    // ── Per-note results ──
    // `par note` would read as the results of each school mark.
    perNote: 'Résultats note par note',
    // The notes to follow are the melody's: this sheet names no line.
    showAccuracy: 'Afficher la précision sur la\u00a0mélodie',

    // ── Exercises ──
    exercises: 'Exercices',
    allExercises: 'Tous les exercices',

    // ── More ──
    more: 'Plus',
    allSettings: 'Tous les réglages',
    open: 'Ouvrir',
  } satisfies Translation<SingOptionsMessages>,
  { sameAsEnglish: ['octave'] },
)
