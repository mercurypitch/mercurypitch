// ============================================================
// Subdivide's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The meter is `il tempo` of the bar, asked as `In che tempo è?`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SubdivideDrillMessages } from './subdivide-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-subdivide-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · tempo della battuta',
  description:
    'Senti due battute di batteria, con la cassa sul primo battito: ogni battuta ne conta tre, quattro, cinque, sei o sette. Riconosci il tempo su uno dei quattro tasti; gli altri tre cambiano a ogni domanda. Conta a partire dalla cassa e senti dove ricade: il 6/8 dondola in due gruppi di tre, il 7/8 zoppica, il 5/4 pende da un lato. Se sbagli, senti di nuovo le battute, più\u00a0lente.',

  // ── Before the first question ──
  prompt: 'Due battute di batteria. In che tempo sono?',

  // ── The answer is due ──
  question: 'In che tempo è?',
} satisfies Translation<SubdivideDrillMessages>)
