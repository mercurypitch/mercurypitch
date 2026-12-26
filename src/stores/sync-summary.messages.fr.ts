// ============================================================
// What the song sync is doing, on one line, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// step is a noun, since `Envoie` would be an order to the singer.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncSummaryMessages } from './sync-summary.messages'

export const MESSAGES = registerCatalog('i18n:sync-summary.fr', {
  moving: select({
    packing: 'Préparation\u00a0: «\u00a0{title}\u00a0», {pct}\u00a0%',
    sending: 'Envoi\u00a0: «\u00a0{title}\u00a0», {pct}\u00a0%',
    receiving: 'Réception\u00a0: «\u00a0{title}\u00a0», {pct}\u00a0%',
  }),
  preparing: 'Préparation\u00a0: «\u00a0{title}\u00a0»',
  ready: 'Liaison établie\u00a0: {device}',
  readyUnnamed: 'Liaison établie\u00a0: Autre appareil',
  waiting: 'Cet appareil attend l’autre',
  queued: plural({
    one: '{line} · {n} autre en attente',
    many: '{line} · {n} d’autres en attente',
    other: '{line} · {n} autres en attente',
  }),
} satisfies Translation<SyncSummaryMessages>)
