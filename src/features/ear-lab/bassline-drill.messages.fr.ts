// ============================================================
// Bassline, the drill of the roots under a song, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The floor under the chords is `le plancher`: beside a bass note, `le sol`
// would read as the note G.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BasslineDrillMessages } from './bassline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-bassline-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · mouvements de fondamentale',
  description:
    'L’accord de tonique résonne à la guitare pendant que quatre fondamentales défilent dessous, à la basse. Reproduis-les dans l’ordre sur la gamme, en chiffres romains\u00a0: toujours I d’abord, puis les degrés où va la ligne. Tant que la dernière manque, tu peux en effacer une\u00a0; la ligne entière est vérifiée d’un seul coup. Si tu la manques, tu la réentends, plus lentement. C’est ainsi qu’on écoute quand on joue de la basse\u00a0: pas les accords, mais le plancher qui les porte.',

  // ── Before a run ──
  prompt:
    'Quatre fondamentales à la basse, sous un accord de tonique tenu. Reproduis-\u2060les dans\u00a0l’ordre.',

  // ── The answer is due ──
  question: 'Reproduis les fondamentales sur la gamme, dans\u00a0l’ordre.',
  ladder: plural({
    one: 'Reproduis {n} fondamentale',
    many: 'Reproduis {n} de fondamentales',
    other: 'Reproduis les {n} fondamentales',
  }),
} satisfies Translation<BasslineDrillMessages>)
