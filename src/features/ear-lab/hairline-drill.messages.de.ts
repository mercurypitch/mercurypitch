// ============================================================
// Hairline, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { HairlineDrillMessages } from './hairline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-hairline-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Cent',
  description:
    'Zwei Töne: Wähle den höheren. Der Abstand schrumpft bis zum feinsten Unterschied, den dein Gehör noch wahrnimmt. Diese Zahl, in Cent, ist dein Messwert. Er sinkt, je besser du wirst, und ein bisschen weniger geht immer.',

  // ── Before the first question ──
  prompt: 'Zwei Töne. Welcher war höher?',

  // ── The answer is due ──
  question: 'Welcher Ton war höher: der erste oder der zweite?',
  padsName: 'Welcher Ton war höher?',
  pad: select({ first: 'Der erste', second: 'Der zweite' }),

  // ── The staircase's level ──
  caption: 'Abstand',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Richtig. Der erste war {gap} höher.',
    second: 'Richtig. Der zweite war {gap} höher.',
  }),
  wrong: select({
    first: 'Der erste war {gap} höher. Der Abstand wird größer.',
    second: 'Der zweite war {gap} höher. Der Abstand wird größer.',
  }),
} satisfies Translation<HairlineDrillMessages>)
