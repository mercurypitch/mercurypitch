// ============================================================
// Hairline, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HairlineDrillMessages } from './hairline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-hairline-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · centi',
  description:
    'Dva tona: odaberi viši. Razlika se smanjuje do najfinije koju još čuješ. To je tvoje očitanje, u centima. Kako napreduješ, broj je sve manji, a donje granice\u00a0nema.',

  // ── Before the first question ──
  prompt: 'Dva tona. Koji je viši?',

  // ── The answer is due ──
  question: 'Koji je ton viši, prvi ili\u00a0drugi?',
  padsName: 'Koji je ton viši?',
  pad: select({ first: 'Prvi', second: 'Drugi' }),

  // ── The staircase's level ──
  caption: 'Razlika',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Točno. Prvi ton je viši za\u00a0{gap}.',
    second: 'Točno. Drugi ton je viši za\u00a0{gap}.',
  }),
  wrong: select({
    first: 'Prvi ton je viši za\u00a0{gap}.',
    second: 'Drugi ton je viši za\u00a0{gap}.',
  }),
  widens: 'Razlika raste.',
} satisfies Translation<HairlineDrillMessages>)
