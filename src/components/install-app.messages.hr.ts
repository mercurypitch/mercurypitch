// ============================================================
// Installing the website as an app, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Safari's two entries are as Apple's guide for the iPhone writes them in
// Croatia: `Dijeli` and `Dodaj na početni zaslon`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstallAppMessages } from './install-app.messages'

export const MESSAGES = registerCatalog('i18n:install-app.hr', {
  install: 'Instaliraj aplikaciju',
  name: 'Instaliraj aplikaciju MercuryPitch',
  iosHint:
    'Na iPhoneu i iPadu otvori izbornik „Dijeli” u aplikaciji Safari i odaberi „Dodaj na početni zaslon”.',
} satisfies Translation<InstallAppMessages>)
