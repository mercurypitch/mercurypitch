// ============================================================
// The Legend outside its room, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendCardMessages } from './legend-card.messages'

export const MESSAGES = registerCatalog('i18n:legend-card.fr', {
  endsIn: 'Se termine dans {time}',
  closing: 'Bientôt la clôture',
  line: 'Tout le monde chante les mêmes notes, à la hauteur\u00a0écrite.',
  best: 'Ton record\u00a0: {best}\u00a0%',
} satisfies Translation<LegendCardMessages>)
