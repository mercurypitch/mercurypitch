// ============================================================
// The Appearance screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `chosenOnWeb` is a noun, since the names of the themes over it are of
// both genders.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppearanceMessages } from './appearance.messages'

export const MESSAGES = registerCatalog('i18n:appearance.it', {
  match: select({
    phone: 'Come il telefono',
    iPad: 'Come l’iPad',
    tablet: 'Come il tablet',
  }),
  matchLine: select({
    phone: 'Scuro o chiaro, secondo le impostazioni del\u00a0telefono',
    iPad: 'Scuro o chiaro, secondo le impostazioni\u00a0dell’iPad',
    tablet: 'Scuro o chiaro, secondo le impostazioni del\u00a0tablet',
  }),
  chosenOnWeb: 'Scelta fatta sul web',
  group: 'Aspetto',
} satisfies Translation<AppearanceMessages>)
