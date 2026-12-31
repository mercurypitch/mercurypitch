// ============================================================
// The pen trace of Contour, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTraceMessages } from './lit-trace.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-trace.hr', {
  // ── Drawn on the sheet, in lower case ──
  firstTone: 'prvi ton',
  secondTone: 'drugi ton: ti odlučuješ',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Trag pera, nepomičan',
  sounding: select({
    first: 'Trag pera: crta se prvi ton',
    second: 'Trag pera: čuješ drugi ton',
  }),
  waiting: 'Trag pera čeka kod drugog tona',
  toldUp: plural({
    one: 'Trag pera: drugi ton je viši za {n}\u00a0cent',
    few: 'Trag pera: drugi ton je viši za {n}\u00a0centa',
    other: 'Trag pera: drugi ton je viši za {n}\u00a0centi',
  }),
  toldDown: plural({
    one: 'Trag pera: drugi ton je niži za {n}\u00a0cent',
    few: 'Trag pera: drugi ton je niži za {n}\u00a0centa',
    other: 'Trag pera: drugi ton je niži za {n}\u00a0centi',
  }),
  toldSame: 'Trag pera: drugi ton je isti',
  toldWay: select({
    up: 'Trag pera: drugi ton je viši',
    down: 'Trag pera: drugi ton je niži',
  }),
} satisfies Translation<LitTraceMessages>)
