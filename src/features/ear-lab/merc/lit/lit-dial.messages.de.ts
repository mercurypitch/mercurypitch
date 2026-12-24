// ============================================================
// The dial, Leap's instrument, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDialMessages } from './lit-dial.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-dial.de', {
  // ── Drawn, where the English has small letters ──
  root: 'Grundton',
  octave: 'Oktave',
  semitones: plural({ one: '{n} Halbton', other: '{n} Halbtöne' }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Ein Bogen aus zwölf Halbtönen, unbewegt',
  sounding: 'Ein Bogen aus zwölf Halbtönen, Ton {note} klingt',
  hunting: 'Ein Bogen aus zwölf Halbtönen, die Nadel sucht',
  told: plural({
    one: 'Ein Bogen aus zwölf Halbtönen: {name}, {n} Halbton',
    other: 'Ein Bogen aus zwölf Halbtönen: {name}, {n} Halbtöne',
  }),
} satisfies Translation<LitDialMessages>)
