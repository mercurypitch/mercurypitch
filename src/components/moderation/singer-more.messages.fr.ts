// ============================================================
// A singer's three dots, in French (fr-FR): the button's name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingerMoreMessages } from './singer-more.messages'

export const MESSAGES = registerCatalog('i18n:singer-more.fr', {
  // `En savoir plus sur` would promise the singer's story: the sheet it
  // opens reports and blocks. `pour` never has to be shortened before a name.
  moreAbout: 'Options pour {name}',
} satisfies Translation<SingerMoreMessages>)
