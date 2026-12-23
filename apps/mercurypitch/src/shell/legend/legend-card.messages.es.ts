// ============================================================
// The Legend outside its room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Legend is a name with no article, feminine where a word has to agree with it:
// it is a melody.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendCardMessages } from './legend-card.messages'

export const MESSAGES = registerCatalog('i18n:legend-card.es', {
  endsIn: 'Acaba dentro de {time}',
  closing: 'Se está cerrando',
  line: 'Todo el mundo canta las mismas notas, tal como están escritas.',
  best: 'Tu mejor marca: {best}\u00a0%',
} satisfies Translation<LegendCardMessages>)
