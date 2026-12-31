// ============================================================
// Appearance, in Croatian (hr-HR): dark or light as the device is set
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AppearanceMessages } from './appearance.messages'

export const MESSAGES = registerCatalog('i18n:appearance.hr', {
  match: select({
    phone: 'Kao na telefonu',
    iPad: 'Kao na iPadu',
    tablet: 'Kao na tabletu',
  }),
  matchLine: select({
    phone: 'Tamno ili svijetlo, kako je postavljeno na\u00a0telefonu',
    iPad: 'Tamno ili svijetlo, kako je postavljeno na\u00a0iPadu',
    tablet: 'Tamno ili svijetlo, kako je postavljeno na\u00a0tabletu',
  }),
  chosenOnWeb: 'Odabrano na webu',
  group: 'Izgled',
} satisfies Translation<AppearanceMessages>)
