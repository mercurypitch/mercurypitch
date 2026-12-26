// ============================================================
// The lit discs' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Fondamentale`, written out, is wider than the room beside its disc.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDiscsMessages } from './lit-discs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-discs.it', {
  root: 'fondam.',
  semitones: 'semitoni',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Una pila di dischi, ferma',
  sounding: 'Una pila di dischi: senti l’accordo',
  told: plural({
    one: 'Una pila di {n}\u00a0disco: {chord}',
    many: 'Una pila di {n}\u00a0di dischi: {chord}',
    other: 'Una pila di {n}\u00a0dischi: {chord}',
  }),
} satisfies Translation<LitDiscsMessages>)
