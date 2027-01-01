// ============================================================
// Installing the website as an app, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Safari's two entries are as Apple's guide for the iPhone writes them in
// France: `Partager` and `Sur l’écran d’accueil`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstallAppMessages } from './install-app.messages'

export const MESSAGES = registerCatalog('i18n:install-app.fr', {
  install: 'Installer l’app',
  name: 'Installer l’app MercuryPitch',
  iosHint:
    'Sur iPhone et iPad, ouvre le menu «\u00a0Partager\u00a0» de Safari et choisis «\u00a0Sur l’écran d’accueil\u00a0».',
} satisfies Translation<InstallAppMessages>)
