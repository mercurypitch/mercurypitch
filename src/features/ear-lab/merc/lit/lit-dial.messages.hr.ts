// ============================================================
// The dial of Leap, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDialMessages } from './lit-dial.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-dial.hr', {
  // ── Drawn, in lower case ──
  // The lower of two notes: `temeljni ton` is a chord's.
  root: 'niži\u00a0ton',
  octave: 'oktava',
  semitones: plural({
    one: '{n}\u00a0poluton',
    few: '{n}\u00a0polutona',
    other: '{n}\u00a0polutonova',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Luk od dvanaest polutonova, nepomičan',
  sounding: 'Luk od dvanaest polutonova: čuješ {note}.\u00a0ton',
  hunting: 'Luk od dvanaest polutonova: kazaljka traži',
  told: plural({
    one: 'Luk od dvanaest polutonova: {name}, {n}\u00a0poluton',
    few: 'Luk od dvanaest polutonova: {name}, {n}\u00a0polutona',
    other: 'Luk od dvanaest polutonova: {name}, {n}\u00a0polutonova',
  }),
} satisfies Translation<LitDialMessages>)
