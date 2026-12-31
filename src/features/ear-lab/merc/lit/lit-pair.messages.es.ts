// ============================================================
// The lit pair's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The string is `la primera` or `la segunda`; the mark over it speaks of the
// tone, `el sonido`, as the pads do.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPairMessages } from './lit-pair.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pair.es', {
  // ── The drawing's name, to a screen reader ──
  atRest: 'Dos cuerdas bajo una lupa',
  sounding: select({
    first: 'Dos cuerdas bajo una lupa: suena la primera',
    second: 'Dos cuerdas bajo una lupa: suena la segunda',
  }),
  answer: select({
    first: 'Dos cuerdas bajo una lupa: la primera es más aguda',
    second: 'Dos cuerdas bajo una lupa: la segunda es más aguda',
  }),

  // ── Drawn ──
  higher: 'más agudo',
} satisfies Translation<LitPairMessages>)
