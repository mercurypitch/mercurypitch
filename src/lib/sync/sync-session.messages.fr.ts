// ============================================================
// Two of a singer's own devices, connected, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// happened is said of `la chanson`, since a file's name has no gender to
// agree with.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncSessionMessages } from './sync-session.messages'

export const MESSAGES = registerCatalog('i18n:sync-session.fr', {
  reconnected: 'Liaison rétablie\u00a0: {device}.',
  peerLeft: 'L’autre appareil a quitté la synchronisation.',
  sent: '«\u00a0{title}\u00a0» est maintenant sur l’autre appareil.',
  received:
    'Chanson reçue\u00a0: «\u00a0{title}\u00a0». Elle est dans ta bibliothèque.',
  notSent: 'Chanson non transférée\u00a0: «\u00a0{title}\u00a0». {why}',
  notReceived: 'Chanson non reçue\u00a0: «\u00a0{title}\u00a0». {why}',
  untitled: 'Sans titre',
} satisfies Translation<SyncSessionMessages>)
