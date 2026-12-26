// ============================================================
// The pen's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Tocca a te` would ask for a voice, and the answer is a pad: `decidi tu`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTraceMessages } from './lit-trace.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-trace.it', {
  // ── Drawn on the sheet, in lower case ──
  firstTone: 'primo suono',
  secondTone: 'il secondo suono: decidi tu',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Il tratto di una penna, fermo',
  sounding: select({
    first: 'Il tratto di una penna: si disegna il primo suono',
    second: 'Il tratto di una penna: senti il secondo suono',
  }),
  waiting: 'Il tratto di una penna, fermo al secondo suono',
  toldUp: plural({
    one: 'Il tratto di una penna: il secondo suono era più acuto di {n}\u00a0cent',
    many: 'Il tratto di una penna: il secondo suono era più acuto di {n}\u00a0di cent',
    other:
      'Il tratto di una penna: il secondo suono era più acuto di {n}\u00a0cent',
  }),
  toldDown: plural({
    one: 'Il tratto di una penna: il secondo suono era più grave di {n}\u00a0cent',
    many: 'Il tratto di una penna: il secondo suono era più grave di {n}\u00a0di cent',
    other:
      'Il tratto di una penna: il secondo suono era più grave di {n}\u00a0cent',
  }),
  toldSame: 'Il tratto di una penna: il secondo suono era uguale',
  toldWay: select({
    up: 'Il tratto di una penna: il secondo suono era più acuto',
    down: 'Il tratto di una penna: il secondo suono era più grave',
  }),
} satisfies Translation<LitTraceMessages>)
