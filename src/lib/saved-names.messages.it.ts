// ============================================================
// The names the app gives and saves, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A scale takes its key as the app writes keys: C maggiore, D dorico. A beat
// of the bar is `il battito`, the word inside BPM.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SavedNamesMessages } from './saved-names.messages'

export const MESSAGES = registerCatalog('i18n:saved-names.it', {
  // ── The scales ──
  majorScale: 'Scala di {tonic} maggiore',
  majorScaleAt: 'Scala di {tonic} maggiore ({note})',
  minorScale: 'Scala di {tonic} minore',
  chromaticScale: 'Scala cromatica',
  pentatonic: '{tonic} pentatonica',
  dorian: '{tonic} dorico',
  ofBeats: plural({
    one: '{scale} ({n}\u00a0battito)',
    many: '{scale} ({n}\u00a0di battiti)',
    other: '{scale} ({n}\u00a0battiti)',
  }),

  // ── In Karaoke ──
  examples: 'Esempi',
  unknown: 'Senza titolo',
  unknownArtist: 'Artista sconosciuto',

  // ── On Progress ──
  exerciseRun: 'Esercizio: {name}',
  challengeRun: 'Sfida: {name}',
} satisfies Translation<SavedNamesMessages>)
