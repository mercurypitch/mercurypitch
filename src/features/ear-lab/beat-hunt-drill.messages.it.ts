// ============================================================
// Beat Hunt, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The rate follows a colon in both verdicts, since it leaves its own noun
// out: `battimenti: 5,6 al secondo`, `battimenti: uno ogni 1,4 s`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { BeatHuntDrillMessages } from './beat-hunt-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-hunt-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · battimenti',
  description:
    'Due coppie di suoni. Una è intonata; nell’altra uno dei due suoni è spostato di qualche cent, e la coppia ha battimenti: il volume cresce e cala lentamente, perché le due onde vanno ora di pari passo, ora no. Trova la coppia che ha battimenti. La distanza si riduce fino al battimento più fine che il tuo orecchio sente ancora: quel numero, in cent, è il tuo\u00a0risultato.',

  // ── Before the first question ──
  prompt: 'Due coppie di suoni. Quale aveva battimenti?',

  // ── The answer is due ──
  question: 'Quale coppia aveva battimenti: la prima o la seconda?',
  padsName: 'Quale coppia aveva battimenti?',
  pad: select({ first: 'La prima', second: 'La seconda' }),

  // ── The staircase's level ──
  caption: 'Distanza',

  // ── The verdict, said over the stage ──
  right: select({
    first:
      'Sì. La prima coppia aveva battimenti: {rate}, a {detune} di distanza.',
    second:
      'Sì. La seconda coppia aveva battimenti: {rate}, a {detune} di distanza.',
  }),
  wrong: select({
    first: 'La prima coppia aveva battimenti: {rate}, a {detune} di distanza.',
    second:
      'La seconda coppia aveva battimenti: {rate}, a {detune} di distanza.',
  }),
  widens: 'La\u00a0distanza\u00a0aumenta.',
} satisfies Translation<BeatHuntDrillMessages>)
