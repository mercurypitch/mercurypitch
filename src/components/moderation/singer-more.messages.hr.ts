// ============================================================
// The button that opens a singer's sheet, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingerMoreMessages } from './singer-more.messages'

export const MESSAGES = registerCatalog('i18n:singer-more.hr', {
  // `Više o` would promise the singer's story: the sheet it opens reports
  // and blocks.
  moreAbout: 'Opcije za osobu: {name}',
} satisfies Translation<SingerMoreMessages>)
