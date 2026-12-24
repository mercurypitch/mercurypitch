// ============================================================
// The names the app gives and saves, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// note keeps the app's letter, so `B-Dur-Tonleiter` is the scale on the app's
// B, which German notation calls H.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SavedNamesMessages } from './saved-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:saved-names.de',
  {
    // ── The scales ──
    majorScale: '{tonic}-\u2060Dur-Tonleiter',
    majorScaleAt: '{tonic}-\u2060Dur-Tonleiter ({note})',
    minorScale: '{tonic}-\u2060Moll-Tonleiter',
    chromaticScale: 'Chromatische Tonleiter',
    pentatonic: '{tonic}-\u2060Pentatonik',
    dorian: '{tonic}-\u2060Dorisch',
    ofBeats: plural({
      one: '{scale} ({n} Zählzeit)',
      other: '{scale} ({n} Zählzeiten)',
    }),

    // ── In Karaoke ──
    examples: 'Beispiele',
    unknown: 'Ohne Titel',
    unknownArtist: 'Interpret unbekannt',

    // ── On Progress ──
    exerciseRun: 'Übung: {name}',
    challengeRun: 'Challenge: {name}',
  } satisfies Translation<SavedNamesMessages>,
  { sameAsEnglish: ['challengeRun'] },
)
