// ============================================================
// Drift's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A tempo `bleibt stabil`, `eilt` or `schleppt` where it is asked about, and
// has become `schneller` or `langsamer` where it is told by how much.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DriftDrillMessages } from './drift-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drift-drill.de',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · Tempo',
    description:
      'Elf Klicks. Die ersten fünf halten das Tempo; die übrigen werden etwas schneller, etwas langsamer oder bleiben stabil. Sag, was passiert ist. Die Drift schrumpft bis zur kleinsten Tempoänderung, die du noch bemerkst. Diese Zahl, in Prozent, ist dein Messwert. Bei einem Drittel der Fragen bleibt das Tempo stabil, also kommst du nicht weit, wenn du nur eine Richtung rätst.',

    // ── Before the first question ──
    prompt:
      'Eine Reihe von Klicks. Bleibt das Tempo stabil, eilt es oder schleppt es?',

    // ── The answer is due ──
    question: 'Bleibt das Tempo stabil, eilt es oder schleppt es?',
    padsName: 'Bleibt das Tempo stabil, eilt es oder schleppt es?',
    pad: select({ steady: 'Stabil', faster: 'Eilt', slower: 'Schleppt' }),

    // ── The staircase's level ──
    caption: 'Drift',

    // ── The verdict, said over the stage ──
    right: select({
      steady: 'Richtig. Das Tempo blieb stabil.',
      faster: 'Richtig. Das Tempo wurde {percent} schneller.',
      slower: 'Richtig. Das Tempo wurde {percent} langsamer.',
    }),
    wrong: select({
      steady: 'Das Tempo blieb stabil. Die Drift wird größer.',
      faster: 'Das Tempo wurde {percent} schneller. Die Drift wird größer.',
      slower: 'Das Tempo wurde {percent} langsamer. Die Drift wird größer.',
    }),
  } satisfies Translation<DriftDrillMessages>,
  { sameAsEnglish: ['caption'] },
)
