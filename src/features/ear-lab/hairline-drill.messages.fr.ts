// ============================================================
// Hairline, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HairlineDrillMessages } from './hairline-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-hairline-drill.fr',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · cents',
    description:
      'Deux sons\u00a0: choisis le plus aigu. L’écart se réduit jusqu’à la plus petite différence que ton oreille entend encore. Ce nombre, en cents, est ton résultat. Il baisse à mesure que tu progresses, et il peut toujours baisser encore un peu.',

    // ── Before the first question ──
    prompt: 'Deux sons. Lequel était le plus\u00a0aigu\u00a0?',

    // ── The answer is due ──
    question:
      'Quel son était le plus aigu, le premier ou le\u00a0second\u00a0?',
    padsName: 'Quel son était le plus\u00a0aigu\u00a0?',
    pad: select({ first: 'Le premier', second: 'Le second' }),

    // ── The staircase's level ──
    caption: 'Écart',

    // ── The verdict, said over the stage ──
    right: select({
      first: 'Oui. Le premier était plus aigu de {gap}.',
      second: 'Oui. Le second était plus aigu de {gap}.',
    }),
    wrong: select({
      first: 'Le premier était plus aigu de {gap}. L’écart\u00a0s’agrandit.',
      second: 'Le second était plus aigu de {gap}. L’écart\u00a0s’agrandit.',
    }),
  } satisfies Translation<HairlineDrillMessages>,
  { sameAsEnglish: ['measures'] },
)
