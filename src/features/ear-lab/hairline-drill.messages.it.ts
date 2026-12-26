// ============================================================
// Hairline, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HairlineDrillMessages } from './hairline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-hairline-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · cent',
  description:
    'Due suoni: scegli il più acuto. La distanza si riduce fino alla più piccola differenza che il tuo orecchio sente ancora. Quel numero, in cent, è il tuo risultato. Scende quando migliori, e può sempre scendere ancora un\u00a0po’.',

  // ── Before the first question ──
  prompt: 'Due suoni. Quale era più acuto?',

  // ── The answer is due ──
  question: 'Quale suono era più acuto, il\u00a0primo o il\u00a0secondo?',
  padsName: 'Quale suono era più acuto?',
  pad: select({ first: 'Il primo', second: 'Il secondo' }),

  // ── The staircase's level ──
  caption: 'Distanza',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Sì. Il primo era più acuto di {gap}.',
    second: 'Sì. Il secondo era più acuto di {gap}.',
  }),
  wrong: select({
    first: 'Il primo era più acuto di {gap}.',
    second: 'Il secondo era più acuto di {gap}.',
  }),
  widens: 'La\u00a0distanza\u00a0aumenta.',
} satisfies Translation<HairlineDrillMessages>)
