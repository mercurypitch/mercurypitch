// ============================================================
// The dial's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Half of the leaps fall, so the arc's low end is `nota grave`, not the first.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitDialMessages } from './lit-dial.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-dial.it', {
  // ── Drawn, in lower case ──
  root: 'nota grave',
  octave: 'ottava',
  semitones: plural({
    one: '{n}\u00a0semitono',
    many: '{n}\u00a0di semitoni',
    other: '{n}\u00a0semitoni',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Un arco di dodici semitoni, fermo',
  sounding: 'Un arco di dodici semitoni: senti la nota\u00a0{note}',
  hunting: 'Un arco di dodici semitoni: la lancetta cerca',
  told: plural({
    one: 'Un arco di dodici semitoni: {name}, {n}\u00a0semitono',
    many: 'Un arco di dodici semitoni: {name}, {n}\u00a0di semitoni',
    other: 'Un arco di dodici semitoni: {name}, {n}\u00a0semitoni',
  }),
} satisfies Translation<LitDialMessages>)
