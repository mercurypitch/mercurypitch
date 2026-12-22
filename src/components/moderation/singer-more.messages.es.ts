// ============================================================
// The "..." beside a singer, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingerMoreMessages } from './singer-more.messages'

export const MESSAGES = registerCatalog('i18n:singer-more.es', {
  moreAbout: 'Más sobre {name}',
} satisfies Translation<SingerMoreMessages>)
