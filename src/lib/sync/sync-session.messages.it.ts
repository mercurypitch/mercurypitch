// ============================================================
// Two of a singer's own devices, connected, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). What
// happened is said of `la canzone`, since a file's name has no gender to
// agree with.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncSessionMessages } from './sync-session.messages'

export const MESSAGES = registerCatalog('i18n:sync-session.it', {
  reconnected: 'Collegamento ristabilito: {device}.',
  peerLeft: 'L’altro dispositivo è uscito dalla\u00a0sincronizzazione.',
  sent: '“{title}” è ora sull’altro\u00a0dispositivo.',
  received: 'Canzone ricevuta: “{title}”. È nella tua\u00a0libreria.',
  notSent: 'Canzone non trasferita: “{title}”. {why}',
  notReceived: 'Canzone non ricevuta: “{title}”. {why}',
  untitled: 'Senza titolo',
} satisfies Translation<SyncSessionMessages>)
