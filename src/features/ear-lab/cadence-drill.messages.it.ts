// ============================================================
// Cadence, the progressions' drill, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CadenceDrillMessages } from './cadence-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-cadence-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · progressione di accordi',
  description:
    'Senti alla chitarra una progressione di tre o quattro accordi, scelta tra otto, ogni volta in una tonalità diversa. Nomina la progressione in numeri romani, su uno dei quattro tasti; gli altri tre cambiano a ogni domanda, così non tradiscono mai la risposta. Se sbagli, la senti di nuovo, più lenta. L’importante è sentire la progressione, non gli accordi: I-\u2060V-\u2060vi-\u2060IV è una forma prima di essere quattro\u00a0nomi.',

  // ── Before a run ──
  prompt: 'Accordi alla chitarra. Che progressione era?',

  // ── The answer is due ──
  question: 'Che progressione era?',
} satisfies Translation<CadenceDrillMessages>)
