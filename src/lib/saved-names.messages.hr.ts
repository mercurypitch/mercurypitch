// ============================================================
// The names the app gives and saves, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// key stands first, as in a school book, so the letter the code writes needs
// no ending: `C-dur ljestvica`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SavedNamesMessages } from './saved-names.messages'

export const MESSAGES = registerCatalog('i18n:saved-names.hr', {
  // ── The scales ──
  majorScale: '{tonic}-\u2060dur ljestvica',
  majorScaleAt: '{tonic}-\u2060dur ljestvica ({note})',
  minorScale: '{tonic}-\u2060mol ljestvica',
  chromaticScale: 'Kromatska ljestvica',
  pentatonic: '{tonic} pentatonika',
  dorian: '{tonic} dorski',
  ofBeats: plural({
    one: '{scale} ({n}\u00a0doba)',
    few: '{scale} ({n}\u00a0dobe)',
    other: '{scale} ({n}\u00a0doba)',
  }),

  // ── In Karaoke ──
  // As the Karaoke room heads its own list (karaoke-room.messages.hr.ts).
  examples: 'Ogledne pjesme',
  // A song's: `Nepoznato` would ask what is unknown.
  unknown: 'Bez naslova',
  unknownArtist: 'Nepoznati izvođač',

  // ── On Progress ──
  exerciseRun: 'Vježba: {name}',
  challengeRun: 'Izazov: {name}',
} satisfies Translation<SavedNamesMessages>)
