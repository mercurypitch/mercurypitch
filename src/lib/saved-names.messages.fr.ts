// ============================================================
// The names the app gives and saves, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// A scale takes its key as the app writes keys: C majeur, D dorien. `Temps`,
// a beat of the bar, is the same word for one and for sixteen.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SavedNamesMessages } from './saved-names.messages'

export const MESSAGES = registerCatalog('i18n:saved-names.fr', {
  // ── The scales ──
  majorScale: 'Gamme de {tonic} majeur',
  majorScaleAt: 'Gamme de {tonic} majeur ({note})',
  minorScale: 'Gamme de {tonic} mineur',
  chromaticScale: 'Gamme chromatique',
  pentatonic: '{tonic} pentatonique',
  dorian: '{tonic} dorien',
  ofBeats: plural({
    one: '{scale} ({n}\u00a0temps)',
    many: '{scale} ({n} de temps)',
    other: '{scale} ({n}\u00a0temps)',
  }),

  // ── In Karaoke ──
  examples: 'Exemples',
  unknown: 'Sans titre',
  unknownArtist: 'Artiste inconnu',

  // ── On Progress ──
  exerciseRun: 'Exercice\u00a0: {name}',
  challengeRun: 'Défi\u00a0: {name}',
} satisfies Translation<SavedNamesMessages>)
