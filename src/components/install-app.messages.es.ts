// ============================================================
// Installing the website as an app, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Safari's two entries are as Apple's guide for the iPhone writes them in
// Spain: «Compartir» and «Añadir a pantalla de inicio».

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { InstallAppMessages } from './install-app.messages'

export const MESSAGES = registerCatalog('i18n:install-app.es', {
  install: 'Instalar la app',
  name: 'Instalar la app de MercuryPitch',
  iosHint:
    'En el iPhone y el iPad, abre el menú «Compartir» de Safari y elige «Añadir a pantalla de inicio».',
} satisfies Translation<InstallAppMessages>)
