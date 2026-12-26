// ============================================================
// A singer's three dots, in Italian (it-IT): the button's name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingerMoreMessages } from './singer-more.messages'

export const MESSAGES = registerCatalog('i18n:singer-more.it', {
  // `Altro su` would promise the singer's story: the sheet it opens reports
  // and blocks.
  moreAbout: 'Opzioni per {name}',
} satisfies Translation<SingerMoreMessages>)
