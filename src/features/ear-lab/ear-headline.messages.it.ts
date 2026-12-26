// ============================================================
// The Ear Lab's headline, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A date stands behind a colon, since its article changes with the day:
// `il 1 nov`, `l’8 nov`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarHeadlineMessages } from './ear-headline.messages'

export const MESSAGES = registerCatalog('i18n:ear-headline.it', {
  // ── A sealed Index ──
  index: 'Mercury Index: {index}.',
  indexWas: 'In {month} era {index}.',
  sealed: 'Calibrazione sigillata: {date}.',

  // ── The cents, before a seal ──
  cents: plural({
    one: '{n}\u00a0cent.',
    many: '{n}\u00a0di cent.',
    other: '{n}\u00a0cent.',
  }),
  centsWere: plural({
    one: 'In {month} era {n}.',
    many: 'In {month} erano {n}.',
    other: 'In {month} erano {n}.',
  }),
  unmarked: 'Fai una calibrazione per lasciare un segno sulla\u00a0colonnina.',

  // ── Before either ──
  nothing: 'Ancora nessun risultato.',
  nothingNext:
    'Due minuti con la prova “Per un pelo” danno un primo\u00a0risultato.',
} satisfies Translation<EarHeadlineMessages>)
