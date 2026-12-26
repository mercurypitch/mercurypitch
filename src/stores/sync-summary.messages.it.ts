// ============================================================
// What the song sync is doing, on one line, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// step is a noun, since `Invia` would be an order to the singer.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncSummaryMessages } from './sync-summary.messages'

export const MESSAGES = registerCatalog('i18n:sync-summary.it', {
  moving: select({
    packing: 'Preparazione: “{title}”, {pct}%',
    sending: 'Invio: “{title}”, {pct}%',
    receiving: 'Ricezione: “{title}”, {pct}%',
  }),
  preparing: 'Preparazione: “{title}”',
  // The state it is in: `stabilito`, in the dialog, says that it has just
  // come about.
  ready: 'Collegamento attivo: {device}',
  readyUnnamed: 'Collegamento attivo: Altro dispositivo',
  waiting: 'Questo dispositivo aspetta l’altro',
  queued: plural({
    one: '{line} · {n}\u00a0altra in attesa',
    many: '{line} · {n}\u00a0di\u00a0altre in attesa',
    other: '{line} · {n}\u00a0altre in attesa',
  }),
} satisfies Translation<SyncSummaryMessages>)
