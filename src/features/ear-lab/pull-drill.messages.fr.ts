// ============================================================
// The Pull's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What a note does is a sentence of its own, so it follows a colon: `La
// première : 7 tend vers 8`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { PullDrillMessages } from './pull-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pull-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · attraction',
  description:
    'Une cadence installe la tonalité, puis tu entends deux degrés, l’un après l’autre. Lequel veut bouger\u00a0? La sensible est la plus attirée, vers la maison juste au-dessus\u00a0; le\u00a04 tend vers le\u00a03\u00a0; le\u00a06 et le\u00a02 sont attirés plus doucement\u00a0; le\u00a01, le\u00a03 et le\u00a05 sont stables. Si tu réponds à côté, tu réentends la note attirée, puis sa résolution, pour bien entendre l’attraction.',

  // ── Before a run ──
  prompt:
    'Deux notes dans la tonalité. Laquelle est la plus\u00a0attirée\u00a0?',

  // ── The answer is due ──
  question:
    'Quelle note est la plus attirée\u00a0: la première ou la\u00a0seconde\u00a0?',

  // ── The two answers ──
  alone: select({ first: 'La première', second: 'La seconde' }),
  inLine: select({ first: 'la première', second: 'la seconde' }),
  aloneLeaning: select({
    first: 'La première\u00a0: {leaning}',
    second: 'La seconde\u00a0: {leaning}',
  }),
  inLineLeaning: select({
    first: 'la première\u00a0: {leaning}',
    second: 'la seconde\u00a0: {leaning}',
  }),
} satisfies Translation<PullDrillMessages>)
