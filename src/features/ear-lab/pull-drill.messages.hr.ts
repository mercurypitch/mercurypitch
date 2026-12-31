// ============================================================
// The Pull, which degree leans harder, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{leaning}` is a sentence of its own, `Ti teži prema Do′`, so `jer` joins
// it to the note.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { PullDrillMessages } from './pull-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pull-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · težnja',
  description:
    'Kadenca zadaje tonalitet, onda čuješ dva stupnja, jedan za drugim. Koji želi dalje? Najjače teži vođica, i to prema domu. Stupanj\u00a04 teži dolje prema\u00a03, stupnjevi 6 i\u00a02 teže slabije, a 1, 3 i\u00a05 su stabilni. Nakon promašaja opet čuješ ton koji teži, zajedno s razrješenjem, pa se težnja jasno\u00a0čuje.',

  // ── Before a run ──
  prompt: 'Dva tona u tonalitetu. Koji teži jače?',

  // ── The answer is due ──
  question: 'Koji ton teži jače, prvi ili\u00a0drugi?',

  // ── The two answers ──
  alone: select({ first: 'Prvi', second: 'Drugi' }),
  inLine: select({ first: 'prvi ton', second: 'drugi ton' }),
  aloneLeaning: select({
    first: 'Prvi ton, jer {leaning}',
    second: 'Drugi ton, jer {leaning}',
  }),
  inLineLeaning: select({
    first: 'prvi ton, jer {leaning}',
    second: 'drugi ton, jer {leaning}',
  }),
} satisfies Translation<PullDrillMessages>)
