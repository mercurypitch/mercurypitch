// ============================================================
// The Echo demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:echo-demo.it', {
  call: 'Prima canto io la frase. Ogni cerchio è una nota.',
  early: 'Troppo presto. Aspetta la mia ultima nota.',
  flat: 'Nota calante: la stella resta spenta. Canta un po’ più in alto.',
  lands: 'Sulla nota: la sua stella si accende.',
  joins: 'Tutte le note intonate. La\u00a0frase si unisce al cielo.',
  score: 'Ogni nota intonata conta.',
} satisfies Translation<EchoDemoMessages>)
