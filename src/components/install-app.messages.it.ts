// ============================================================
// Installing the website as an app, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Safari's two entries are as Apple's guide for the iPhone writes them in
// Italy: `Condividi` and `Aggiungi alla schermata Home`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstallAppMessages } from './install-app.messages'

export const MESSAGES = registerCatalog('i18n:install-app.it', {
  install: 'Installa l’app',
  name: 'Installa l’app MercuryPitch',
  iosHint:
    'Su iPhone e iPad apri il menu “Condividi” di Safari e scegli “Aggiungi alla schermata Home”.',
} satisfies Translation<InstallAppMessages>)
