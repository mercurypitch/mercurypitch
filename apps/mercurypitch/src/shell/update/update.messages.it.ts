// ============================================================
// The update screen, in Italian (it-IT): "Aggiorna Mercury Pitch"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). What
// stays on the phone has the names that Settings, Storage gives it. The
// servers are named, since here they answer, and refuse this version.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { UpdateMessages } from './update.messages'

export const MESSAGES = registerCatalog('i18n:update-screen.it', {
  title: 'Aggiorna Mercury Pitch',
  text: select({
    phone:
      'La versione {version} non funziona più con i server di Mercury Pitch. Le tue registrazioni e le tue canzoni restano su questo\u00a0telefono.',
    iPad: 'La versione {version} non funziona più con i server di Mercury Pitch. Le tue registrazioni e le tue canzoni restano su questo\u00a0iPad.',
    tablet:
      'La versione {version} non funziona più con i server di Mercury Pitch. Le tue registrazioni e le tue canzoni restano su questo\u00a0tablet.',
  }),
  open: select({
    appStore: 'Apri l’App Store',
    googlePlay: 'Apri Google Play',
  }),
  updateInStore: 'Apri l’App Store e aggiorna Mercury Pitch da\u00a0lì.',
} satisfies Translation<UpdateMessages>)
