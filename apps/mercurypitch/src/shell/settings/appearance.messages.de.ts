// ============================================================
// The Appearance screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppearanceMessages } from './appearance.messages'

export const MESSAGES = registerCatalog('i18n:appearance.de', {
  match: select({
    phone: 'Wie das Handy',
    iPad: 'Wie das iPad',
    tablet: 'Wie das Tablet',
  }),
  matchLine: select({
    phone: 'Dunkel oder hell, wie am Handy eingestellt',
    iPad: 'Dunkel oder hell, wie am iPad eingestellt',
    tablet: 'Dunkel oder hell, wie am Tablet eingestellt',
  }),
  chosenOnWeb: 'Im Web gewählt',
  group: 'Erscheinungsbild',
} satisfies Translation<AppearanceMessages>)
