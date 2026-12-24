// ============================================================
// The names the app gives and saves, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A scale takes its key as the app writes keys: C mayor, A menor, D dórico.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SavedNamesMessages } from './saved-names.messages'

export const MESSAGES = registerCatalog('i18n:saved-names.es', {
  // ── The scales ──
  majorScale: 'Escala de {tonic} mayor',
  majorScaleAt: 'Escala de {tonic} mayor ({note})',
  minorScale: 'Escala de {tonic} menor',
  chromaticScale: 'Escala cromática',
  pentatonic: 'Pentatónica de {tonic}',
  dorian: '{tonic} dórico',
  ofBeats: plural({
    one: '{scale} ({n} tiempo)',
    many: '{scale} ({n} de tiempos)',
    other: '{scale} ({n} tiempos)',
  }),

  // ── In Karaoke ──
  examples: 'Ejemplos',
  unknown: 'Sin título',
  unknownArtist: 'Artista desconocido',

  // ── On Progress ──
  exerciseRun: 'Ejercicio: {name}',
  challengeRun: 'Reto: {name}',
} satisfies Translation<SavedNamesMessages>)
