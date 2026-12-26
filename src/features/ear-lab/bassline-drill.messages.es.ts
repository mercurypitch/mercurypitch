// ============================================================
// Bassline, the drill of the roots under a song, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BasslineDrillMessages } from './bassline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-bassline-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · cambio de fundamental',
  description:
    'El acorde de tónica suena en la guitarra y, debajo, el bajo pasa por cuatro fundamentales. Repítelas en la escalera, en orden y en números romanos: I siempre primero y, después, adonde haya ido la línea. Puedes quitar una antes de dar la última; la línea se evalúa entera. Tras un fallo vuelve a sonar, más despacio. Así oye quien toca el bajo: no los acordes, sino el suelo que pisan.',

  // ── Before a run ──
  prompt:
    'La tónica se mantiene y el bajo toca cuatro fundamentales. Repítelas en orden.',

  // ── The answer is due ──
  question: 'Repite las fundamentales en la escalera, en orden.',
  ladder: plural({
    one: 'Repite {n} fundamental',
    many: 'Repite {n} de fundamentales',
    other: 'Repite las {n} fundamentales',
  }),
} satisfies Translation<BasslineDrillMessages>)
