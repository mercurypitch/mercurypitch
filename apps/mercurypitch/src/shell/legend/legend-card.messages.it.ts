// ============================================================
// The Legend outside its room, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendCardMessages } from './legend-card.messages'

export const MESSAGES = registerCatalog('i18n:legend-card.it', {
  endsIn: 'Finisce tra {time}',
  closing: 'In chiusura',
  line: 'Tutti cantano le stesse note, così come sono\u00a0scritte.',
  best: 'Il tuo record: {best}%',
} satisfies Translation<LegendCardMessages>)
