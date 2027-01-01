// ============================================================
// Installing the website as an app, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Safari's two entries are as Apple's guide for the iPhone writes them in
// Germany: „Teilen“ and „Zu Home-Bildschirm hinzufügen“.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstallAppMessages } from './install-app.messages'

export const MESSAGES = registerCatalog('i18n:install-app.de', {
  install: 'App installieren',
  name: 'MercuryPitch als App installieren',
  iosHint:
    'Öffne auf dem iPhone oder iPad in Safari das Menü „Teilen“ und wähle „Zu Home-Bildschirm hinzufügen“.',
} satisfies Translation<InstallAppMessages>)
