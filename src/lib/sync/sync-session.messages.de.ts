// ============================================================
// A sync session, in German (de-DE): its notices, and a song without a name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// device's name comes in the dative, after `mit` (device-label.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncSessionMessages } from './sync-session.messages'

export const MESSAGES = registerCatalog('i18n:sync-session.de', {
  reconnected: 'Wieder mit {device} verbunden.',
  peerLeft: 'Das andere Gerät hat die Synchronisierung beendet.',
  sent: '„{title}“ ist jetzt auf dem anderen Gerät.',
  received: '„{title}“ ist da. Der Song liegt in deiner Bibliothek.',
  notSent: '„{title}“ ist nicht angekommen: {why}',
  notReceived: '„{title}“ ist nicht vollständig angekommen: {why}',
  untitled: 'Song ohne Titel',
} satisfies Translation<SyncSessionMessages>)
