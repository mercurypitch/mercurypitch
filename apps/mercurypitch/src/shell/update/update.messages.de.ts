// ============================================================
// The update screen, in German (de-DE): "Aktualisiere Mercury Pitch"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). What
// a singer kept has its sound here, so a take is an `Aufnahme`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { UpdateMessages } from './update.messages'

export const MESSAGES = registerCatalog('i18n:update-screen.de', {
  title: 'Aktualisiere Mercury Pitch',
  text: select({
    phone:
      'Version {version} funktioniert nicht mehr mit den Servern von Mercury Pitch. Deine Aufnahmen und Songs bleiben auf diesem Handy.',
    iPad: 'Version {version} funktioniert nicht mehr mit den Servern von Mercury Pitch. Deine Aufnahmen und Songs bleiben auf diesem iPad.',
    tablet:
      'Version {version} funktioniert nicht mehr mit den Servern von Mercury Pitch. Deine Aufnahmen und Songs bleiben auf diesem Tablet.',
  }),
  open: select({
    appStore: 'App Store öffnen',
    googlePlay: 'Google Play öffnen',
  }),
  updateInStore: 'Öffne den App Store und aktualisiere Mercury Pitch dort.',
} satisfies Translation<UpdateMessages>)
