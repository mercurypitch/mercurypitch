// ============================================================
// The update screen, in French (fr-FR): "Mets Mercury Pitch à jour"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// stays on the phone has the names that Settings, Storage gives it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { UpdateMessages } from './update.messages'

export const MESSAGES = registerCatalog('i18n:update-screen.fr', {
  title: 'Mets Mercury Pitch à jour',
  text: select({
    phone:
      'La version {version} ne fonctionne plus avec les serveurs de Mercury Pitch. Tes enregistrements et tes chansons restent sur ce téléphone.',
    iPad: 'La version {version} ne fonctionne plus avec les serveurs de Mercury Pitch. Tes enregistrements et tes chansons restent sur cet iPad.',
    tablet:
      'La version {version} ne fonctionne plus avec les serveurs de Mercury Pitch. Tes enregistrements et tes chansons restent sur cette tablette.',
  }),
  open: select({
    appStore: 'Ouvrir l’App Store',
    googlePlay: 'Ouvrir Google Play',
  }),
  updateInStore: 'Ouvre l’App Store, puis mets Mercury Pitch à jour.',
} satisfies Translation<UpdateMessages>)
