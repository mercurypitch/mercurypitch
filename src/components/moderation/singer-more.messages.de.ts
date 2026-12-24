// ============================================================
// The "..." beside a singer, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingerMoreMessages } from './singer-more.messages'

export const MESSAGES = registerCatalog('i18n:singer-more.de', {
  moreAbout: 'Mehr über {name}',
} satisfies Translation<SingerMoreMessages>)
