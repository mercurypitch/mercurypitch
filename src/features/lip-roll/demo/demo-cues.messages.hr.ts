// Lip roll's demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-demo.hr', {
  // ── The tooltips, in the order they come ──
  short: 'Ako ne stigneš do vrha, ostaje taman.',
  break: 'Kad zvuk stane, stane i svjetlo.',
  ride: 'Prati val do vrha i natrag.',
  turn: 'Na vrhu kreni natrag.',
  score: 'Rezultat je dio zaljeva koji osvijetliš.',
} satisfies Translation<LipRollDemoMessages>)
