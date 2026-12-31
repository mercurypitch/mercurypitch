// ============================================================
// Song sync's notices, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// title stands in quotation marks behind `pjesma`, which takes the case and
// the verb for it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SyncSessionMessages } from './sync-session.messages'

export const MESSAGES = registerCatalog('i18n:sync-session.hr', {
  reconnected: 'Veza je ponovo uspostavljena: {device}.',
  peerLeft: 'Drugi uređaj je napustio\u00a0sinkronizaciju.',
  sent: 'Pjesma „{title}” sad je na drugom\u00a0uređaju.',
  received:
    'Pjesma „{title}” je stigla i\u00a0sad je u\u00a0tvojoj\u00a0zbirci.',
  notSent: 'Pjesma nije prenesena: „{title}”. {why}',
  notReceived: 'Pjesma nije stigla: „{title}”. {why}',
  untitled: 'Bez naslova',
} satisfies Translation<SyncSessionMessages>)
