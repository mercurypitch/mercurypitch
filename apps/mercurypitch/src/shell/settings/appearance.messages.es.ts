// ============================================================
// The Appearance screen, in Spanish (es-ES): dark, light, or as the device
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppearanceMessages } from './appearance.messages'

export const MESSAGES = registerCatalog('i18n:appearance.es', {
  match: select({
    phone: 'Como el teléfono',
    iPad: 'Como el iPad',
    tablet: 'Como la tableta',
  }),
  matchLine: select({
    phone: 'Oscuro o claro, según esté el teléfono',
    iPad: 'Oscuro o claro, según esté el iPad',
    tablet: 'Oscuro o claro, según esté la tableta',
  }),
  chosenOnWeb: 'Elegido en la web',
  group: 'Aspecto',
} satisfies Translation<AppearanceMessages>)
