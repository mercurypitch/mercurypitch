// ============================================================
// The dial's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The low end of the arc is the `note grave`, where every interval is
// measured from: half the leaps fall, so it is not always the first note.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDialMessages } from './lit-dial.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-dial.fr',
  {
    // ── Drawn, in lower case ──
    root: 'note grave',
    octave: 'octave',
    semitones: plural({
      one: '{n} demi-ton',
      many: '{n} de demi-tons',
      other: '{n} demi-tons',
    }),

    // ── The instrument's name, to a screen reader ──
    atRest: 'Un arc de douze demi-tons, immobile',
    sounding: 'Un arc de douze demi-tons\u00a0: tu entends la note {note}',
    hunting: 'Un arc de douze demi-tons\u00a0: l’aiguille cherche',
    told: plural({
      one: 'Un arc de douze demi-tons\u00a0: {name}, {n} demi-ton',
      many: 'Un arc de douze demi-tons\u00a0: {name}, {n} de demi-tons',
      other: 'Un arc de douze demi-tons\u00a0: {name}, {n} demi-tons',
    }),
  } satisfies Translation<LitDialMessages>,
  { sameAsEnglish: ['octave'] },
)
