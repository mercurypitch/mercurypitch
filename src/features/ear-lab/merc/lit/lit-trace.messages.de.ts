// ============================================================
// The pen, Contour's instrument, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTraceMessages } from './lit-trace.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-trace.de', {
  // ── Drawn on the sheet ──
  firstTone: 'erster Ton',
  secondTone: 'der zweite Ton: du entscheidest',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Die Linie eines Stifts, unbewegt',
  sounding: select({
    first: 'Die Linie eines Stifts, der erste Ton wird gezeichnet',
    second: 'Die Linie eines Stifts, der zweite Ton klingt',
  }),
  waiting: 'Die Linie eines Stifts wartet beim zweiten Ton',
  toldUp: plural({
    one: 'Die Linie eines Stifts: Der zweite Ton war {n} Cent höher',
    other: 'Die Linie eines Stifts: Der zweite Ton war {n} Cent höher',
  }),
  toldDown: plural({
    one: 'Die Linie eines Stifts: Der zweite Ton war {n} Cent tiefer',
    other: 'Die Linie eines Stifts: Der zweite Ton war {n} Cent tiefer',
  }),
  toldSame: 'Die Linie eines Stifts: Der zweite Ton war gleich hoch',
  toldWay: select({
    up: 'Die Linie eines Stifts: Der zweite Ton war höher',
    down: 'Die Linie eines Stifts: Der zweite Ton war tiefer',
  }),
} satisfies Translation<LitTraceMessages>)
