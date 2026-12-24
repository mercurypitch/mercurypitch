// ============================================================
// The noise settings, in German (de-DE): Leise, Zu Hause, Laut
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SensitivityNamesMessages } from './sensitivity-names.messages'

export const MESSAGES = registerCatalog('i18n:sensitivity-names.de', {
  quiet: 'Leise',
  home: 'Zu\u00a0Hause',
  noisy: 'Laut',
  // `Zwischen {a} und {b}` is 192.5 px with its two names: the row has 160
  // on a phone 390 px wide, and this one stands whole there.
  between: '{a} bis {b}',
} satisfies Translation<SensitivityNamesMessages>)
