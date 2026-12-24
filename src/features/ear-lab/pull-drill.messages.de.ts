// ============================================================
// The Pull's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What a note does is a sentence of its own, so it follows a colon: `Der
// erste: Ti strebt zu Do′`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { PullDrillMessages } from './pull-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pull-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · wohin ein Ton strebt',
  description:
    'Eine Kadenz legt die Tonart fest, dann erklingen zwei Stufen, eine nach der anderen. Welche will weiter? Der Leitton strebt am stärksten, hinauf nach Hause; die 4 strebt zur 3 hin; die 6 und die 2 streben schwächer; die 1, die 3 und die 5 sind stabil. Liegst du daneben, erklingt der strebende Ton noch mal und löst sich auf, damit du hörst, wohin es ihn zieht.',

  // ── Before a run ──
  prompt: 'Zwei Stufen einer Tonart. Welche strebt stärker?',

  // ── The answer is due ──
  question: 'Welcher Ton strebt stärker: der erste oder der zweite?',

  // ── The two answers ──
  alone: select({ first: 'Der erste', second: 'Der zweite' }),
  inLine: select({ first: 'der erste', second: 'der zweite' }),
  aloneLeaning: select({
    first: 'Der erste: {leaning}',
    second: 'Der zweite: {leaning}',
  }),
  inLineLeaning: select({
    first: 'der erste: {leaning}',
    second: 'der zweite: {leaning}',
  }),
} satisfies Translation<PullDrillMessages>)
