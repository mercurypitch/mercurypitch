// ============================================================
// The Pull, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// To lean is `tendere a` (src/lib/ear/tendency.messages.it.ts), and the note
// that leans harder is `più attratta`, as the drill is `Attrazione`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { PullDrillMessages } from './pull-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pull-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · attrazione',
  description:
    'Una cadenza stabilisce la tonalità, poi senti due note, una dopo l’altra. Quale vuole muoversi? La sensibile è la più attratta, in su verso casa; il grado\u00a04 tende a\u00a03, in giù; i gradi 6 e 2 sono attratti più debolmente; 1, 3 e 5 sono stabili. Se sbagli, la nota attratta torna e poi risolve, così senti\u00a0l’attrazione.',

  // ── Before a run ──
  prompt: 'Due note nella tonalità. Quale è più attratta?',

  // ── The answer is due ──
  question: 'Quale nota è più attratta: la prima o la seconda?',

  // ── The two answers ──
  alone: select({ first: 'La prima', second: 'La seconda' }),
  inLine: select({ first: 'la prima', second: 'la seconda' }),
  aloneLeaning: select({
    first: 'La prima: {leaning}',
    second: 'La seconda: {leaning}',
  }),
  inLineLeaning: select({
    first: 'la prima: {leaning}',
    second: 'la seconda: {leaning}',
  }),
} satisfies Translation<PullDrillMessages>)
